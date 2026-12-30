CREATE TABLE IF NOT EXISTS backend_instances (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  registered_api_id UUID NOT NULL REFERENCES registered_apis(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  base_url TEXT NOT NULL,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_backend_instances_registered_api_id
  ON backend_instances (registered_api_id);
