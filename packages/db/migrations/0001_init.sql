CREATE TABLE IF NOT EXISTS cache_entries (
  key TEXT PRIMARY KEY NOT NULL,
  json TEXT NOT NULL,
  fetched_at INTEGER NOT NULL,
  etag TEXT,
  session_scope TEXT NOT NULL DEFAULT 'global'
);

CREATE INDEX IF NOT EXISTS idx_cache_fetched ON cache_entries(fetched_at);

CREATE TABLE IF NOT EXISTS sessions (
  id TEXT PRIMARY KEY NOT NULL,
  user_id TEXT NOT NULL,
  display_name TEXT NOT NULL,
  hops_cookie_blob TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_sessions_expires ON sessions(expires_at);

CREATE TABLE IF NOT EXISTS sync_meta (
  session_id TEXT NOT NULL,
  resource TEXT NOT NULL,
  updated_at INTEGER NOT NULL,
  payload_hash TEXT,
  PRIMARY KEY (session_id, resource)
);