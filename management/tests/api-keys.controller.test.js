import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import test from 'node:test';
import { pool } from '../config/database.js';
import { createApiKey, listApiKeys, revokeApiKey } from '../controllers/api-keys.controller.js';

const validProjectId = '550e8400-e29b-41d4-a716-446655440000';
const validKeyId = '19f4ab8b-f9b4-4a8b-9333-4c899ab18830';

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

async function invokeListController({ projectId = validProjectId, query, silenceError = false }) {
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
    await listApiKeys({
      params: { projectId },
      clerkUserId: 'user_routex_test',
    }, response);
    return response;
  } finally {
    pool.query = originalQuery;
    console.error = originalConsoleError;
  }
}

async function invokeRevokeController({
  projectId = validProjectId,
  keyId = validKeyId,
  query,
  silenceError = false,
}) {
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
    await revokeApiKey({
      params: { projectId, keyId },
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

test('lists only safe API key fields for the authenticated owner project', async () => {
  const calls = [];
  const apiKeys = [
    {
      id: '19f4ab8b-f9b4-4a8b-9333-4c899ab18830',
      name: 'Production key',
      prefix: 'rx_live_abcdefgh',
      status: 'active',
      expires_at: null,
      created_at: '2027-01-01T00:00:00.000Z',
    },
  ];
  const response = await invokeListController({
    query: async (queryText, values) => {
      calls.push({ queryText, values });
      if (calls.length === 1) return { rowCount: 1, rows: [{ id: validProjectId }] };
      return { rowCount: 1, rows: apiKeys };
    },
  });

  assert.equal(response.statusCode, 200);
  assert.deepEqual(response.body, { apiKeys });
  assert.equal(calls.length, 2);
  assert.match(calls[0].queryText, /owner_clerk_user_id = \$2/);
  assert.deepEqual(calls[0].values, [validProjectId, 'user_routex_test']);
  assert.match(calls[1].queryText, /SELECT id, name, prefix, status, expires_at, created_at/);
  assert.match(calls[1].queryText, /WHERE project_id = \$1::uuid/);
  assert.match(calls[1].queryText, /ORDER BY created_at DESC/);
  assert.doesNotMatch(calls[1].queryText, /key_hash|apiKey/i);
  assert.equal('key_hash' in response.body.apiKeys[0], false);
});

test('returns an empty API key array when an owned project has no keys', async () => {
  let calls = 0;
  const response = await invokeListController({
    query: async () => {
      calls += 1;
      if (calls === 1) return { rowCount: 1, rows: [{ id: validProjectId }] };
      return { rowCount: 0, rows: [] };
    },
  });

  assert.equal(response.statusCode, 200);
  assert.deepEqual(response.body, { apiKeys: [] });
  assert.equal(calls, 2);
});

test('returns 400 for an invalid project ID without querying the database', async () => {
  let queried = false;
  const response = await invokeListController({
    projectId: 'not-a-uuid',
    query: async () => { queried = true; },
  });

  assert.equal(response.statusCode, 400);
  assert.equal(queried, false);
});

test('returns 404 when the requested project is missing or unowned', async () => {
  let calls = 0;
  const response = await invokeListController({
    query: async () => {
      calls += 1;
      return { rowCount: 0, rows: [] };
    },
  });

  assert.equal(response.statusCode, 404);
  assert.deepEqual(response.body, { error: 'Project not found.' });
  assert.equal(calls, 1);
});

test('returns 500 when project or API key listing queries fail', async (t) => {
  await t.test('project ownership query fails', async () => {
    const response = await invokeListController({
      query: async () => { throw new Error('database unavailable'); },
      silenceError: true,
    });
    assert.equal(response.statusCode, 500);
    assert.deepEqual(response.body, { error: 'Could not fetch API keys.' });
  });

  await t.test('API key query fails', async () => {
    let calls = 0;
    const response = await invokeListController({
      query: async () => {
        calls += 1;
        if (calls === 1) return { rowCount: 1, rows: [{ id: validProjectId }] };
        throw new Error('database unavailable');
      },
      silenceError: true,
    });
    assert.equal(response.statusCode, 500);
    assert.deepEqual(response.body, { error: 'Could not fetch API keys.' });
  });
});

test('revokes the API key under the owned project and returns safe metadata', async () => {
  const calls = [];
  const updatedKey = {
    id: validKeyId,
    project_id: validProjectId,
    name: 'Production key',
    prefix: 'rx_live_abcdefgh',
    status: 'revoked',
    expires_at: null,
    revoked_at: '2027-01-01T01:00:00.000Z',
    created_at: '2027-01-01T00:00:00.000Z',
    updated_at: '2027-01-01T01:00:00.000Z',
  };
  const response = await invokeRevokeController({
    query: async (queryText, values) => {
      calls.push({ queryText, values });
      if (calls.length === 1) return { rowCount: 1, rows: [{ id: validProjectId }] };
      return { rowCount: 1, rows: [updatedKey] };
    },
  });

  assert.equal(response.statusCode, 200);
  assert.deepEqual(response.body, { key: updatedKey });
  assert.equal(calls.length, 2);
  assert.match(calls[0].queryText, /owner_clerk_user_id = \$2/);
  assert.deepEqual(calls[0].values, [validProjectId, 'user_routex_test']);
  assert.match(calls[1].queryText, /UPDATE api_keys/);
  assert.match(calls[1].queryText, /status = 'revoked'/);
  assert.match(calls[1].queryText, /revoked_at = COALESCE\(revoked_at, NOW\(\)\)/);
  assert.match(calls[1].queryText, /WHERE id = \$1::uuid\s+AND project_id = \$2::uuid/);
  assert.doesNotMatch(calls[1].queryText, /DELETE FROM|key_hash/i);
  assert.deepEqual(calls[1].values, [validKeyId, validProjectId]);
  assert.equal('key_hash' in response.body.key, false);
});

test('rejects invalid project or key IDs before querying the database', async (t) => {
  for (const testCase of [
    { projectId: 'not-a-uuid', keyId: validKeyId, expected: 'Project ID must be a valid UUID.' },
    { projectId: validProjectId, keyId: 'not-a-uuid', expected: 'API key ID must be a valid UUID.' },
  ]) {
    await t.test(testCase.expected, async () => {
      let queried = false;
      const response = await invokeRevokeController({
        projectId: testCase.projectId,
        keyId: testCase.keyId,
        query: async () => { queried = true; },
      });

      assert.equal(response.statusCode, 400);
      assert.deepEqual(response.body, { error: testCase.expected });
      assert.equal(queried, false);
    });
  }
});

test('returns 404 when the project is missing or not owned by the authenticated user', async () => {
  let calls = 0;
  const response = await invokeRevokeController({
    query: async () => {
      calls += 1;
      return { rowCount: 0, rows: [] };
    },
  });

  assert.equal(response.statusCode, 404);
  assert.deepEqual(response.body, { error: 'Project not found.' });
  assert.equal(calls, 1);
});

test('returns 404 when the API key is missing or belongs to another project', async () => {
  let calls = 0;
  const response = await invokeRevokeController({
    query: async () => {
      calls += 1;
      if (calls === 1) return { rowCount: 1, rows: [{ id: validProjectId }] };
      return { rowCount: 0, rows: [] };
    },
  });

  assert.equal(response.statusCode, 404);
  assert.deepEqual(response.body, { error: 'API key not found for this project.' });
  assert.equal(calls, 2);
});

test('returns 500 when project ownership or revoke query fails', async (t) => {
  await t.test('project ownership query fails', async () => {
    const response = await invokeRevokeController({
      query: async () => { throw new Error('database unavailable'); },
      silenceError: true,
    });
    assert.equal(response.statusCode, 500);
    assert.deepEqual(response.body, { error: 'Could not revoke API key.' });
  });

  await t.test('revoke query fails', async () => {
    let calls = 0;
    const response = await invokeRevokeController({
      query: async () => {
        calls += 1;
        if (calls === 1) return { rowCount: 1, rows: [{ id: validProjectId }] };
        throw new Error('database unavailable');
      },
      silenceError: true,
    });
    assert.equal(response.statusCode, 500);
    assert.deepEqual(response.body, { error: 'Could not revoke API key.' });
  });
});
