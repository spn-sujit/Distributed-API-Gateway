CREATE TABLE IF NOT EXISTS projects (
  id UUID PRIMARY KEY,
  owner_clerk_user_id TEXT NOT NULL,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_projects_owner_clerk_user_id
  ON projects (owner_clerk_user_id);
