CREATE TABLE IF NOT EXISTS registered_apis (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  route_prefix TEXT NOT NULL,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT registered_apis_project_id_route_prefix_key
    UNIQUE (project_id, route_prefix)
);

CREATE INDEX IF NOT EXISTS idx_registered_apis_project_id
  ON registered_apis (project_id);
