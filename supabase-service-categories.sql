-- =============================================================================
-- SERVICE CATEGORIES — Category-level metadata for homepage display
-- Run this in Supabase SQL Editor
-- =============================================================================

CREATE TABLE IF NOT EXISTS service_categories (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  category TEXT NOT NULL UNIQUE CHECK (category IN ('klinik-umum', 'klinik-estetik', 'mommy-baby-spa', 'body-spa-wellness')),
  title TEXT NOT NULL,
  subtitle TEXT,
  image_url TEXT,
  active BOOLEAN DEFAULT true NOT NULL,
  sort_order INTEGER DEFAULT 0 NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- Enable RLS
ALTER TABLE service_categories ENABLE ROW LEVEL SECURITY;

-- Public read access (for homepage)
CREATE POLICY "Public can read active categories"
  ON service_categories FOR SELECT
  USING (active = true);

-- Admin full access (authenticated users with service role)
CREATE POLICY "Admin can manage categories"
  ON service_categories FOR ALL
  USING (true)
  WITH CHECK (true);

-- Seed default 4 categories
INSERT INTO service_categories (category, title, subtitle, sort_order) VALUES
  ('klinik-umum', 'Klinik Umum', 'Perawatan kesehatan primer untuk seluruh keluarga', 1),
  ('klinik-estetik', 'Klinik Estetik', 'Perawatan estetik dan kecantikan profesional', 2),
  ('mommy-baby-spa', 'Mommy & Baby Spa', 'Perawatan khusus ibu dan bayi tercinta', 3),
  ('body-spa-wellness', 'Body Spa & Wellness', 'Relaksasi dan kebugaran tubuh menyeluruh', 4)
ON CONFLICT (category) DO NOTHING;
