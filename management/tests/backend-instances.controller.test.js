import assert from 'node:assert/strict';
import test from 'node:test';
import { pool } from '../config/database.js';
import { createBackendInstance } from '../controllers/backend-instances.controller.js';

const validApiId = '550e8400-e29b-41d4-a716-446655440000';

async function invokeController({ apiId = validApiId, body, query, silenceError = false }) {
  const originalQuery = pool.query;
  const originalConsoleError = console.error;
  if (query) pool.query = query;
  if (silenceError) console.error = () => {};

  const response = {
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

  try {
    await createBackendInstance({
      params: { apiId },
      body,
      clerkUserId: 'user_routex_test',
    }, response);
    return response;
  } finally {
    pool.query = originalQuery;
    console.error = originalConsoleError;
  }
}

test('rejects an invalid API ID before querying the database', async () => {
  let queried = false;
  const response = await invokeController({
    apiId: 'not-a-uuid',
    body: { name: 'Orders backend', baseUrl: 'http://localhost:5001' },
    query: async () => { queried = true; },
  });

  assert.equal(response.statusCode, 400);
  assert.equal(queried, false);
});

test('rejects invalid names and backend URLs', async (t) => {
  const invalidBodies = [
    { name: '', baseUrl: 'http://localhost:5001' },
    { name: 'x'.repeat(121), baseUrl: 'http://localhost:5001' },
    { name: 'Orders backend', baseUrl: 'ftp://localhost:5001' },
    { name: 'Orders backend', baseUrl: 'http://user:pass@localhost:5001' },
    { name: 'Orders backend', baseUrl: 'http://localhost:5001?token=secret' },
  ];

  for (const body of invalidBodies) {
    await t.test(JSON.stringify(body), async () => {
      let queried = false;
      const response = await invokeController({
        body,
        query: async () => { queried = true; },
      });

      assert.equal(response.statusCode, 400);
      assert.equal(queried, false);
    });
  }
});

test('creates a backend for an owned API and allows localhost URLs', async () => {
  let queryText = '';
  let queryValues;
  const created = {
    id: '19f4ab8b-f9b4-4a8b-9333-4c899ab18830',
    registered_api_id: validApiId,
    name: 'Orders backend',
    base_url: 'http://localhost:5001',
    active: true,
    created_at: '2026-12-31T00:00:00.000Z',
    updated_at: '2026-12-31T00:00:00.000Z',
  };
  const response = await invokeController({
    body: { name: ' Orders backend ', baseUrl: 'http://localhost:5001/' },
    query: async (text, values) => {
      queryText = text;
      queryValues = values;
      return { rowCount: 1, rows: [created] };
    },
  });

  assert.equal(response.statusCode, 201);
  assert.deepEqual(response.body, { backendInstance: created });
  assert.match(queryText, /JOIN projects AS project/);
  assert.match(queryText, /project\.owner_clerk_user_id = \$4/);
  assert.deepEqual(queryValues, [validApiId, 'Orders backend', 'http://localhost:5001', 'user_routex_test']);
});

test('returns 404 when the API is missing or belongs to another developer', async () => {
  const response = await invokeController({
    body: { name: 'Orders backend', baseUrl: 'http://localhost:5001' },
    query: async () => ({ rowCount: 0, rows: [] }),
  });

  assert.equal(response.statusCode, 404);
  assert.deepEqual(response.body, { error: 'API not found.' });
});

test('returns a generic 500 response for database errors', async () => {
  const response = await invokeController({
    body: { name: 'Orders backend', baseUrl: 'http://localhost:5001' },
    query: async () => { throw new Error('database unavailable'); },
    silenceError: true,
  });

  assert.equal(response.statusCode, 500);
  assert.deepEqual(response.body, { error: 'Could not register backend instance.' });
});
