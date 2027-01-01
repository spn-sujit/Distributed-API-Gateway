import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import test from 'node:test';
import { createApiKeyValidationMiddleware } from '../middleware/validate-api-key.js';

const rawApiKey = 'rx_live_A1b2C3d4E5f6G7h8I9j0K1l2M3n4O5p6Q7r8S9t0U1v';
const keyHash = createHash('sha256').update(rawApiKey, 'utf8').digest('hex');
const projectId = '550e8400-e29b-41d4-a716-446655440000';

function createResponse() {
  return {
    statusCode: 200,
    body: undefined,
    status(statusCode) {
      this.statusCode = statusCode;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
  };
}

async function invokeMiddleware({ header = rawApiKey, redisGet, redisSet, query }) {
  const redisCalls = [];
  const databaseCalls = [];
  const request = {
    headers: header === undefined ? {} : { 'x-api-key': header },
  };
  const response = createResponse();
  let nextCalled = false;

  const middleware = createApiKeyValidationMiddleware({
    pool: {
      async query(queryText, values) {
        databaseCalls.push({ queryText, values });
        return query ? query(queryText, values) : { rowCount: 1, rows: [{ project_id: projectId }] };
      },
    },
    redisClient: {
      async get(cacheKey) {
        redisCalls.push({ command: 'get', cacheKey });
        if (redisGet) return redisGet(cacheKey);
        return null;
      },
      async set(cacheKey, value, options) {
        redisCalls.push({ command: 'set', cacheKey, value, options });
        if (redisSet) return redisSet(cacheKey, value, options);
        return 'OK';
      },
    },
  });

  await middleware(request, response, () => {
    nextCalled = true;
  });

  return { request, response, nextCalled, redisCalls, databaseCalls };
}

test('accepts a valid key, returns its project ID to the request, and caches only the hash mapping', async () => {
  const result = await invokeMiddleware({});

  assert.equal(result.response.statusCode, 200);
  assert.equal(result.nextCalled, true);
  assert.equal(result.request.projectId, projectId);
  assert.equal(result.databaseCalls.length, 1);
  assert.deepEqual(result.databaseCalls[0].values, [keyHash]);
  assert.match(result.databaseCalls[0].queryText, /status = 'active'/);
  assert.match(result.databaseCalls[0].queryText, /revoked_at IS NULL/);
  assert.match(result.databaseCalls[0].queryText, /expires_at IS NULL OR expires_at > NOW\(\)/);
  assert.equal(result.redisCalls[0].command, 'get');
  assert.equal(result.redisCalls[0].cacheKey, `gateway:api-key-validation:${keyHash}`);
  assert.equal(result.redisCalls[1].command, 'set');
  assert.equal(result.redisCalls[1].value, projectId);
  assert.deepEqual(result.redisCalls[1].options, { EX: 60 });
  assert.equal(result.redisCalls.some((call) => call.cacheKey.includes(rawApiKey)), false);
  assert.equal(result.redisCalls.some((call) => call.value === rawApiKey), false);
});

test('uses a successful Redis cache result before querying Neon', async () => {
  const result = await invokeMiddleware({ redisGet: async () => projectId });

  assert.equal(result.response.statusCode, 200);
  assert.equal(result.nextCalled, true);
  assert.equal(result.request.projectId, projectId);
  assert.equal(result.databaseCalls.length, 0);
  assert.deepEqual(result.redisCalls.map((call) => call.command), ['get']);
});

test('rejects an invalid key', async () => {
  const result = await invokeMiddleware({
    query: async () => ({ rowCount: 0, rows: [] }),
  });

  assert.equal(result.response.statusCode, 401);
  assert.deepEqual(result.response.body, { error: 'Invalid or missing API key.' });
  assert.equal(result.nextCalled, false);
  assert.equal(result.redisCalls.length, 1);
  assert.equal(result.databaseCalls.length, 1);
});

test('rejects expired keys because the database expiry condition excludes them', async () => {
  const result = await invokeMiddleware({
    query: async (queryText) => {
      assert.match(queryText, /expires_at IS NULL OR expires_at > NOW\(\)/);
      return { rowCount: 0, rows: [] };
    },
  });

  assert.equal(result.response.statusCode, 401);
  assert.equal(result.nextCalled, false);
});

test('rejects revoked keys because the database status and revoked_at conditions exclude them', async () => {
  const result = await invokeMiddleware({
    query: async (queryText) => {
      assert.match(queryText, /status = 'active'/);
      assert.match(queryText, /revoked_at IS NULL/);
      return { rowCount: 0, rows: [] };
    },
  });

  assert.equal(result.response.statusCode, 401);
  assert.equal(result.nextCalled, false);
});

test('rejects a missing API key without querying Redis or Neon', async () => {
  const result = await invokeMiddleware({ header: null });

  assert.equal(result.response.statusCode, 401);
  assert.deepEqual(result.response.body, { error: 'Invalid or missing API key.' });
  assert.equal(result.nextCalled, false);
  assert.equal(result.redisCalls.length, 0);
  assert.equal(result.databaseCalls.length, 0);
});

test('continues with Neon validation when Redis cache access fails', async () => {
  const result = await invokeMiddleware({
    redisGet: async () => { throw new Error('redis unavailable'); },
  });

  assert.equal(result.response.statusCode, 200);
  assert.equal(result.nextCalled, true);
  assert.equal(result.request.projectId, projectId);
  assert.equal(result.databaseCalls.length, 1);
});

test('returns 503 when Neon validation fails', async () => {
  const result = await invokeMiddleware({
    query: async () => { throw new Error('database unavailable'); },
  });

  assert.equal(result.response.statusCode, 503);
  assert.deepEqual(result.response.body, { error: 'API key validation is temporarily unavailable.' });
  assert.equal(result.nextCalled, false);
});
