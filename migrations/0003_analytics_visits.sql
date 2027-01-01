CREATE TABLE IF NOT EXISTS visit_daily (
  day TEXT NOT NULL PRIMARY KEY,
  visits INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_visit_daily_day ON visit_daily(day);

CREATE TABLE IF NOT EXISTS visit_path_daily (
  day TEXT NOT NULL,
  path TEXT NOT NULL,
  visits INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (day, path)
);

CREATE INDEX IF NOT EXISTS idx_visit_path_daily_day ON visit_path_daily(day);
