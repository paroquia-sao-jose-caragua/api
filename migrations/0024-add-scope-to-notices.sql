-- Migration: 0024-add-scope-to-notices.sql
-- Description: Add scope (parish | diocesan) to notices

ALTER TABLE notices ADD COLUMN scope VARCHAR(20) NOT NULL DEFAULT 'parish' CHECK (scope IN ('parish', 'diocesan'));

INSERT INTO migrations (id, name, description, author)
VALUES (24, '0024-add-scope-to-notices', 'Add scope (parish | diocesan) to notices', 'Giselle Hoekveld Silva')
ON CONFLICT(id) DO NOTHING;
