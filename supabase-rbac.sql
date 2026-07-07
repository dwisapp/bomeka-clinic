-- ====================================================
-- Bomeka RBAC & User Management Migration
-- Run in Supabase SQL Editor
-- ====================================================

-- 1. USER ROLES TABLE
CREATE TABLE IF NOT EXISTS user_roles (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('superadmin', 'admin', 'staff', 'viewer')),
  display_name TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  UNIQUE(user_id)
);

-- Index for fast role lookup
CREATE INDEX IF NOT EXISTS idx_user_roles_user_id ON user_roles(user_id);

-- 2. HELPER FUNCTION: get current user's role
CREATE OR REPLACE FUNCTION get_user_role()
RETURNS TEXT
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT role FROM user_roles WHERE user_id = auth.uid() LIMIT 1;
$$;

-- 3. HELPER FUNCTION: check if user has minimum role level
-- Role hierarchy: superadmin(99) > admin(70) > staff(40) > viewer(10)
CREATE OR REPLACE FUNCTION has_role_level(min_role TEXT)
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT COALESCE(
    (SELECT CASE get_user_role()
      WHEN 'superadmin' THEN 99
      WHEN 'admin' THEN 70
      WHEN 'staff' THEN 40
      WHEN 'viewer' THEN 10
      ELSE 0
    END),
    0
  ) >= CASE min_role
    WHEN 'superadmin' THEN 99
    WHEN 'admin' THEN 70
    WHEN 'staff' THEN 40
    WHEN 'viewer' THEN 10
    ELSE 0
  END;
$$;

-- 4. RLS on user_roles table
ALTER TABLE user_roles ENABLE ROW LEVEL SECURITY;

-- Superadmin can do everything
CREATE POLICY "Superadmin full access to user_roles" ON user_roles
  FOR ALL USING (has_role_level('superadmin'));

-- Users can read their own role (needed for the app to know the role)
CREATE POLICY "Users can read own role" ON user_roles
  FOR SELECT USING (user_id = auth.uid());

-- 5. UPDATE existing policies to use role-based access

-- Appointments: staff+ can manage, public can insert
DROP POLICY IF EXISTS "Auth users can read appointments" ON appointments;
DROP POLICY IF EXISTS "Auth users can insert appointments" ON appointments;
DROP POLICY IF EXISTS "Auth users can update appointments" ON appointments;

CREATE POLICY "Staff+ can read appointments" ON appointments
  FOR SELECT USING (has_role_level('staff'));
CREATE POLICY "Staff+ can insert appointments" ON appointments
  FOR INSERT WITH CHECK (has_role_level('staff'));
CREATE POLICY "Staff+ can update appointments" ON appointments
  FOR UPDATE USING (has_role_level('staff'));

-- Customers: staff+ can read/insert
DROP POLICY IF EXISTS "Auth users can read customers" ON customers;
DROP POLICY IF EXISTS "Auth users can insert customers" ON customers;

CREATE POLICY "Staff+ can read customers" ON customers
  FOR SELECT USING (has_role_level('staff'));
CREATE POLICY "Staff+ can insert customers" ON customers
  FOR INSERT WITH CHECK (has_role_level('staff'));

-- Staff table: admin+ can manage
DROP POLICY IF EXISTS "Auth users can read staff" ON staff;

CREATE POLICY "Admin+ can read staff" ON staff
  FOR SELECT USING (has_role_level('admin'));
CREATE POLICY "Admin+ can insert staff" ON staff
  FOR INSERT WITH CHECK (has_role_level('admin'));
CREATE POLICY "Admin+ can update staff" ON staff
  FOR UPDATE USING (has_role_level('admin'));

-- Services: admin+ can manage (SELECT tetap public untuk booking form)
DROP POLICY IF EXISTS "Public can read services" ON services;

CREATE POLICY "Public can read services" ON services
  FOR SELECT USING (true);
CREATE POLICY "Admin+ can insert services" ON services
  FOR INSERT WITH CHECK (has_role_level('admin'));
CREATE POLICY "Admin+ can update services" ON services
  FOR UPDATE USING (has_role_level('admin'));

-- 6. TRIGGER: auto-update updated_at
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER trigger_user_roles_updated_at
  BEFORE UPDATE ON user_roles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();

-- 7. SEED: assign superadmin to the first admin user
-- Replace 'YOUR-USER-UUID' with actual user ID from Supabase Auth
-- You can find it in Supabase Dashboard → Authentication → Users
-- INSERT INTO user_roles (user_id, role, display_name)
-- VALUES ('YOUR-USER-UUID', 'superadmin', 'Admin Utama')
-- ON CONFLICT (user_id) DO UPDATE SET role = 'superadmin';

-- 8. API helper: role-based user listing (for admin panel)
-- This function returns all admin users with their roles (superadmin only)
CREATE OR REPLACE FUNCTION list_admin_users()
RETURNS TABLE(
  id UUID,
  user_id UUID,
  email TEXT,
  role TEXT,
  display_name TEXT,
  created_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ
)
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT
    ur.id,
    ur.user_id,
    au.email::TEXT,
    ur.role,
    ur.display_name,
    ur.created_at,
    ur.updated_at
  FROM user_roles ur
  LEFT JOIN auth.users au ON au.id = ur.user_id
  WHERE has_role_level('superadmin')
  ORDER BY
    CASE ur.role
      WHEN 'superadmin' THEN 1
      WHEN 'admin' THEN 2
      WHEN 'staff' THEN 3
      WHEN 'viewer' THEN 4
    END,
    ur.created_at DESC;
$$;
