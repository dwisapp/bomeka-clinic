-- =============================================================================
-- APPOINTMENTS UPDATE — Add booking_number and payment_proof_url
-- Run this in Supabase SQL Editor
-- =============================================================================

-- Add booking_number column (format: BOK-YYYYMMDD-XXX)
ALTER TABLE appointments ADD COLUMN IF NOT EXISTS booking_number TEXT;
ALTER TABLE appointments ADD COLUMN IF NOT EXISTS payment_proof_url TEXT;

-- Add unique constraint on booking_number
ALTER TABLE appointments ADD CONSTRAINT appointments_booking_number_unique UNIQUE (booking_number);

-- Create sequence-like counter using a helper table
CREATE TABLE IF NOT EXISTS booking_counter (
  date_key DATE PRIMARY KEY,
  last_seq INTEGER NOT NULL DEFAULT 0
);

-- Function: get next booking number
CREATE OR REPLACE FUNCTION next_booking_number(appt_date DATE)
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  seq INTEGER;
BEGIN
  INSERT INTO booking_counter (date_key, last_seq)
  VALUES (appt_date, 1)
  ON CONFLICT (date_key)
  DO UPDATE SET last_seq = booking_counter.last_seq + 1
  RETURNING booking_counter.last_seq INTO seq;

  RETURN 'BOK-' || to_char(appt_date, 'YYYYMMDD') || '-' || LPAD(seq::TEXT, 3, '0');
END;
$$;
