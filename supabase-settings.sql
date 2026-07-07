-- ====================================================
-- Bomeka Site Settings Migration
-- Run in Supabase SQL Editor
-- ====================================================

CREATE TABLE IF NOT EXISTS site_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- Enable RLS
ALTER TABLE site_settings ENABLE ROW LEVEL SECURITY;

-- Public read access (for QRIS display on booking page)
CREATE POLICY "Public can read site settings" ON site_settings
  FOR SELECT USING (true);

-- Admin+ can manage settings
CREATE POLICY "Admin+ can insert site settings" ON site_settings
  FOR INSERT WITH CHECK (has_role_level('admin'));
CREATE POLICY "Admin+ can update site settings" ON site_settings
  FOR UPDATE USING (has_role_level('admin'));

-- Seed default settings
INSERT INTO site_settings (key, value) VALUES
  ('clinic_name', 'Bomeka Clinic'),
  ('clinic_address', 'Jl. Kesehatan No. 123, Jakarta'),
  ('clinic_phone', '0812-3456-7890'),
  ('clinic_logo', ''),
  ('qris_image', ''),
  ('bank_name', 'BCA'),
  ('bank_account', '1234567890'),
  ('bank_holder', 'PT Bomeka Sejahtera'),
  ('appointment_price', '50000')
ON CONFLICT (key) DO NOTHING;

-- Add payment status options to appointments
ALTER TABLE appointments DROP CONSTRAINT IF EXISTS appointments_status_check;
ALTER TABLE appointments ADD CONSTRAINT appointments_status_check
  CHECK (status IN ('pending_payment', 'awaiting_verification', 'confirmed', 'in-progress', 'completed', 'cancelled', 'no-show'));

-- Payment proof column
ALTER TABLE appointments ADD COLUMN IF NOT EXISTS payment_proof_url TEXT;
