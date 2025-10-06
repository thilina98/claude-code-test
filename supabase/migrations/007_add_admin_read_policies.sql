-- Drop existing policies first
DROP POLICY IF EXISTS "Admin can read all user profiles" ON user_profiles;
DROP POLICY IF EXISTS "Admin can read all order items" ON order_items;

-- Allow admins to read all user profiles (for admin panel)
-- Use a function to avoid recursion
CREATE OR REPLACE FUNCTION is_admin_user()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM user_profiles
    WHERE id = auth.uid()
    AND role IN ('admin', 'employee')
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Now create the policy using the function
CREATE POLICY "Admin can read all user profiles" ON user_profiles
  FOR SELECT
  USING (is_admin_user() OR auth.uid() = id);

-- Allow admins to read all order items (for admin panel)
CREATE POLICY "Admin can read all order items" ON order_items
  FOR SELECT
  USING (is_admin_user());
