CREATE TABLE IF NOT EXISTS allowed_origins (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  origin TEXT NOT NULL,
  is_verified BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT allowed_origins_project_id_origin_key
    UNIQUE (project_id, origin)
);

CREATE INDEX IF NOT EXISTS idx_allowed_origins_project_id
  ON allowed_origins (project_id);
