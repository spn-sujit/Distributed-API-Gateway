import assert from 'node:assert/strict';
import test from 'node:test';
import { pool } from '../config/database.js';
import { registerOrigin } from '../controllers/allowed-origins.controller.js';

const validProjectId = '550e8400-e29b-41d4-a716-446655440000';

async function invokeController({ projectId = validProjectId, body, query, silenceError = false }) {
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
    await registerOrigin({
      params: { projectId },
      body,
      clerkUserId: 'user_routex_test',
    }, response);
    return response;
  } finally {
    pool.query = originalQuery;
    console.error = originalConsoleError;
  }
}

test('rejects an invalid project ID before querying the database', async () => {
  let queried = false;
  const response = await invokeController({
    projectId: 'not-a-uuid',
    body: { origin: 'http://localhost:5173' },
    query: async () => { queried = true; },
  });

  assert.equal(response.statusCode, 400);
  assert.equal(queried, false);
});

test('rejects invalid origins', async (t) => {
  const invalidOrigins = [
    undefined,
    '',
    'null',
    'ftp://localhost:5173',
    'http://user:pass@localhost:5173',
    'http://localhost:5173/api',
    'https://example.com?mode=app',
    'https://example.com#section',
  ];

  for (const origin of invalidOrigins) {
    await t.test(String(origin), async () => {
      let queried = false;
      const response = await invokeController({
        body: { origin },
        query: async () => { queried = true; },
      });

      assert.equal(response.statusCode, 400);
      assert.equal(queried, false);
    });
  }
});

test('normalizes and creates a localhost origin for the authenticated owner', async () => {
  let queryText = '';
  let queryValues;
  const created = {
    id: '19f4ab8b-f9b4-4a8b-9333-4c899ab18830',
    project_id: validProjectId,
    origin: 'http://localhost:5173',
    is_verified: false,
    created_at: '2026-12-31T00:00:00.000Z',
    updated_at: '2026-12-31T00:00:00.000Z',
  };
  const response = await invokeController({
    body: { origin: ' HTTP://LOCALHOST:5173/ ' },
    query: async (text, values) => {
      queryText = text;
      queryValues = values;
      return { rowCount: 1, rows: [created] };
    },
  });

  assert.equal(response.statusCode, 201);
  assert.deepEqual(response.body, { origin: created });
  assert.match(queryText, /INSERT INTO allowed_origins/);
  assert.match(queryText, /owner_clerk_user_id = \$3/);
  assert.deepEqual(queryValues, [validProjectId, 'http://localhost:5173', 'user_routex_test']);
});

test('returns 404 when the project is missing or belongs to another developer', async () => {
  const response = await invokeController({
    body: { origin: 'https://api.example.com' },
    query: async () => ({ rowCount: 0, rows: [] }),
  });

  assert.equal(response.statusCode, 404);
  assert.deepEqual(response.body, { error: 'Project not found.' });
});

test('returns 409 when the project already has this normalized origin', async () => {
  const duplicateError = new Error('duplicate origin');
  duplicateError.code = '23505';
  duplicateError.constraint = 'allowed_origins_project_id_origin_key';
  const response = await invokeController({
    body: { origin: 'https://api.example.com' },
    query: async () => { throw duplicateError; },
  });

  assert.equal(response.statusCode, 409);
  assert.deepEqual(response.body, { error: 'This origin is already registered for the project.' });
});

test('returns a generic 500 response for database errors', async () => {
  const response = await invokeController({
    body: { origin: 'https://api.example.com' },
    query: async () => { throw new Error('database unavailable'); },
    silenceError: true,
  });

  assert.equal(response.statusCode, 500);
  assert.deepEqual(response.body, { error: 'Could not register allowed origin.' });
});
