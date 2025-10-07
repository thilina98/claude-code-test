-- Add Shippo-related fields to orders table

-- Make tracking_number nullable since it will be populated by Shippo after label creation
ALTER TABLE orders ALTER COLUMN tracking_number DROP NOT NULL;

-- Add Shippo fields
ALTER TABLE orders ADD COLUMN IF NOT EXISTS shippo_transaction_id TEXT;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS label_url TEXT;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS carrier TEXT;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS estimated_delivery TIMESTAMPTZ;

-- Add index for Shippo transaction lookups
CREATE INDEX IF NOT EXISTS idx_orders_shippo_transaction ON orders(shippo_transaction_id);
