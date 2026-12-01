-- MarketIQ AI schema v1 (portable SQL: TEXT ids, INTEGER cents, ISO-8601 TEXT timestamps).
-- Written to be translatable to PostgreSQL (see documentation/MarketIQ-Installation-Guide.md).

CREATE TABLE users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  password_hash TEXT,
  google_id TEXT UNIQUE,
  platform_role TEXT,                -- 'super_admin' or NULL
  email_verified_at TEXT,
  is_demo INTEGER NOT NULL DEFAULT 0,
  disabled INTEGER NOT NULL DEFAULT 0,
  theme TEXT NOT NULL DEFAULT 'dark',
  last_login_at TEXT,
  created_at TEXT NOT NULL
);

CREATE TABLE sessions (
  id TEXT PRIMARY KEY,               -- sha256 of the cookie token
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  active_org_id TEXT,
  ip TEXT, user_agent TEXT,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE INDEX idx_sessions_user ON sessions(user_id);

CREATE TABLE email_tokens (
  id TEXT PRIMARY KEY,               -- sha256 of token
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  purpose TEXT NOT NULL,             -- verify | reset
  expires_at TEXT NOT NULL,
  used_at TEXT,
  created_at TEXT NOT NULL
);

CREATE TABLE mail_log (
  id TEXT PRIMARY KEY,
  to_email TEXT NOT NULL,
  subject TEXT NOT NULL,
  body TEXT NOT NULL,
  mode TEXT NOT NULL DEFAULT 'log',  -- log = never delivered
  created_at TEXT NOT NULL
);

CREATE TABLE orgs (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  kind TEXT NOT NULL,                -- agency | workspace
  is_demo INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);

CREATE TABLE memberships (
  id TEXT PRIMARY KEY,
  org_id TEXT NOT NULL REFERENCES orgs(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role TEXT NOT NULL,                -- agency_manager|agency_employee|client|business_owner|brand_manager|creator|subscriber
  client_id TEXT,                    -- for role=client: the clients row they may see
  created_at TEXT NOT NULL,
  UNIQUE(org_id, user_id)
);

CREATE TABLE invitations (
  id TEXT PRIMARY KEY,
  org_id TEXT NOT NULL REFERENCES orgs(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  role TEXT NOT NULL,
  client_id TEXT,
  token_hash TEXT NOT NULL,
  invited_by TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending', -- pending|accepted|revoked
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE brands (
  id TEXT PRIMARY KEY,
  org_id TEXT NOT NULL REFERENCES orgs(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  industry TEXT NOT NULL DEFAULT 'general',
  website TEXT,
  description TEXT,
  audience TEXT,
  voice TEXT,
  colors TEXT,                       -- JSON array of hex
  identity TEXT,                     -- JSON brand identity output
  is_demo INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);
CREATE INDEX idx_brands_org ON brands(org_id);

CREATE TABLE products (
  id TEXT PRIMARY KEY,
  org_id TEXT NOT NULL REFERENCES orgs(id) ON DELETE CASCADE,
  brand_id TEXT,
  name TEXT NOT NULL,
  description TEXT,
  price_cents INTEGER,
  category TEXT,
  is_demo INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);
CREATE INDEX idx_products_org ON products(org_id);

CREATE TABLE influencers (
  id TEXT PRIMARY KEY,
  org_id TEXT NOT NULL REFERENCES orgs(id) ON DELETE CASCADE,
  handle TEXT NOT NULL,
  platform TEXT NOT NULL,
  niche TEXT,
  followers INTEGER,
  engagement_pct REAL,
  status TEXT NOT NULL DEFAULT 'prospect', -- prospect|contacted(drafted only)|negotiating|signed|declined
  notes TEXT,
  is_demo INTEGER NOT NULL DEFAULT 0,   -- demo = fictional handle, figures are NOT real
  created_at TEXT NOT NULL
);

CREATE TABLE campaigns (
  id TEXT PRIMARY KEY,
  org_id TEXT NOT NULL REFERENCES orgs(id) ON DELETE CASCADE,
  brand_id TEXT,
  name TEXT NOT NULL,
  goal TEXT,
  budget_cents INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'draft', -- draft|pending_approval|approved|active|completed
  start_date TEXT, end_date TEXT,
  plan TEXT,                         -- JSON
  is_demo INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);
CREATE INDEX idx_campaigns_org ON campaigns(org_id);

CREATE TABLE posts (
  id TEXT PRIMARY KEY,
  org_id TEXT NOT NULL REFERENCES orgs(id) ON DELETE CASCADE,
  brand_id TEXT,
  campaign_id TEXT,
  title TEXT NOT NULL,
  caption TEXT,
  hashtags TEXT,
  platform TEXT NOT NULL DEFAULT 'instagram',
  scheduled_at TEXT NOT NULL,        -- ISO date-time
  status TEXT NOT NULL DEFAULT 'draft', -- draft|pending_approval|approved|rejected|scheduled|published
  asset_id TEXT,
  created_by TEXT,
  ai_generated INTEGER NOT NULL DEFAULT 0,
  published_via TEXT,                -- null unless an official API publisher actually published
  is_demo INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);
CREATE INDEX idx_posts_org_date ON posts(org_id, scheduled_at);

CREATE TABLE assets (
  id TEXT PRIMARY KEY,
  org_id TEXT NOT NULL REFERENCES orgs(id) ON DELETE CASCADE,
  brand_id TEXT,
  kind TEXT NOT NULL,                -- image|video|document|logo|generated_image
  name TEXT NOT NULL,
  mime TEXT NOT NULL,
  size INTEGER NOT NULL,
  storage_key TEXT,                  -- file under data/uploads (uploaded files)
  inline_svg TEXT,                   -- simulated generated art
  simulated INTEGER NOT NULL DEFAULT 0,
  created_by TEXT,
  created_at TEXT NOT NULL
);
CREATE INDEX idx_assets_org ON assets(org_id);

CREATE TABLE generations (
  id TEXT PRIMARY KEY,
  org_id TEXT NOT NULL REFERENCES orgs(id) ON DELETE CASCADE,
  brand_id TEXT,
  user_id TEXT,
  module TEXT NOT NULL,              -- director|business|brand|product|photo|video|influencer|social|ads|competitor|seo|command
  kind TEXT NOT NULL,
  agent TEXT,
  prompt TEXT,
  output TEXT NOT NULL,              -- JSON
  provider TEXT NOT NULL,
  simulated INTEGER NOT NULL DEFAULT 1,
  credits INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);
CREATE INDEX idx_gen_org ON generations(org_id, created_at);

CREATE TABLE agent_tasks (
  id TEXT PRIMARY KEY,
  org_id TEXT NOT NULL REFERENCES orgs(id) ON DELETE CASCADE,
  brand_id TEXT,
  agent TEXT NOT NULL,
  instruction TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'completed', -- queued|running|completed|failed|needs_approval
  output TEXT,                       -- JSON structured output
  command_id TEXT,
  user_id TEXT,
  created_at TEXT NOT NULL
);
CREATE INDEX idx_agent_tasks_org ON agent_tasks(org_id, created_at);

CREATE TABLE tasks (
  id TEXT PRIMARY KEY,
  org_id TEXT NOT NULL REFERENCES orgs(id) ON DELETE CASCADE,
  brand_id TEXT,
  client_id TEXT,
  title TEXT NOT NULL,
  detail TEXT,
  status TEXT NOT NULL DEFAULT 'todo',  -- todo|doing|done
  due_date TEXT,
  assignee_id TEXT,
  source TEXT NOT NULL DEFAULT 'manual', -- manual|ai
  created_at TEXT NOT NULL
);

CREATE TABLE approvals (
  id TEXT PRIMARY KEY,
  org_id TEXT NOT NULL REFERENCES orgs(id) ON DELETE CASCADE,
  client_id TEXT,
  action TEXT NOT NULL,              -- publish|send_communication|spend_money|contract
  ref_type TEXT NOT NULL,            -- post|campaign|doc|ad
  ref_id TEXT NOT NULL,
  summary TEXT NOT NULL,
  amount_cents INTEGER,
  status TEXT NOT NULL DEFAULT 'pending', -- pending|approved|rejected
  requested_by TEXT,
  decided_by TEXT,
  decision_note TEXT,
  decided_at TEXT,
  created_at TEXT NOT NULL
);
CREATE INDEX idx_approvals_org ON approvals(org_id, status);

CREATE TABLE competitors (
  id TEXT PRIMARY KEY,
  org_id TEXT NOT NULL REFERENCES orgs(id) ON DELETE CASCADE,
  brand_id TEXT,
  name TEXT NOT NULL,
  website TEXT,
  verified TEXT,                     -- JSON: facts the USER entered/verified, with source
  ai_analysis TEXT,                  -- JSON: AI-generated (unverified) recommendations
  is_demo INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);

CREATE TABLE leads (
  id TEXT PRIMARY KEY,
  org_id TEXT NOT NULL,              -- the agency org that owns the lead
  kind TEXT NOT NULL,                -- contact|quote|consultation
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  company TEXT,
  services TEXT,                     -- JSON array of selected services
  budget TEXT,
  message TEXT,
  consult_at TEXT,
  timezone TEXT,
  status TEXT NOT NULL DEFAULT 'new', -- new|contacted|qualified|proposal|won|lost
  assignee_id TEXT,
  notes TEXT,
  source TEXT,
  ip TEXT,
  is_demo INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);
CREATE INDEX idx_leads_org ON leads(org_id, created_at);

CREATE TABLE clients (
  id TEXT PRIMARY KEY,
  org_id TEXT NOT NULL REFERENCES orgs(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  contact_name TEXT,
  contact_email TEXT,
  industry TEXT,
  status TEXT NOT NULL DEFAULT 'active',  -- prospect|active|paused|churned
  monthly_value_cents INTEGER NOT NULL DEFAULT 0,
  notes TEXT,
  is_demo INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);

CREATE TABLE projects (
  id TEXT PRIMARY KEY,
  org_id TEXT NOT NULL REFERENCES orgs(id) ON DELETE CASCADE,
  client_id TEXT NOT NULL,
  name TEXT NOT NULL,
  service TEXT,
  status TEXT NOT NULL DEFAULT 'planned',  -- planned|in_progress|review|done
  due_date TEXT,
  created_at TEXT NOT NULL
);

-- proposals, quotes, contracts, invoices (agency -> client documents)
CREATE TABLE client_docs (
  id TEXT PRIMARY KEY,
  org_id TEXT NOT NULL REFERENCES orgs(id) ON DELETE CASCADE,
  client_id TEXT NOT NULL,
  kind TEXT NOT NULL,                -- proposal|quote|contract|invoice|report
  number TEXT NOT NULL,
  title TEXT NOT NULL,
  amount_cents INTEGER NOT NULL DEFAULT 0,
  currency TEXT NOT NULL DEFAULT 'CAD',
  status TEXT NOT NULL DEFAULT 'draft', -- draft|sent|accepted|rejected|paid|void
  body TEXT,                         -- JSON
  created_by TEXT,
  created_at TEXT NOT NULL
);

CREATE TABLE subscriptions (
  id TEXT PRIMARY KEY,
  org_id TEXT NOT NULL UNIQUE REFERENCES orgs(id) ON DELETE CASCADE,
  plan TEXT NOT NULL,                -- starter|professional|business|agency
  billing_interval TEXT NOT NULL DEFAULT 'month', -- month|year
  status TEXT NOT NULL DEFAULT 'active', -- active|canceled|past_due|trialing
  cancel_at_period_end INTEGER NOT NULL DEFAULT 0,
  pending_plan TEXT,                 -- scheduled downgrade
  mode TEXT NOT NULL DEFAULT 'simulated', -- simulated | stripe_test
  stripe_customer_id TEXT,
  stripe_subscription_id TEXT,
  coupon_code TEXT,
  credits_balance INTEGER NOT NULL DEFAULT 0,
  credits_period_start TEXT,
  current_period_end TEXT,
  created_at TEXT NOT NULL
);

CREATE TABLE credit_ledger (
  id TEXT PRIMARY KEY,
  org_id TEXT NOT NULL,
  delta INTEGER NOT NULL,
  reason TEXT NOT NULL,
  ref TEXT,
  balance_after INTEGER NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE billing_invoices (
  id TEXT PRIMARY KEY,
  org_id TEXT NOT NULL,
  number TEXT NOT NULL,
  description TEXT NOT NULL,
  amount_cents INTEGER NOT NULL,
  discount_cents INTEGER NOT NULL DEFAULT 0,
  currency TEXT NOT NULL DEFAULT 'CAD',
  status TEXT NOT NULL DEFAULT 'paid',
  mode TEXT NOT NULL DEFAULT 'simulated',
  created_at TEXT NOT NULL
);

CREATE TABLE coupons (
  code TEXT PRIMARY KEY,
  percent_off INTEGER NOT NULL,
  active INTEGER NOT NULL DEFAULT 1,
  max_redemptions INTEGER,
  redeemed INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);

CREATE TABLE stripe_events (
  id TEXT PRIMARY KEY,
  type TEXT NOT NULL,
  payload TEXT NOT NULL,
  processed_at TEXT NOT NULL
);

CREATE TABLE ai_usage (
  id TEXT PRIMARY KEY,
  org_id TEXT NOT NULL,
  user_id TEXT,
  provider TEXT NOT NULL,
  model TEXT,
  kind TEXT NOT NULL,
  credits INTEGER NOT NULL DEFAULT 0,
  cost_cents INTEGER NOT NULL DEFAULT 0,   -- estimated provider cost (0 for simulated)
  simulated INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL
);
CREATE INDEX idx_ai_usage_org ON ai_usage(org_id, created_at);

CREATE TABLE expenses (
  id TEXT PRIMARY KEY,
  category TEXT NOT NULL,
  description TEXT NOT NULL,
  amount_cents INTEGER NOT NULL,
  incurred_on TEXT NOT NULL,
  is_demo INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);

CREATE TABLE tickets (
  id TEXT PRIMARY KEY,
  org_id TEXT,
  user_id TEXT,
  subject TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'open',    -- open|pending|closed
  priority TEXT NOT NULL DEFAULT 'normal',
  created_at TEXT NOT NULL
);
CREATE TABLE ticket_messages (
  id TEXT PRIMARY KEY,
  ticket_id TEXT NOT NULL REFERENCES tickets(id) ON DELETE CASCADE,
  user_id TEXT,
  is_staff INTEGER NOT NULL DEFAULT 0,
  body TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE notifications (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  org_id TEXT,
  title TEXT NOT NULL,
  body TEXT,
  link TEXT,
  read_at TEXT,
  created_at TEXT NOT NULL
);
CREATE INDEX idx_notif_user ON notifications(user_id, created_at);

CREATE TABLE announcements (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  active INTEGER NOT NULL DEFAULT 1,
  created_by TEXT,
  created_at TEXT NOT NULL
);

CREATE TABLE settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE audit_logs (
  id TEXT PRIMARY KEY,
  org_id TEXT,
  user_id TEXT,
  action TEXT NOT NULL,
  target TEXT,
  detail TEXT,
  ip TEXT,
  created_at TEXT NOT NULL
);
CREATE INDEX idx_audit_created ON audit_logs(created_at);

CREATE TABLE security_logs (
  id TEXT PRIMARY KEY,
  level TEXT NOT NULL DEFAULT 'info',     -- info|warn|alert
  event TEXT NOT NULL,                    -- login_failed|login_ok|csrf_block|rate_limited|authz_denied|...
  user_id TEXT,
  ip TEXT,
  detail TEXT,
  created_at TEXT NOT NULL
);
CREATE INDEX idx_seclog_created ON security_logs(created_at);
