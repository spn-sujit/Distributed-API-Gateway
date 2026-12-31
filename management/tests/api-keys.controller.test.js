import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import test from 'node:test';
import { pool } from '../config/database.js';
import { createApiKey } from '../controllers/api-keys.controller.js';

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
    await createApiKey({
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
    query: async () => { queried = true; },
  });

  assert.equal(response.statusCode, 400);
  assert.equal(queried, false);
});

test('rejects an invalid optional key name before querying the database', async () => {
  let queried = false;
  const response = await invokeController({
    body: { name: ' ' },
    query: async () => { queried = true; },
  });

  assert.equal(response.statusCode, 400);
  assert.equal(queried, false);
});

test('generates a secure key, stores only its prefix and SHA-256 hash, and returns it once', async () => {
  const calls = [];
  const created = {
    id: '19f4ab8b-f9b4-4a8b-9333-4c899ab18830',
    project_id: validProjectId,
    name: 'API key',
    prefix: undefined,
    status: 'active',
    expires_at: null,
    created_at: '2027-01-01T00:00:00.000Z',
    updated_at: '2027-01-01T00:00:00.000Z',
  };

  const response = await invokeController({
    query: async (queryText, values) => {
      calls.push({ queryText, values });
      if (calls.length === 1) return { rowCount: 1, rows: [{ id: validProjectId }] };

      created.prefix = values[2];
      return { rowCount: 1, rows: [created] };
    },
  });

  const rawKey = response.body.apiKey;
  assert.equal(response.statusCode, 201);
  assert.match(rawKey, /^rx_live_[A-Za-z0-9_-]{43}$/);
  assert.deepEqual(response.body.key, created);
  assert.equal(calls.length, 2);
  assert.match(calls[0].queryText, /owner_clerk_user_id = \$2/);
  assert.match(calls[1].queryText, /INSERT INTO api_keys/);
  assert.match(calls[1].queryText, /owner_clerk_user_id = \$5/);
  assert.equal(calls[1].values[0], validProjectId);
  assert.equal(calls[1].values[1], 'API key');
  assert.equal(calls[1].values[2], rawKey.slice(0, 16));
  assert.equal(calls[1].values[3], createHash('sha256').update(rawKey, 'utf8').digest('hex'));
  assert.equal(calls[1].values.includes(rawKey), false);
  assert.equal('key_hash' in response.body.key, false);
});

test('uses a supplied key name', async () => {
  let insertValues;
  const response = await invokeController({
    body: { name: 'Production integration' },
    query: async (queryText, values) => {
      if (queryText.includes('INSERT INTO api_keys')) {
        insertValues = values;
        return {
          rowCount: 1,
          rows: [{ id: 'key-id', project_id: validProjectId, name: values[1], prefix: values[2] }],
        };
      }
      return { rowCount: 1, rows: [{ id: validProjectId }] };
    },
  });

  assert.equal(response.statusCode, 201);
  assert.equal(insertValues[1], 'Production integration');
});

test('does not generate or insert a key for a missing or unowned project', async () => {
  let calls = 0;
  const response = await invokeController({
    body: {},
    query: async () => {
      calls += 1;
      return { rowCount: 0, rows: [] };
    },
  });

  assert.equal(response.statusCode, 404);
  assert.deepEqual(response.body, { error: 'Project not found.' });
  assert.equal(calls, 1);
});

test('retries a duplicate key prefix', async () => {
  let insertCalls = 0;
  const response = await invokeController({
    query: async (queryText, values) => {
      if (!queryText.includes('INSERT INTO api_keys')) {
        return { rowCount: 1, rows: [{ id: validProjectId }] };
      }
      insertCalls += 1;
      if (insertCalls === 1) {
        const error = new Error('duplicate key prefix');
        error.code = '23505';
        error.constraint = 'api_keys_prefix_key';
        throw error;
      }
      return {
        rowCount: 1,
        rows: [{ id: 'key-id', project_id: validProjectId, name: values[1], prefix: values[2] }],
      };
    },
  });

  assert.equal(response.statusCode, 201);
  assert.equal(insertCalls, 2);
  assert.equal(response.body.key.prefix, response.body.apiKey.slice(0, 16));
});

test('returns 500 when the database check or insert fails', async (t) => {
  await t.test('project lookup fails', async () => {
    const response = await invokeController({
      query: async () => { throw new Error('database unavailable'); },
      silenceError: true,
    });
    assert.equal(response.statusCode, 500);
  });

  await t.test('key insert fails', async () => {
    const response = await invokeController({
      query: async (queryText) => {
        if (queryText.includes('INSERT INTO api_keys')) throw new Error('database unavailable');
        return { rowCount: 1, rows: [{ id: validProjectId }] };
      },
      silenceError: true,
    });
    assert.equal(response.statusCode, 500);
    assert.deepEqual(response.body, { error: 'Could not create API key.' });
  });
});
