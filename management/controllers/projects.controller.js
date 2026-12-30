import { randomUUID } from 'node:crypto';
import { pool } from '../config/database.js';

function makeSlug(name) {
  const slug = name
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120)
    .replace(/-+$/g, '');

  return slug || 'project';
}

export async function createProject(req, res) {
  const { name } = req.body ?? {};

  if (typeof name !== 'string' || !name.trim() || name.trim().length > 120) {
    return res.status(400).json({
      error: 'Name must be a non-empty string of at most 120 characters.',
    });
  }

  const normalizedName = name.trim();
  const baseSlug = makeSlug(normalizedName);

  try {
    for (let suffix = 1; suffix <= 1000; suffix += 1) {
      const slug = suffix === 1 ? baseSlug : `${baseSlug.slice(0, 120 - String(suffix).length - 1).replace(/-+$/g, '')}-${suffix}`;
      const result = await pool.query(
        `INSERT INTO projects (id, owner_clerk_user_id, name, slug)
         VALUES ($1, $2, $3, $4)
         ON CONFLICT (slug) DO NOTHING
         RETURNING id, owner_clerk_user_id, name, slug, active, created_at, updated_at`,
        [randomUUID(), req.clerkUserId, normalizedName, slug],
      );

      if (result.rowCount === 1) {
        return res.status(201).json({ project: result.rows[0] });
      }
    }

    return res.status(409).json({ error: 'Could not allocate a unique project slug.' });
  } catch (error) {
    console.error(`Could not create project: ${error.message}`);
    return res.status(500).json({ error: 'Could not create project.' });
  }
}

export async function listProjects(req, res) {
  try {
    const result = await pool.query(
      `SELECT id, owner_clerk_user_id, name, slug, active, created_at, updated_at
       FROM projects
       WHERE owner_clerk_user_id = $1
       ORDER BY created_at DESC`,
      [req.clerkUserId],
    );

    return res.json({ projects: result.rows });
  } catch (error) {
    console.error(`Could not list projects: ${error.message}`);
    return res.status(500).json({ error: 'Could not fetch projects.' });
  }
}
