-- Allow users to insert order items when creating orders
-- This is needed for the order creation API to work
CREATE POLICY "Users can insert order items for own orders" ON order_items
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM orders
      WHERE orders.id = order_items.order_id
      AND orders.user_id = auth.uid()
    )
  );
