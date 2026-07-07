-- =============================================================================
-- EVENTS — Events page with details
-- =============================================================================

CREATE TABLE IF NOT EXISTS events (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  excerpt TEXT,
  content TEXT,
  image_url TEXT,
  event_date DATE,
  event_time TIME,
  location TEXT,
  active BOOLEAN DEFAULT true NOT NULL,
  published_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- Enable RLS
ALTER TABLE events ENABLE ROW LEVEL SECURITY;

-- Public read access (for events page)
CREATE POLICY "Public can read active events"
  ON events FOR SELECT
  USING (active = true);

-- Admin full access
CREATE POLICY "Admin can manage events"
  ON events FOR ALL
  USING (true)
  WITH CHECK (true);
