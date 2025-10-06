-- Allow tracking_number to be null (will be set when shipping label is created)
ALTER TABLE orders
ALTER COLUMN tracking_number DROP NOT NULL;

-- Add comment to explain
COMMENT ON COLUMN orders.tracking_number IS 'Tracking number from carrier (null until shipping label is created)';
