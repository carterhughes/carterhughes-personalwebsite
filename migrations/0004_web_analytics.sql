CREATE TABLE IF NOT EXISTS pageviews_daily (
  day TEXT NOT NULL,
  path TEXT NOT NULL,
  views INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (day, path)
);

CREATE INDEX IF NOT EXISTS idx_pageviews_daily_day ON pageviews_daily(day);

ALTER TABLE outbound_click_daily ADD COLUMN url_hash TEXT;
CREATE INDEX IF NOT EXISTS idx_outbound_click_daily_day ON outbound_click_daily(day);
CREATE UNIQUE INDEX IF NOT EXISTS uq_outbound_click_daily_day_hash
  ON outbound_click_daily(day, url_hash)
  WHERE url_hash IS NOT NULL;

CREATE TABLE IF NOT EXISTS referrer_daily (
  day TEXT NOT NULL,
  referrer_host TEXT NOT NULL,
  views INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (day, referrer_host)
);

CREATE INDEX IF NOT EXISTS idx_referrer_daily_day ON referrer_daily(day);

CREATE TABLE IF NOT EXISTS web_analytics_daily (
  day TEXT NOT NULL PRIMARY KEY,
  pageviews INTEGER NOT NULL DEFAULT 0,
  visits INTEGER NOT NULL DEFAULT 0,
  source TEXT NOT NULL DEFAULT 'cloudflare_web_analytics'
);

CREATE INDEX IF NOT EXISTS idx_web_analytics_daily_day ON web_analytics_daily(day);
