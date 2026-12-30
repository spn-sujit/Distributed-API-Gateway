import { pool } from '../config/database.js';

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const routeSegmentPattern = /^[a-zA-Z0-9._~-]+$/;

function normalizeRoutePrefix(value) {
  if (typeof value !== 'string') return null;

  const trimmed = value.trim();
  if (!trimmed.startsWith('/') || trimmed.includes('//') || /[?#\\\s]/.test(trimmed)) return null;

  const normalized = trimmed.length > 1 ? trimmed.replace(/\/$/, '') : trimmed;
  if (normalized === '/') return normalized;

  const segments = normalized.slice(1).split('/');
  if (segments.some((segment) => (
    !routeSegmentPattern.test(segment) || segment === '.' || segment === '..'
  ))) return null;

  return normalized;
}

export async function registerApi(req, res) {
  const { projectId } = req.params;
  if (!uuidPattern.test(projectId)) {
    return res.status(400).json({ error: 'Project ID must be a valid UUID.' });
  }

  const { name: inputName, routePrefix: inputRoutePrefix } = req.body ?? {};
  if (typeof inputName !== 'string' || !inputName.trim()) {
    return res.status(400).json({ error: 'Name must be a non-empty string.' });
  }

  const routePrefix = normalizeRoutePrefix(inputRoutePrefix);
  if (!routePrefix) {
    return res.status(400).json({
      error: 'Route prefix must be a valid path starting with /.',
    });
  }

  try {
    const result = await pool.query(
      `INSERT INTO registered_apis (project_id, name, route_prefix)
       SELECT id, $2, $3
       FROM projects
       WHERE id = $1::uuid AND owner_clerk_user_id = $4
       RETURNING id, project_id, name, route_prefix, active, created_at, updated_at`,
      [projectId, inputName.trim(), routePrefix, req.clerkUserId],
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Project not found.' });
    }

    return res.status(201).json({ api: result.rows[0] });
  } catch (error) {
    if (error.code === '23505' && error.constraint === 'registered_apis_project_id_route_prefix_key') {
      return res.status(409).json({ error: 'This route prefix is already registered in the project.' });
    }

    if (error.code === '23503') {
      return res.status(404).json({ error: 'Project not found.' });
    }

    console.error(`Could not register API: ${error.message}`);
    return res.status(500).json({ error: 'Could not register API.' });
  }
}
