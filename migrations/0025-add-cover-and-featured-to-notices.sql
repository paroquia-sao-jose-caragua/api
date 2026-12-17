-- Migration: 0025-add-cover-and-featured-to-notices.sql
-- Description: Add cover image, cover position and featured flag to notices

ALTER TABLE notices ADD COLUMN cover_image_id VARCHAR(26) REFERENCES attachments(id) ON DELETE SET NULL;

ALTER TABLE notices ADD COLUMN cover_position VARCHAR(10) NOT NULL DEFAULT 'center' CHECK (cover_position IN ('top', 'center', 'bottom'));

ALTER TABLE notices ADD COLUMN featured BOOLEAN NOT NULL DEFAULT 0;

CREATE UNIQUE INDEX IF NOT EXISTS idx_notices_featured ON notices(featured) WHERE featured = 1;

INSERT INTO migrations (id, name, description, author)
VALUES (25, '0025-add-cover-and-featured-to-notices', 'Add cover image, cover position and featured flag to notices', 'Giselle Hoekveld Silva')
ON CONFLICT(id) DO NOTHING;
