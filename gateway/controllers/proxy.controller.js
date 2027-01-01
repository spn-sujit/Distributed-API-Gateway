import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';

const blockedHeaders = new Set([
  'connection',
  'content-length',
  'host',
  'keep-alive',
  'proxy-authenticate',
  'proxy-authorization',
  'te',
  'trailer',
  'transfer-encoding',
  'upgrade',
  'x-api-key',
]);

function pathMatchesPrefix(path, routePrefix) {
  if (routePrefix === '/') return path.startsWith('/');
  return path === routePrefix || path.startsWith(`${routePrefix}/`);
}

function buildBackendUrl(baseUrl, routePrefix, incomingUrl) {
  let backendUrl;
  try {
    backendUrl = new URL(baseUrl);
  } catch {
    return null;
  }
  if (!['http:', 'https:'].includes(backendUrl.protocol)) return null;
  if (!backendUrl.hostname || backendUrl.username || backendUrl.password || backendUrl.search || backendUrl.hash) return null;

  const routeSuffix = routePrefix === '/'
    ? incomingUrl.pathname
    : incomingUrl.pathname.slice(routePrefix.length) || '/';
  const backendBasePath = backendUrl.pathname.replace(/\/+$/, '');

  backendUrl.pathname = `${backendBasePath}${routeSuffix.startsWith('/') ? routeSuffix : `/${routeSuffix}`}`;
  backendUrl.search = incomingUrl.search;
  return backendUrl;
}

function createForwardHeaders(request) {
  const headers = new Headers();
  const connectionHeaders = String(request.headers.connection ?? '')
    .split(',')
    .map((header) => header.trim().toLowerCase())
    .filter(Boolean);
  const blocked = new Set([...blockedHeaders, ...connectionHeaders]);

  for (const [name, value] of Object.entries(request.headers)) {
    const normalizedName = name.toLowerCase();
    if (value === undefined || blocked.has(normalizedName)) continue;
    headers.set(normalizedName, Array.isArray(value) ? value.join(', ') : String(value));
  }

  return headers;
}

function hasIncomingBody(request) {
  if (request.method === 'GET' || request.method === 'HEAD') return false;
  if (request.headers['transfer-encoding']) return true;
  return Number(request.headers['content-length'] ?? 0) > 0;
}

function setBackendResponseHeaders(response, backendResponse) {
  for (const [name, value] of backendResponse.headers) {
    const normalizedName = name.toLowerCase();
    if (blockedHeaders.has(normalizedName) || normalizedName === 'content-encoding') continue;
    if (normalizedName === 'set-cookie' && typeof backendResponse.headers.getSetCookie === 'function') continue;
    response.setHeader(name, value);
  }

  if (typeof backendResponse.headers.getSetCookie === 'function') {
    const cookies = backendResponse.headers.getSetCookie();
    if (cookies.length > 0) response.setHeader('set-cookie', cookies);
  }
}

export function createProxyController({ pool, fetchImpl = fetch }) {
  return async function proxyRequest(req, res) {
    let incomingUrl;
    try {
      incomingUrl = new URL(req.originalUrl, 'http://routex.gateway');
    } catch {
      return res.status(400).json({ error: 'Invalid request URL.' });
    }

    let registeredApis;
    try {
      const result = await pool.query(
        `SELECT id, route_prefix
         FROM registered_apis
         WHERE project_id = $1::uuid
           AND active = TRUE`,
        [req.projectId],
      );
      registeredApis = result.rows;
    } catch {
      console.error('Gateway could not look up the registered API route.');
      return res.status(503).json({ error: 'Gateway routing is temporarily unavailable.' });
    }

    const api = registeredApis
      .filter((registeredApi) => pathMatchesPrefix(incomingUrl.pathname, registeredApi.route_prefix))
      .sort((left, right) => right.route_prefix.length - left.route_prefix.length)[0];

    if (!api) {
      return res.status(404).json({ error: 'No registered API matches this request path.' });
    }

    let backend;
    try {
      const result = await pool.query(
        `SELECT base_url
         FROM backend_instances
         WHERE registered_api_id = $1::uuid
           AND active = TRUE
         ORDER BY created_at ASC, id ASC
         LIMIT 1`,
        [api.id],
      );
      backend = result.rows[0];
    } catch {
      console.error('Gateway could not look up an active backend instance.');
      return res.status(503).json({ error: 'Gateway routing is temporarily unavailable.' });
    }

    if (!backend) {
      return res.status(503).json({ error: 'No active backend is registered for this API.' });
    }

    const backendUrl = buildBackendUrl(backend.base_url, api.route_prefix, incomingUrl);
    if (!backendUrl) {
      console.error('Gateway found an invalid registered backend URL.');
      return res.status(502).json({ error: 'The registered backend URL is invalid.' });
    }

    const hasBody = hasIncomingBody(req);
    const requestOptions = {
      method: req.method,
      headers: createForwardHeaders(req),
      redirect: 'manual',
    };
    if (hasBody) {
      requestOptions.body = req;
      requestOptions.duplex = 'half';
    }

    try {
      const backendResponse = await fetchImpl(backendUrl, requestOptions);
      res.statusCode = backendResponse.status;
      setBackendResponseHeaders(res, backendResponse);

      if (!backendResponse.body || req.method === 'HEAD') {
        await backendResponse.body?.cancel();
        return res.end();
      }

      await pipeline(Readable.fromWeb(backendResponse.body), res);
    } catch {
      console.error('Gateway could not complete the backend request.');
      if (res.headersSent) return res.destroy();
      return res.status(502).json({ error: 'Backend service is unavailable.' });
    }
  };
}
