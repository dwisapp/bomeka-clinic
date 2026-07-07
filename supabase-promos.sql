-- ====================================================
-- Bomeka Promo Banners Migration
-- Run in Supabase SQL Editor
-- ====================================================

CREATE TABLE IF NOT EXISTS promo_banners (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  image_url TEXT NOT NULL,
  link_url TEXT,
  active BOOLEAN DEFAULT true NOT NULL,
  sort_order INTEGER DEFAULT 0 NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

ALTER TABLE promo_banners ENABLE ROW LEVEL SECURITY;

-- Public read
CREATE POLICY "Public can read active promos" ON promo_banners
  FOR SELECT USING (active = true);

-- Admin+ manage
CREATE POLICY "Admin+ can manage promos" ON promo_banners
  FOR ALL USING (has_role_level('admin'));

CREATE INDEX idx_promo_active_sort ON promo_banners(active, sort_order);
