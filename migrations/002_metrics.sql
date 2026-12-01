-- Marketing metrics recorded manually or imported via CSV. MarketIQ does not scrape platforms.
CREATE TABLE metrics (
  id TEXT PRIMARY KEY,
  org_id TEXT NOT NULL REFERENCES orgs(id) ON DELETE CASCADE,
  brand_id TEXT,
  day TEXT NOT NULL,                 -- YYYY-MM-DD
  channel TEXT NOT NULL DEFAULT 'all',
  reach INTEGER NOT NULL DEFAULT 0,
  engagement INTEGER NOT NULL DEFAULT 0,
  clicks INTEGER NOT NULL DEFAULT 0,
  conversions INTEGER NOT NULL DEFAULT 0,
  spend_cents INTEGER NOT NULL DEFAULT 0,
  revenue_cents INTEGER NOT NULL DEFAULT 0,
  source TEXT NOT NULL DEFAULT 'manual',  -- manual | csv | demo
  is_demo INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);
CREATE INDEX idx_metrics_org_day ON metrics(org_id, day);
