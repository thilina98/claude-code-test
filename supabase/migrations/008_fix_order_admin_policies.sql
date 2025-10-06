-- Drop existing admin policies for orders
DROP POLICY IF EXISTS "Admin can read all orders" ON orders;
DROP POLICY IF EXISTS "Admin can update orders" ON orders;
DROP POLICY IF EXISTS "Admin can read all order items" ON order_items;

-- Recreate policies using the is_admin_user() function to avoid recursion
CREATE POLICY "Admin can read all orders" ON orders
  FOR SELECT
  USING (is_admin_user());

CREATE POLICY "Admin can update orders" ON orders
  FOR UPDATE
  USING (is_admin_user());

CREATE POLICY "Admin can read all order items" ON order_items
  FOR SELECT
  USING (is_admin_user());
