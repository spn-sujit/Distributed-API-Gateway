import { pool } from '../config/database.js';

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const maxNameLength = 120;

function normalizeBaseUrl(value) {
  if (typeof value !== 'string') return null;

  const input = value.trim();
  if (!input || input.length > 2048 || /[\s\u0000-\u001f\u007f]/.test(input)) return null;

  try {
    const url = new URL(input);
    if (!['http:', 'https:'].includes(url.protocol)) return null;
    if (!url.hostname || url.username || url.password || url.search || url.hash) return null;

    return url.toString().replace(/\/$/, '');
  } catch {
    return null;
  }
}

export async function createBackendInstance(req, res) {
  const { apiId } = req.params;
  if (!uuidPattern.test(apiId)) {
    return res.status(400).json({ error: 'API ID must be a valid UUID.' });
  }

  const { name: inputName, baseUrl: inputBaseUrl } = req.body ?? {};
  if (
    typeof inputName !== 'string'
    || !inputName.trim()
    || inputName.trim().length > maxNameLength
    || /[\u0000-\u001f\u007f]/.test(inputName)
  ) {
    return res.status(400).json({
      error: `Name must be a non-empty string of at most ${maxNameLength} characters.`,
    });
  }

  const baseUrl = normalizeBaseUrl(inputBaseUrl);
  if (!baseUrl) {
    return res.status(400).json({
      error: 'Base URL must be a valid HTTP or HTTPS URL without credentials, query, or fragment.',
    });
  }

  try {
    const result = await pool.query(
      `INSERT INTO backend_instances (registered_api_id, name, base_url)
       SELECT api.id, $2, $3
       FROM registered_apis AS api
       JOIN projects AS project ON project.id = api.project_id
       WHERE api.id = $1::uuid
         AND project.owner_clerk_user_id = $4
       RETURNING id, registered_api_id, name, base_url, active, created_at, updated_at`,
      [apiId, inputName.trim(), baseUrl, req.clerkUserId],
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'API not found.' });
    }

    return res.status(201).json({ backendInstance: result.rows[0] });
  } catch (error) {
    if (error.code === '23503') {
      return res.status(404).json({ error: 'API not found.' });
    }

    console.error(`Could not register backend instance: ${error.message}`);
    return res.status(500).json({ error: 'Could not register backend instance.' });
  }
}
