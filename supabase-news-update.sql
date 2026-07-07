-- =============================================================================
-- NEWS UPDATE — Add content and slug columns for detail pages
-- Run this in Supabase SQL Editor AFTER the initial supabase-news.sql
-- =============================================================================

-- Add slug column (unique, for SEO-friendly URLs)
ALTER TABLE news ADD COLUMN IF NOT EXISTS slug TEXT;
ALTER TABLE news ADD COLUMN IF NOT EXISTS content TEXT;

-- Backfill slugs from title for existing rows (simple slugify)
UPDATE news SET slug = lower(regexp_replace(regexp_replace(title, '[^a-zA-Z0-9\s-]', '', 'g'), '\s+', '-', 'g')) WHERE slug IS NULL;

-- Add unique constraint on slug (after backfill)
ALTER TABLE news ADD CONSTRAINT news_slug_unique UNIQUE (slug);
