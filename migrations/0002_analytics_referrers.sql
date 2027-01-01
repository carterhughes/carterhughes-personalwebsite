CREATE TABLE IF NOT EXISTS pageview_referrer_daily (
  day TEXT NOT NULL,
  referrer TEXT NOT NULL,
  views INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (day, referrer)
);

CREATE INDEX IF NOT EXISTS idx_pageview_referrer_daily_day
  ON pageview_referrer_daily(day);
