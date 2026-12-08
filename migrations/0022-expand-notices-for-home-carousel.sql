-- Migration: 0022-expand-notices-for-home-carousel.sql
-- Description: Replace variant with open category, add optional event fields, and index active display window

CREATE TABLE IF NOT EXISTS notices_dg_tmp (
  id VARCHAR(26) PRIMARY KEY NOT NULL,
  title VARCHAR(255) NOT NULL,
  summary VARCHAR(500),
  description TEXT NOT NULL,
  category VARCHAR(100) NOT NULL DEFAULT 'Comunicado',
  image_id VARCHAR(26),
  action_text VARCHAR(100),
  action_url VARCHAR(500),
  event_date VARCHAR(100),
  event_time VARCHAR(50),
  event_location VARCHAR(255),
  pinned BOOLEAN NOT NULL DEFAULT 0,
  active BOOLEAN NOT NULL DEFAULT 1,
  starts_at DATETIME,
  ends_at DATETIME,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME,

  FOREIGN KEY (image_id) REFERENCES attachments(id) ON DELETE SET NULL
);

INSERT INTO notices_dg_tmp (
  id, title, summary, description, category, image_id, action_text, action_url,
  pinned, active, starts_at, ends_at, created_at, updated_at
)
SELECT
  id,
  title,
  summary,
  description,
  CASE variant
    WHEN 'alert' THEN 'Urgente'
    WHEN 'solemnity' THEN 'Solenidade'
    ELSE 'Comunicado'
  END,
  image_id,
  action_text,
  action_url,
  pinned,
  active,
  starts_at,
  ends_at,
  created_at,
  updated_at
FROM notices;

DROP TABLE notices;

ALTER TABLE notices_dg_tmp RENAME TO notices;

CREATE INDEX IF NOT EXISTS idx_notices_active_pinned ON notices(active, pinned DESC, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_notices_active_window ON notices(active, starts_at DESC, ends_at);

INSERT INTO migrations (id, name, description, author)
VALUES (22, '0022-expand-notices-for-home-carousel', 'Replace variant with open category, add optional event fields, and index active display window', 'Giselle Hoekveld Silva')
ON CONFLICT(id) DO NOTHING;
