import { createHash, randomBytes } from 'node:crypto';
import { pool } from '../config/database.js';

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const duplicatePrefixConstraint = 'api_keys_prefix_key';
const maxNameLength = 120;
const maxPrefixRetries = 3;

function makeApiKey() {
  return `rx_live_${randomBytes(32).toString('base64url')}`;
}

function hashApiKey(apiKey) {
  return createHash('sha256').update(apiKey, 'utf8').digest('hex');
}

export async function createApiKey(req, res) {
  const { projectId } = req.params;
  if (!uuidPattern.test(projectId)) {
    return res.status(400).json({ error: 'Project ID must be a valid UUID.' });
  }

  const inputName = req.body?.name;
  if (
    inputName !== undefined
    && (
      typeof inputName !== 'string'
      || !inputName.trim()
      || inputName.trim().length > maxNameLength
      || /[\u0000-\u001f\u007f]/.test(inputName)
    )
  ) {
    return res.status(400).json({
      error: `Name must be a non-empty string of at most ${maxNameLength} characters.`,
    });
  }
  const name = typeof inputName === 'string' ? inputName.trim() : 'API key';

  try {
    const projectResult = await pool.query(
      `SELECT id
       FROM projects
       WHERE id = $1::uuid
         AND owner_clerk_user_id = $2`,
      [projectId, req.clerkUserId],
    );

    if (projectResult.rowCount === 0) {
      return res.status(404).json({ error: 'Project not found.' });
    }

    for (let attempt = 0; attempt < maxPrefixRetries; attempt += 1) {
      const apiKey = makeApiKey();
      const prefix = apiKey.slice(0, 16);
      const keyHash = hashApiKey(apiKey);

      try {
        const result = await pool.query(
          `INSERT INTO api_keys (project_id, name, prefix, key_hash)
           SELECT id, $2, $3, $4
           FROM projects
           WHERE id = $1::uuid
             AND owner_clerk_user_id = $5
           RETURNING id, project_id, name, prefix, status, expires_at, created_at, updated_at`,
          [projectId, name, prefix, keyHash, req.clerkUserId],
        );

        if (result.rowCount === 0) {
          return res.status(404).json({ error: 'Project not found.' });
        }

        return res.status(201).json({ apiKey, key: result.rows[0] });
      } catch (error) {
        if (error.code === '23505' && error.constraint === duplicatePrefixConstraint) {
          continue;
        }
        if (error.code === '23503') {
          return res.status(404).json({ error: 'Project not found.' });
        }
        throw error;
      }
    }

    return res.status(500).json({ error: 'Could not generate a unique API key.' });
  } catch (error) {
    console.error(`Could not create API key: ${error.message}`);
    return res.status(500).json({ error: 'Could not create API key.' });
  }
}
