CREATE TABLE IF NOT EXISTS leads (
  id TEXT PRIMARY KEY,
  kind TEXT NOT NULL CHECK (kind IN ('contact','review')),
  created_at TEXT NOT NULL,
  ip_hash TEXT,
  area TEXT,
  service TEXT,
  rating INTEGER,
  name_enc TEXT NOT NULL,
  message_enc TEXT NOT NULL,
  meta_enc TEXT
);
CREATE INDEX IF NOT EXISTS idx_leads_created ON leads(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_leads_kind ON leads(kind);
