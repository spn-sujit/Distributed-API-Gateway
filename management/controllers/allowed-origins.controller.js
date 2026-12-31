import { pool } from '../config/database.js';

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const duplicateOriginConstraint = 'allowed_origins_project_id_origin_key';

function normalizeOrigin(value) {
  if (typeof value !== 'string') return null;

  const input = value.trim();
  if (!input || input.length > 2048 || /[\s\u0000-\u001f\u007f]/.test(input)) return null;

  try {
    const url = new URL(input);
    if (!['http:', 'https:'].includes(url.protocol)) return null;
    if (!url.hostname || url.username || url.password || url.search || url.hash) return null;
    if (url.pathname !== '/') return null;

    return url.origin;
  } catch {
    return null;
  }
}

export async function registerOrigin(req, res) {
  const { projectId } = req.params;
  if (!uuidPattern.test(projectId)) {
    return res.status(400).json({ error: 'Project ID must be a valid UUID.' });
  }

  const origin = normalizeOrigin(req.body?.origin);
  if (!origin) {
    return res.status(400).json({
      error: 'Origin must be a valid HTTP or HTTPS origin without credentials, path, query, or fragment.',
    });
  }

  try {
    const result = await pool.query(
      `INSERT INTO allowed_origins (project_id, origin)
       SELECT id, $2
       FROM projects
       WHERE id = $1::uuid
         AND owner_clerk_user_id = $3
       RETURNING id, project_id, origin, is_verified, created_at, updated_at`,
      [projectId, origin, req.clerkUserId],
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Project not found.' });
    }

    return res.status(201).json({ origin: result.rows[0] });
  } catch (error) {
    if (error.code === '23505' && error.constraint === duplicateOriginConstraint) {
      return res.status(409).json({ error: 'This origin is already registered for the project.' });
    }

    if (error.code === '23503') {
      return res.status(404).json({ error: 'Project not found.' });
    }

    console.error(`Could not register allowed origin: ${error.message}`);
    return res.status(500).json({ error: 'Could not register allowed origin.' });
  }
}
