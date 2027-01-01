import assert from 'node:assert/strict';
import { Readable, Writable } from 'node:stream';
import test from 'node:test';
import { createProxyController } from '../controllers/proxy.controller.js';

const projectId = '550e8400-e29b-41d4-a716-446655440000';
const apiId = '63f0b4d8-8c9d-4e4a-bfc7-61c9b3243f5f';

class TestResponse extends Writable {
  constructor() {
    super();
    this.statusCode = 200;
    this.headers = {};
    this.chunks = [];
  }

  _write(chunk, _encoding, callback) {
    this.chunks.push(Buffer.from(chunk));
    callback();
  }

  setHeader(name, value) {
    this.headers[name.toLowerCase()] = value;
    return this;
  }

  status(statusCode) {
    this.statusCode = statusCode;
    return this;
  }

  json(value) {
    this.setHeader('content-type', 'application/json');
    this.end(JSON.stringify(value));
    return this;
  }

  get body() {
    return Buffer.concat(this.chunks).toString('utf8');
  }
}

function createRequest({ method = 'GET', originalUrl = '/v1/orders?include=items', headers = {}, body } = {}) {
  const request = body === undefined ? Readable.from([]) : Readable.from([Buffer.from(body)]);
  Object.assign(request, { method, originalUrl, projectId, headers });
  return request;
}

function createPool({ apis = [{ id: apiId, route_prefix: '/v1' }], backend, failOnQuery } = {}) {
  const calls = [];
  return {
    calls,
    async query(sql, values) {
      calls.push({ sql, values });
      if (failOnQuery === calls.length) throw new Error('database unavailable');
      if (calls.length === 1) return { rows: apis };
      return { rows: backend ? [backend] : [] };
    },
  };
}

test('forwards method, body, query and useful headers to the active backend', async () => {
  const pool = createPool({ backend: { base_url: 'http://localhost:5001/service' } });
  const request = createRequest({
    method: 'POST',
    originalUrl: '/v1/orders/42?include=items&lang=en',
    headers: {
      'content-length': '11',
      'content-type': 'text/plain',
      'x-api-key': 'secret-key-value',
      'x-request-id': 'request-123',
    },
    body: 'hello world',
  });
  let observed;
  const controller = createProxyController({
    pool,
    fetchImpl: async (url, options) => {
      const chunks = [];
      for await (const chunk of options.body) chunks.push(Buffer.from(chunk));
      observed = { url: String(url), options, body: Buffer.concat(chunks).toString('utf8') };
      return new Response('created upstream', {
        status: 201,
        headers: { 'content-type': 'text/plain', 'x-backend': 'demo' },
      });
    },
  });
  const response = new TestResponse();

  await controller(request, response);

  assert.equal(pool.calls.length, 2);
  assert.deepEqual(pool.calls[0].values, [projectId]);
  assert.deepEqual(pool.calls[1].values, [apiId]);
  assert.equal(observed.url, 'http://localhost:5001/service/orders/42?include=items&lang=en');
  assert.equal(observed.options.method, 'POST');
  assert.equal(observed.body, 'hello world');
  assert.equal(observed.options.headers.get('content-type'), 'text/plain');
  assert.equal(observed.options.headers.get('x-request-id'), 'request-123');
  assert.equal(observed.options.headers.has('x-api-key'), false);
  assert.equal(observed.options.headers.has('content-length'), false);
  assert.equal(response.statusCode, 201);
  assert.equal(response.headers['x-backend'], 'demo');
  assert.equal(response.body, 'created upstream');
});

test('returns 404 when no active API route matches the incoming path', async () => {
  const pool = createPool({ backend: { base_url: 'http://localhost:5001' } });
  const response = new TestResponse();

  await createProxyController({ pool })(
    createRequest({ originalUrl: '/v10/orders' }),
    response,
  );

  assert.equal(response.statusCode, 404);
  assert.deepEqual(JSON.parse(response.body), { error: 'No registered API matches this request path.' });
  assert.equal(pool.calls.length, 1);
});

test('returns 503 when the matching API has no active backend', async () => {
  const pool = createPool({ backend: undefined });
  const response = new TestResponse();

  await createProxyController({ pool })(createRequest(), response);

  assert.equal(response.statusCode, 503);
  assert.deepEqual(JSON.parse(response.body), { error: 'No active backend is registered for this API.' });
});

test('returns 502 when the backend cannot be reached', async () => {
  const pool = createPool({ backend: { base_url: 'http://localhost:5001' } });
  const response = new TestResponse();
  const controller = createProxyController({
    pool,
    fetchImpl: async () => { throw new Error('connection refused'); },
  });

  await controller(createRequest(), response);

  assert.equal(response.statusCode, 502);
  assert.deepEqual(JSON.parse(response.body), { error: 'Backend service is unavailable.' });
});

test('returns 503 when the database cannot resolve a route', async () => {
  const pool = createPool({ failOnQuery: 1 });
  const response = new TestResponse();

  await createProxyController({ pool })(createRequest(), response);

  assert.equal(response.statusCode, 503);
  assert.deepEqual(JSON.parse(response.body), { error: 'Gateway routing is temporarily unavailable.' });
});
