CREATE TABLE IF NOT EXISTS pageview_daily (
  day TEXT NOT NULL,
  path TEXT NOT NULL,
  views INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (day, path)
);

CREATE INDEX IF NOT EXISTS idx_pageview_daily_day ON pageview_daily(day);

CREATE TABLE IF NOT EXISTS outbound_clicks (
  id TEXT PRIMARY KEY,
  url_hash TEXT NOT NULL,
  target_url TEXT NOT NULL,
  referrer TEXT,
  clicked_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_outbound_clicks_clicked_at ON outbound_clicks(clicked_at);
CREATE INDEX IF NOT EXISTS idx_outbound_clicks_url_hash ON outbound_clicks(url_hash);

CREATE TABLE IF NOT EXISTS outbound_click_daily (
  day TEXT NOT NULL,
  target_url TEXT NOT NULL,
  clicks INTEGER NOT NULL DEFAULT 0,
  source TEXT NOT NULL DEFAULT 'd1',
  PRIMARY KEY (day, target_url, source)
);

CREATE INDEX IF NOT EXISTS idx_outbound_click_daily_day ON outbound_click_daily(day);
CREATE INDEX IF NOT EXISTS idx_outbound_click_daily_target ON outbound_click_daily(target_url);
