-- Add shipping-related columns to orders table
ALTER TABLE orders
ADD COLUMN IF NOT EXISTS shippo_transaction_id TEXT,
ADD COLUMN IF NOT EXISTS carrier TEXT,
ADD COLUMN IF NOT EXISTS service_level TEXT,
ADD COLUMN IF NOT EXISTS label_url TEXT,
ADD COLUMN IF NOT EXISTS tracking_url_provider TEXT;

-- Add index on shippo_transaction_id for faster lookups
CREATE INDEX IF NOT EXISTS idx_orders_shippo_transaction_id ON orders(shippo_transaction_id);

-- Add comment to document the new fields
COMMENT ON COLUMN orders.shippo_transaction_id IS 'Shippo transaction ID for the shipping label';
COMMENT ON COLUMN orders.carrier IS 'Shipping carrier name (e.g., USPS, FedEx, UPS)';
COMMENT ON COLUMN orders.service_level IS 'Shipping service level (e.g., Priority Mail, Ground)';
COMMENT ON COLUMN orders.label_url IS 'URL to download the shipping label PDF';
COMMENT ON COLUMN orders.tracking_url_provider IS 'URL to track package on carrier website';
