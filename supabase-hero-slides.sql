-- ====================================================
-- Bomeka Hero Slides Migration
-- Run in Supabase SQL Editor
-- ====================================================

CREATE TABLE IF NOT EXISTS hero_slides (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  image_url TEXT NOT NULL,
  active BOOLEAN DEFAULT true NOT NULL,
  sort_order INTEGER DEFAULT 0 NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

ALTER TABLE hero_slides ENABLE ROW LEVEL SECURITY;

-- Public read
CREATE POLICY "Public can read active hero slides" ON hero_slides
  FOR SELECT USING (active = true);

-- Admin+ manage
CREATE POLICY "Admin+ can manage hero slides" ON hero_slides
  FOR ALL USING (has_role_level('admin'));

CREATE INDEX idx_hero_slides_active_sort ON hero_slides(active, sort_order);

INSERT INTO hero_slides (title, description, image_url, active, sort_order)
VALUES (
  'Kesehatan Anda, di Tangan Para Ahli Terbaik.',
  'Klinik umum, estetik, mommy & baby spa, hingga body spa dan wellness — semuanya hadir dengan standar premium untuk Anda dan keluarga.',
  'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=2400&q=85',
  true,
  0
)
ON CONFLICT DO NOTHING;
