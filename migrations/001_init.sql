CREATE TABLE IF NOT EXISTS maps (
  id text PRIMARY KEY,
  owner_hash text NOT NULL,
  title varchar(120) NOT NULL,
  description varchar(2000) NOT NULL DEFAULT '',
  category varchar(20) NOT NULL CHECK (category IN ('Science','Technology','Culture','History','Nature','Ideas')),
  is_public boolean NOT NULL DEFAULT false,
  author varchar(80) NOT NULL DEFAULT 'Curious explorer',
  remix_of text REFERENCES maps(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS nodes (
  id text PRIMARY KEY,
  map_id text NOT NULL REFERENCES maps(id) ON DELETE CASCADE,
  parent_id text REFERENCES nodes(id) ON DELETE CASCADE,
  title varchar(120) NOT NULL,
  description varchar(3000) NOT NULL DEFAULT '',
  source_url varchar(2048),
  x double precision NOT NULL DEFAULT 0,
  y double precision NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS maps_owner_updated_idx ON maps (owner_hash, updated_at DESC);
CREATE INDEX IF NOT EXISTS maps_public_updated_idx ON maps (updated_at DESC) WHERE is_public = true;
CREATE INDEX IF NOT EXISTS nodes_map_idx ON nodes (map_id);
CREATE INDEX IF NOT EXISTS nodes_parent_idx ON nodes (parent_id);
CREATE UNIQUE INDEX IF NOT EXISTS nodes_one_root_idx ON nodes (map_id) WHERE parent_id IS NULL;
CREATE TABLE IF NOT EXISTS schema_migrations (version text PRIMARY KEY, applied_at timestamptz NOT NULL DEFAULT now());
