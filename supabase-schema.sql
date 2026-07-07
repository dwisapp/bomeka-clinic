-- ====================================================
-- Bomeka Database Schema for Supabase
-- Run this in your Supabase SQL Editor
-- ====================================================

-- Customers table
CREATE TABLE IF NOT EXISTS customers (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT,
  dob DATE,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- Services table
CREATE TABLE IF NOT EXISTS services (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  category TEXT NOT NULL CHECK (category IN ('klinik-umum', 'klinik-estetik', 'mommy-baby-spa', 'body-spa-wellness')),
  name TEXT NOT NULL,
  duration_min INTEGER NOT NULL,
  price INTEGER NOT NULL,
  description TEXT,
  image_url TEXT,
  active BOOLEAN DEFAULT true NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- Staff table
CREATE TABLE IF NOT EXISTS staff (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  role TEXT NOT NULL,
  active BOOLEAN DEFAULT true NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- Appointments table
CREATE TABLE IF NOT EXISTS appointments (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  customer_id UUID REFERENCES customers(id) ON DELETE SET NULL,
  service_id UUID REFERENCES services(id) ON DELETE SET NULL,
  staff_id UUID REFERENCES staff(id) ON DELETE SET NULL,
  date DATE NOT NULL,
  time_start TIME NOT NULL,
  time_end TIME NOT NULL,
  status TEXT DEFAULT 'pending' NOT NULL CHECK (status IN ('pending', 'confirmed', 'in-progress', 'completed', 'cancelled', 'no-show')),
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_appointments_date ON appointments(date);
CREATE INDEX IF NOT EXISTS idx_appointments_status ON appointments(status);
CREATE INDEX IF NOT EXISTS idx_appointments_customer ON appointments(customer_id);
CREATE INDEX IF NOT EXISTS idx_appointments_service ON appointments(service_id);
CREATE INDEX IF NOT EXISTS idx_services_category ON services(category);
CREATE INDEX IF NOT EXISTS idx_customers_phone ON customers(phone);

-- Row Level Security (RLS)
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE services ENABLE ROW LEVEL SECURITY;
ALTER TABLE staff ENABLE ROW LEVEL SECURITY;
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;

-- Public read access for services (needed for booking form)
CREATE POLICY "Public can read services" ON services
  FOR SELECT USING (true);

-- Auth users can read/insert customers
CREATE POLICY "Auth users can read customers" ON customers
  FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Auth users can insert customers" ON customers
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

-- Auth users can read staff
CREATE POLICY "Auth users can read staff" ON staff
  FOR SELECT USING (auth.role() = 'authenticated');

-- Auth users full access to appointments
CREATE POLICY "Auth users can read appointments" ON appointments
  FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Auth users can insert appointments" ON appointments
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Auth users can update appointments" ON appointments
  FOR UPDATE USING (auth.role() = 'authenticated');

-- Anonymous appointment insert (for public booking form)
CREATE POLICY "Public can insert appointments" ON appointments
  FOR INSERT WITH CHECK (true);
CREATE POLICY "Public can insert customers" ON customers
  FOR INSERT WITH CHECK (true);

-- Seed data: services
INSERT INTO services (category, name, duration_min, price, description) VALUES
  ('klinik-umum', 'Konsultasi Dokter Umum', 30, 150000, 'Pemeriksaan dan konsultasi kesehatan menyeluruh'),
  ('klinik-umum', 'Medical Check-Up Dasar', 45, 250000, 'Pemeriksaan tekanan darah, gula darah, kolesterol'),
  ('klinik-umum', 'Vaksinasi', 20, 200000, 'Vaksinasi lengkap untuk dewasa dan anak'),
  ('klinik-estetik', 'Facial Treatment', 60, 350000, 'Deep cleansing, exfoliation, dan nutrisi kulit wajah'),
  ('klinik-estetik', 'Chemical Peeling', 45, 500000, 'Pengelupasan sel kulit mati untuk regenerasi'),
  ('klinik-estetik', 'Laser Treatment', 60, 850000, 'Perawatan pigmentasi, bekas jerawat, dan pori-pori'),
  ('mommy-baby-spa', 'Prenatal Massage', 60, 350000, 'Pijat aman dan nyaman untuk ibu hamil'),
  ('mommy-baby-spa', 'Baby Spa & Swim', 30, 200000, 'Hydrotherapy dan pijat lembut untuk bayi 0-12 bulan'),
  ('body-spa-wellness', 'Traditional Massage', 60, 250000, 'Pijat tradisional Indonesia untuk relaksasi total'),
  ('body-spa-wellness', 'Aromatherapy Massage', 60, 350000, 'Pijat dengan essential oil pilihan untuk ketenangan'),
  ('body-spa-wellness', 'Wellness Retreat Package', 180, 1200000, 'Paket lengkap 3 jam: pijat, scrub, facial, sauna');

-- Seed data: staff
INSERT INTO staff (name, role) VALUES
  ('dr. Anita Pramesti', 'Dokter Umum'),
  ('dr. Bianca Aurelia, M.Kes', 'Dokter Estetik'),
  ('Mila Kusuma, S.Ft', 'Fisioterapis Senior'),
  ('Rina Anggraini', 'Senior Spa Therapist');
