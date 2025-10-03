-- Migration: Add default variants for products without variants
-- This ensures all products have at least one variant (required for cart functionality)

-- Create default variants for all products that don't have any variants
DO $$
DECLARE
  product_record RECORD;
  variant_count INTEGER;
  new_sku TEXT;
BEGIN
  -- Loop through all products
  FOR product_record IN SELECT * FROM products LOOP
    -- Check if product has any variants
    SELECT COUNT(*) INTO variant_count
    FROM product_variants
    WHERE product_id = product_record.id;

    -- If no variants exist, create a default one
    IF variant_count = 0 THEN
      -- Generate unique SKU
      new_sku := CONCAT('SKU-', UPPER(SUBSTRING(MD5(product_record.id::text) FROM 1 FOR 8)));

      -- Insert default variant
      INSERT INTO product_variants (
        product_id,
        sku,
        name,
        price,
        stock_quantity,
        image_urls
      ) VALUES (
        product_record.id,
        new_sku,
        'Default',
        product_record.base_price,
        50, -- Default stock quantity
        '{}' -- Empty array for images
      )
      ON CONFLICT (sku) DO NOTHING;

      RAISE NOTICE 'Created default variant for product: % (ID: %)', product_record.name, product_record.id;
    END IF;
  END LOOP;
END $$;
