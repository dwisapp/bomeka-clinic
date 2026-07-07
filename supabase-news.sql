-- =============================================================================
-- NEWS & EVENTS — Articles for homepage News section
-- Run this in Supabase SQL Editor
-- =============================================================================

CREATE TABLE IF NOT EXISTS news (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  excerpt TEXT,
  image_url TEXT,
  link_url TEXT,
  active BOOLEAN DEFAULT true NOT NULL,
  published_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- Enable RLS
ALTER TABLE news ENABLE ROW LEVEL SECURITY;

-- Public read access (for homepage)
CREATE POLICY "Public can read active news"
  ON news FOR SELECT
  USING (active = true);

-- Admin full access
CREATE POLICY "Admin can manage news"
  ON news FOR ALL
  USING (true)
  WITH CHECK (true);
