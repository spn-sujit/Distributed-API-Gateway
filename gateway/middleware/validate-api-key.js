import { createHash } from 'node:crypto';

const cacheKeyPrefix = 'gateway:api-key-validation:';
const unauthorizedResponse = { error: 'Invalid or missing API key.' };

function hashApiKey(apiKey) {
  return createHash('sha256').update(apiKey, 'utf8').digest('hex');
}

export function createApiKeyValidationMiddleware({ pool, redisClient, cacheTtlSeconds = 60 }) {
  return async function validateApiKey(req, res, next) {
    const headerValue = req.get?.('x-api-key') ?? req.headers?.['x-api-key'];
    const apiKey = typeof headerValue === 'string' ? headerValue.trim() : '';

    if (!apiKey) {
      return res.status(401).json(unauthorizedResponse);
    }

    const keyHash = hashApiKey(apiKey);
    const cacheKey = `${cacheKeyPrefix}${keyHash}`;

    try {
      try {
        const cachedProjectId = await redisClient.get(cacheKey);
        if (typeof cachedProjectId === 'string' && cachedProjectId.length > 0) {
          req.projectId = cachedProjectId;
          return next();
        }
      } catch {
        console.error('Gateway API key cache lookup failed; checking Neon.');
      }

      const result = await pool.query(
        `SELECT project_id
         FROM api_keys
         WHERE key_hash = $1
           AND status = 'active'
           AND revoked_at IS NULL
           AND (expires_at IS NULL OR expires_at > NOW())
         LIMIT 1`,
        [keyHash],
      );

      if (result.rowCount === 0) {
        return res.status(401).json(unauthorizedResponse);
      }

      const projectId = result.rows[0].project_id;
      req.projectId = projectId;

      try {
        await redisClient.set(cacheKey, projectId, { EX: cacheTtlSeconds });
      } catch {
        console.error('Gateway API key cache write failed.');
      }

      return next();
    } catch {
      console.error('Gateway API key database validation failed.');
      return res.status(503).json({ error: 'API key validation is temporarily unavailable.' });
    }
  };
}
