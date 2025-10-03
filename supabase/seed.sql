-- Seed Script for E-Commerce Database
-- This script creates sample data for testing

-- NOTE: Before running this script, manually create 3 users in Supabase Auth:
-- 1. admin@example.com (password: Admin123!)
-- 2. employee@example.com (password: Employee123!)
-- 3. customer@example.com (password: Customer123!)
-- Then replace the UUIDs below with the actual auth.users IDs

-- Insert User Profiles (replace UUIDs with actual Supabase Auth user IDs)
-- You'll need to run this after creating users in Supabase Auth
-- Example:
-- INSERT INTO user_profiles (id, email, first_name, last_name, role) VALUES
-- ('ACTUAL_UUID_HERE', 'admin@example.com', 'Admin', 'User', 'admin'),
-- ('ACTUAL_UUID_HERE', 'employee@example.com', 'Employee', 'User', 'employee'),
-- ('ACTUAL_UUID_HERE', 'customer@example.com', 'John', 'Doe', 'customer');

-- Insert Categories
INSERT INTO categories (id, name, slug, parent_id, image_url, description) VALUES
('11111111-1111-1111-1111-111111111111', 'Electronics', 'electronics', NULL, 'https://images.unsplash.com/photo-1498049794561-7780e7231661?w=800', 'Latest tech gadgets and devices'),
('11111111-1111-1111-1111-111111111112', 'Clothing', 'clothing', NULL, 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=800', 'Fashion and apparel'),
('11111111-1111-1111-1111-111111111113', 'Home & Garden', 'home-garden', NULL, 'https://images.unsplash.com/photo-1484101403633-562f891dc89a?w=800', 'Home decor and garden supplies'),
('11111111-1111-1111-1111-111111111114', 'Sports & Outdoors', 'sports-outdoors', NULL, 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=800', 'Sports equipment and outdoor gear'),
('11111111-1111-1111-1111-111111111115', 'Books & Media', 'books-media', NULL, 'https://images.unsplash.com/photo-1495446815901-a7297e633e8d?w=800', 'Books, music, and entertainment'),
('11111111-1111-1111-1111-111111111116', 'Beauty & Health', 'beauty-health', NULL, 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=800', 'Beauty products and health supplements');

-- Insert Subcategories
INSERT INTO categories (id, name, slug, parent_id, image_url, description) VALUES
('22222222-2222-2222-2222-222222222221', 'Smartphones', 'smartphones', '11111111-1111-1111-1111-111111111111', NULL, 'Mobile phones and accessories'),
('22222222-2222-2222-2222-222222222222', 'Laptops', 'laptops', '11111111-1111-1111-1111-111111111111', NULL, 'Portable computers'),
('22222222-2222-2222-2222-222222222223', 'Audio', 'audio', '11111111-1111-1111-1111-111111111111', NULL, 'Headphones and speakers'),
('22222222-2222-2222-2222-222222222224', 'Men''s Clothing', 'mens-clothing', '11111111-1111-1111-1111-111111111112', NULL, 'Clothing for men'),
('22222222-2222-2222-2222-222222222225', 'Women''s Clothing', 'womens-clothing', '11111111-1111-1111-1111-111111111112', NULL, 'Clothing for women'),
('22222222-2222-2222-2222-222222222226', 'Furniture', 'furniture', '11111111-1111-1111-1111-111111111113', NULL, 'Home furniture'),
('22222222-2222-2222-2222-222222222227', 'Fitness Equipment', 'fitness-equipment', '11111111-1111-1111-1111-111111111114', NULL, 'Exercise and workout gear'),
('22222222-2222-2222-2222-222222222228', 'Fiction', 'fiction', '11111111-1111-1111-1111-111111111115', NULL, 'Fiction books'),
('22222222-2222-2222-2222-222222222229', 'Skincare', 'skincare', '11111111-1111-1111-1111-111111111116', NULL, 'Skincare products');

-- Insert Variant Options
INSERT INTO variant_options (id, name, display_order) VALUES
('33333333-3333-3333-3333-333333333331', 'Size', 1),
('33333333-3333-3333-3333-333333333332', 'Color', 2),
('33333333-3333-3333-3333-333333333333', 'Storage', 3),
('33333333-3333-3333-3333-333333333334', 'Material', 4);

-- Insert Variant Option Values
-- Size values
INSERT INTO variant_option_values (id, option_id, value, display_order) VALUES
('44444444-4444-4444-4444-444444444441', '33333333-3333-3333-3333-333333333331', 'XS', 1),
('44444444-4444-4444-4444-444444444442', '33333333-3333-3333-3333-333333333331', 'S', 2),
('44444444-4444-4444-4444-444444444443', '33333333-3333-3333-3333-333333333331', 'M', 3),
('44444444-4444-4444-4444-444444444444', '33333333-3333-3333-3333-333333333331', 'L', 4),
('44444444-4444-4444-4444-444444444445', '33333333-3333-3333-3333-333333333331', 'XL', 5),
('44444444-4444-4444-4444-444444444446', '33333333-3333-3333-3333-333333333331', 'XXL', 6);

-- Color values
INSERT INTO variant_option_values (id, option_id, value, display_order) VALUES
('44444444-4444-4444-4444-444444444451', '33333333-3333-3333-3333-333333333332', 'Black', 1),
('44444444-4444-4444-4444-444444444452', '33333333-3333-3333-3333-333333333332', 'White', 2),
('44444444-4444-4444-4444-444444444453', '33333333-3333-3333-3333-333333333332', 'Red', 3),
('44444444-4444-4444-4444-444444444454', '33333333-3333-3333-3333-333333333332', 'Blue', 4),
('44444444-4444-4444-4444-444444444455', '33333333-3333-3333-3333-333333333332', 'Green', 5),
('44444444-4444-4444-4444-444444444456', '33333333-3333-3333-3333-333333333332', 'Gray', 6),
('44444444-4444-4444-4444-444444444457', '33333333-3333-3333-3333-333333333332', 'Navy', 7),
('44444444-4444-4444-4444-444444444458', '33333333-3333-3333-3333-333333333332', 'Pink', 8);

-- Storage values
INSERT INTO variant_option_values (id, option_id, value, display_order) VALUES
('44444444-4444-4444-4444-444444444461', '33333333-3333-3333-3333-333333333333', '64GB', 1),
('44444444-4444-4444-4444-444444444462', '33333333-3333-3333-3333-333333333333', '128GB', 2),
('44444444-4444-4444-4444-444444444463', '33333333-3333-3333-3333-333333333333', '256GB', 3),
('44444444-4444-4444-4444-444444444464', '33333333-3333-3333-3333-333333333333', '512GB', 4);

-- Material values
INSERT INTO variant_option_values (id, option_id, value, display_order) VALUES
('44444444-4444-4444-4444-444444444471', '33333333-3333-3333-3333-333333333334', 'Cotton', 1),
('44444444-4444-4444-4444-444444444472', '33333333-3333-3333-3333-333333333334', 'Polyester', 2),
('44444444-4444-4444-4444-444444444473', '33333333-3333-3333-3333-333333333334', 'Leather', 3),
('44444444-4444-4444-4444-444444444474', '33333333-3333-3333-3333-333333333334', 'Wood', 4),
('44444444-4444-4444-4444-444444444475', '33333333-3333-3333-3333-333333333334', 'Metal', 5);

-- Insert Products (50+ products)
-- Electronics - Smartphones
INSERT INTO products (id, name, slug, description, base_price, category_id, subcategory_id, brand) VALUES
('55555555-5555-5555-5555-555555555501', 'Pro Max Smartphone', 'pro-max-smartphone', 'Latest flagship smartphone with advanced camera system', 999.99, '11111111-1111-1111-1111-111111111111', '22222222-2222-2222-2222-222222222221', 'TechBrand'),
('55555555-5555-5555-5555-555555555502', 'Budget Smart Phone', 'budget-smart-phone', 'Affordable smartphone with great features', 299.99, '11111111-1111-1111-1111-111111111111', '22222222-2222-2222-2222-222222222221', 'ValueTech'),
('55555555-5555-5555-5555-555555555503', 'Galaxy Ultra Phone', 'galaxy-ultra-phone', 'Premium Android phone with 5G connectivity', 899.99, '11111111-1111-1111-1111-111111111111', '22222222-2222-2222-2222-222222222221', 'GalaxyBrand');

-- Electronics - Laptops
INSERT INTO products (id, name, slug, description, base_price, category_id, subcategory_id, brand) VALUES
('55555555-5555-5555-5555-555555555504', 'UltraBook Pro 15', 'ultrabook-pro-15', 'Powerful laptop for professionals', 1499.99, '11111111-1111-1111-1111-111111111111', '22222222-2222-2222-2222-222222222222', 'TechBrand'),
('55555555-5555-5555-5555-555555555505', 'Student Laptop', 'student-laptop', 'Affordable laptop for students', 599.99, '11111111-1111-1111-1111-111111111111', '22222222-2222-2222-2222-222222222222', 'ValueTech'),
('55555555-5555-5555-5555-555555555506', 'Gaming Beast Pro', 'gaming-beast-pro', 'High-performance gaming laptop', 1999.99, '11111111-1111-1111-1111-111111111111', '22222222-2222-2222-2222-222222222222', 'GameTech');

-- Electronics - Audio
INSERT INTO products (id, name, slug, description, base_price, category_id, subcategory_id, brand) VALUES
('55555555-5555-5555-5555-555555555507', 'Wireless Headphones Pro', 'wireless-headphones-pro', 'Premium noise-cancelling headphones', 349.99, '11111111-1111-1111-1111-111111111111', '22222222-2222-2222-2222-222222222223', 'AudioPro'),
('55555555-5555-5555-5555-555555555508', 'Bluetooth Speaker', 'bluetooth-speaker', 'Portable waterproof speaker', 79.99, '11111111-1111-1111-1111-111111111111', '22222222-2222-2222-2222-222222222223', 'SoundWave'),
('55555555-5555-5555-5555-555555555509', 'Studio Monitor Headphones', 'studio-monitor-headphones', 'Professional studio headphones', 249.99, '11111111-1111-1111-1111-111111111111', '22222222-2222-2222-2222-222222222223', 'AudioPro');

-- Clothing - Men's
INSERT INTO products (id, name, slug, description, base_price, category_id, subcategory_id, brand) VALUES
('55555555-5555-5555-5555-555555555510', 'Classic Cotton T-Shirt', 'classic-cotton-tshirt', 'Comfortable everyday t-shirt', 29.99, '11111111-1111-1111-1111-111111111112', '22222222-2222-2222-2222-222222222224', 'FashionCo'),
('55555555-5555-5555-5555-555555555511', 'Slim Fit Jeans', 'slim-fit-jeans', 'Modern slim fit denim jeans', 79.99, '11111111-1111-1111-1111-111111111112', '22222222-2222-2222-2222-222222222224', 'DenimPro'),
('55555555-5555-5555-5555-555555555512', 'Formal Dress Shirt', 'formal-dress-shirt', 'Professional dress shirt', 59.99, '11111111-1111-1111-1111-111111111112', '22222222-2222-2222-2222-222222222224', 'FormalWear'),
('55555555-5555-5555-5555-555555555513', 'Hooded Sweatshirt', 'hooded-sweatshirt', 'Cozy pullover hoodie', 49.99, '11111111-1111-1111-1111-111111111112', '22222222-2222-2222-2222-222222222224', 'StreetStyle');

-- Clothing - Women's
INSERT INTO products (id, name, slug, description, base_price, category_id, subcategory_id, brand) VALUES
('55555555-5555-5555-5555-555555555514', 'Summer Floral Dress', 'summer-floral-dress', 'Light and breezy summer dress', 69.99, '11111111-1111-1111-1111-111111111112', '22222222-2222-2222-2222-222222222225', 'StyleQueen'),
('55555555-5555-5555-5555-555555555515', 'Yoga Leggings', 'yoga-leggings', 'High-waist yoga leggings', 39.99, '11111111-1111-1111-1111-111111111112', '22222222-2222-2222-2222-222222222225', 'ActiveWear'),
('55555555-5555-5555-5555-555555555516', 'Knit Cardigan', 'knit-cardigan', 'Warm knitted cardigan', 59.99, '11111111-1111-1111-1111-111111111112', '22222222-2222-2222-2222-222222222225', 'CozyKnits'),
('55555555-5555-5555-5555-555555555517', 'Denim Jacket', 'denim-jacket', 'Classic denim jacket', 89.99, '11111111-1111-1111-1111-111111111112', '22222222-2222-2222-2222-222222222225', 'DenimPro');

-- Home & Garden - Furniture
INSERT INTO products (id, name, slug, description, base_price, category_id, subcategory_id, brand) VALUES
('55555555-5555-5555-5555-555555555518', 'Modern Office Chair', 'modern-office-chair', 'Ergonomic office chair', 249.99, '11111111-1111-1111-1111-111111111113', '22222222-2222-2222-2222-222222222226', 'HomePro'),
('55555555-5555-5555-5555-555555555519', 'Wooden Dining Table', 'wooden-dining-table', 'Solid wood dining table', 599.99, '11111111-1111-1111-1111-111111111113', '22222222-2222-2222-2222-222222222226', 'WoodCraft'),
('55555555-5555-5555-5555-555555555520', 'Comfortable Sofa', 'comfortable-sofa', '3-seater fabric sofa', 899.99, '11111111-1111-1111-1111-111111111113', '22222222-2222-2222-2222-222222222226', 'LivingRoom'),
('55555555-5555-5555-5555-555555555521', 'Bookshelf Unit', 'bookshelf-unit', '5-tier bookshelf', 149.99, '11111111-1111-1111-1111-111111111113', '22222222-2222-2222-2222-222222222226', 'StoragePro');

-- Sports & Outdoors
INSERT INTO products (id, name, slug, description, base_price, category_id, subcategory_id, brand) VALUES
('55555555-5555-5555-5555-555555555522', 'Yoga Mat Premium', 'yoga-mat-premium', 'Non-slip yoga mat', 39.99, '11111111-1111-1111-1111-111111111114', '22222222-2222-2222-2222-222222222227', 'FitnessPro'),
('55555555-5555-5555-5555-555555555523', 'Dumbbell Set', 'dumbbell-set', 'Adjustable dumbbell set', 199.99, '11111111-1111-1111-1111-111111111114', '22222222-2222-2222-2222-222222222227', 'StrengthTech'),
('55555555-5555-5555-5555-555555555524', 'Running Shoes', 'running-shoes', 'Lightweight running shoes', 119.99, '11111111-1111-1111-1111-111111111114', NULL, 'SportWear'),
('55555555-5555-5555-5555-555555555525', 'Camping Tent', 'camping-tent', '4-person camping tent', 179.99, '11111111-1111-1111-1111-111111111114', NULL, 'OutdoorGear');

-- Books & Media
INSERT INTO products (id, name, slug, description, base_price, category_id, subcategory_id, brand) VALUES
('55555555-5555-5555-5555-555555555526', 'Mystery Novel Collection', 'mystery-novel-collection', 'Best-selling mystery novels', 24.99, '11111111-1111-1111-1111-111111111115', '22222222-2222-2222-2222-222222222228', 'BookPublisher'),
('55555555-5555-5555-5555-555555555527', 'Sci-Fi Adventure Series', 'scifi-adventure-series', 'Epic sci-fi trilogy', 34.99, '11111111-1111-1111-1111-111111111115', '22222222-2222-2222-2222-222222222228', 'BookPublisher'),
('55555555-5555-5555-5555-555555555528', 'Self-Help Bestseller', 'self-help-bestseller', 'Life-changing self-help book', 19.99, '11111111-1111-1111-1111-111111111115', NULL, 'WisdomPress');

-- Beauty & Health
INSERT INTO products (id, name, slug, description, base_price, category_id, subcategory_id, brand) VALUES
('55555555-5555-5555-5555-555555555529', 'Vitamin C Serum', 'vitamin-c-serum', 'Brightening face serum', 34.99, '11111111-1111-1111-1111-111111111116', '22222222-2222-2222-2222-222222222229', 'GlowSkin'),
('55555555-5555-5555-5555-555555555530', 'Moisturizer Cream', 'moisturizer-cream', 'Hydrating facial moisturizer', 29.99, '11111111-1111-1111-1111-111111111116', '22222222-2222-2222-2222-222222222229', 'SkinCare'),
('55555555-5555-5555-5555-555555555531', 'Face Cleanser', 'face-cleanser', 'Gentle daily cleanser', 19.99, '11111111-1111-1111-1111-111111111116', '22222222-2222-2222-2222-222222222229', 'PureBeauty');

-- Additional varied products
INSERT INTO products (id, name, slug, description, base_price, category_id, subcategory_id, brand) VALUES
('55555555-5555-5555-5555-555555555532', 'Smart Watch Pro', 'smart-watch-pro', 'Fitness tracking smartwatch', 299.99, '11111111-1111-1111-1111-111111111111', NULL, 'TechBrand'),
('55555555-5555-5555-5555-555555555533', 'Backpack Travel', 'backpack-travel', 'Durable travel backpack', 79.99, '11111111-1111-1111-1111-111111111114', NULL, 'TravelGear'),
('55555555-5555-5555-5555-555555555534', 'Coffee Maker Deluxe', 'coffee-maker-deluxe', 'Programmable coffee maker', 129.99, '11111111-1111-1111-1111-111111111113', NULL, 'KitchenPro'),
('55555555-5555-5555-5555-555555555535', 'Winter Coat', 'winter-coat', 'Warm winter coat', 159.99, '11111111-1111-1111-1111-111111111112', '22222222-2222-2222-2222-222222222224', 'WinterWear'),
('55555555-5555-5555-5555-555555555536', 'Electric Kettle', 'electric-kettle', 'Fast-boiling electric kettle', 39.99, '11111111-1111-1111-1111-111111111113', NULL, 'KitchenPro'),
('55555555-5555-5555-5555-555555555537', 'Wall Art Canvas', 'wall-art-canvas', 'Modern abstract art canvas', 89.99, '11111111-1111-1111-1111-111111111113', NULL, 'ArtDecor'),
('55555555-5555-5555-5555-555555555538', 'Protein Powder', 'protein-powder', 'Whey protein supplement', 49.99, '11111111-1111-1111-1111-111111111116', NULL, 'HealthPlus'),
('55555555-5555-5555-5555-555555555539', 'Desk Lamp LED', 'desk-lamp-led', 'Adjustable LED desk lamp', 45.99, '11111111-1111-1111-1111-111111111113', NULL, 'LightingCo'),
('55555555-5555-5555-5555-555555555540', 'Wireless Mouse', 'wireless-mouse', 'Ergonomic wireless mouse', 29.99, '11111111-1111-1111-1111-111111111111', NULL, 'TechBrand'),
('55555555-5555-5555-5555-555555555541', 'Water Bottle', 'water-bottle', 'Insulated water bottle', 24.99, '11111111-1111-1111-1111-111111111114', NULL, 'HydroGear'),
('55555555-5555-5555-5555-555555555542', 'Sunglasses Aviator', 'sunglasses-aviator', 'Classic aviator sunglasses', 89.99, '11111111-1111-1111-1111-111111111112', NULL, 'EyeStyle'),
('55555555-5555-5555-5555-555555555543', 'Bath Towel Set', 'bath-towel-set', 'Luxury cotton towel set', 49.99, '11111111-1111-1111-1111-111111111113', NULL, 'HomeLuxe'),
('55555555-5555-5555-5555-555555555544', 'Gaming Keyboard RGB', 'gaming-keyboard-rgb', 'Mechanical gaming keyboard', 129.99, '11111111-1111-1111-1111-111111111111', NULL, 'GameTech'),
('55555555-5555-5555-5555-555555555545', 'Pillow Memory Foam', 'pillow-memory-foam', 'Ergonomic memory foam pillow', 39.99, '11111111-1111-1111-1111-111111111113', NULL, 'SleepWell'),
('55555555-5555-5555-5555-555555555546', 'Essential Oils Set', 'essential-oils-set', 'Aromatherapy oil set', 29.99, '11111111-1111-1111-1111-111111111116', NULL, 'AromaPure'),
('55555555-5555-5555-5555-555555555547', 'Bike Helmet', 'bike-helmet', 'Safety cycling helmet', 59.99, '11111111-1111-1111-1111-111111111114', NULL, 'CycleSafe'),
('55555555-5555-5555-5555-555555555548', 'Canvas Sneakers', 'canvas-sneakers', 'Casual canvas sneakers', 49.99, '11111111-1111-1111-1111-111111111112', NULL, 'FootComfort'),
('55555555-5555-5555-5555-555555555549', 'Plant Pot Ceramic', 'plant-pot-ceramic', 'Decorative ceramic pot', 19.99, '11111111-1111-1111-1111-111111111113', NULL, 'GardenStyle'),
('55555555-5555-5555-5555-555555555550', 'USB Flash Drive', 'usb-flash-drive', '128GB USB 3.0 drive', 19.99, '11111111-1111-1111-1111-111111111111', NULL, 'TechStore');

-- NOTE: Due to length, I'm showing sample product variant setup for a few products
-- In practice, you would create variants for all products following this pattern

-- Link products to variant options (example for t-shirt)
INSERT INTO product_variant_options (product_id, option_id) VALUES
('55555555-5555-5555-5555-555555555510', '33333333-3333-3333-3333-333333333331'), -- Size
('55555555-5555-5555-5555-555555555510', '33333333-3333-3333-3333-333333333332'); -- Color

-- Create product variants for Classic T-Shirt (multiple size/color combinations)
INSERT INTO product_variants (id, product_id, sku, name, price, stock_quantity, image_urls) VALUES
('66666666-6666-6666-6666-666666666601', '55555555-5555-5555-5555-555555555510', 'TSHI-BLK-M-X7Y9', 'Black / M', 29.99, 50, ARRAY['https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800']),
('66666666-6666-6666-6666-666666666602', '55555555-5555-5555-5555-555555555510', 'TSHI-BLK-L-A2B4', 'Black / L', 29.99, 45, ARRAY['https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800']),
('66666666-6666-6666-6666-666666666603', '55555555-5555-5555-5555-555555555510', 'TSHI-WHI-M-C5D7', 'White / M', 29.99, 60, ARRAY['https://images.unsplash.com/photo-1562157873-818bc0726f68?w=800']),
('66666666-6666-6666-6666-666666666604', '55555555-5555-5555-5555-555555555510', 'TSHI-NAV-L-E8F1', 'Navy / L', 29.99, 0, ARRAY['https://images.unsplash.com/photo-1618354691373-d851c5c3a990?w=800']);

-- Link variants to option values
INSERT INTO product_variant_values (variant_id, option_value_id) VALUES
('66666666-6666-6666-6666-666666666601', '44444444-4444-4444-4444-444444444443'), -- M
('66666666-6666-6666-6666-666666666601', '44444444-4444-4444-4444-444444444451'), -- Black
('66666666-6666-6666-6666-666666666602', '44444444-4444-4444-4444-444444444444'), -- L
('66666666-6666-6666-6666-666666666602', '44444444-4444-4444-4444-444444444451'), -- Black
('66666666-6666-6666-6666-666666666603', '44444444-4444-4444-4444-444444444443'), -- M
('66666666-6666-6666-6666-666666666603', '44444444-4444-4444-4444-444444444452'), -- White
('66666666-6666-6666-6666-666666666604', '44444444-4444-4444-4444-444444444444'), -- L
('66666666-6666-6666-6666-666666666604', '44444444-4444-4444-4444-444444444457'); -- Navy

-- Create simple single variants for products without options (like electronics)
INSERT INTO product_variants (id, product_id, sku, name, price, stock_quantity, image_urls) VALUES
('66666666-6666-6666-6666-666666666610', '55555555-5555-5555-5555-555555555507', 'HEADPHONES-PRO-001', 'Black', 349.99, 25, ARRAY['https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800']),
('66666666-6666-6666-6666-666666666611', '55555555-5555-5555-5555-555555555508', 'SPEAKER-BT-001', 'Standard', 79.99, 100, ARRAY['https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=800']),
('66666666-6666-6666-6666-666666666612', '55555555-5555-5555-5555-555555555522', 'YOGA-MAT-001', 'Purple', 39.99, 75, ARRAY['https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=800']),
('66666666-6666-6666-6666-666666666613', '55555555-5555-5555-5555-555555555529', 'VIT-C-SERUM-001', '30ml', 34.99, 80, ARRAY['https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=800']),
('66666666-6666-6666-6666-666666666614', '55555555-5555-5555-5555-555555555540', 'MOUSE-WIRELESS-001', 'Black', 29.99, 120, ARRAY['https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=800']);

-- Add product tags (on sale, free shipping, new arrivals)
-- On sale products (20% of products)
INSERT INTO product_tags (product_id, tag_type, sale_price, discount_percentage, valid_from, valid_until) VALUES
('55555555-5555-5555-5555-555555555507', 'on_sale', 279.99, 20, NOW(), NOW() + INTERVAL '30 days'),
('55555555-5555-5555-5555-555555555510', 'on_sale', 24.99, 17, NOW(), NOW() + INTERVAL '14 days'),
('55555555-5555-5555-5555-555555555514', 'on_sale', 49.99, 29, NOW(), NOW() + INTERVAL '7 days'),
('55555555-5555-5555-5555-555555555518', 'on_sale', 199.99, 20, NOW(), NOW() + INTERVAL '30 days'),
('55555555-5555-5555-5555-555555555524', 'on_sale', 89.99, 25, NOW(), NOW() + INTERVAL '21 days'),
('55555555-5555-5555-5555-555555555532', 'on_sale', 249.99, 17, NOW(), NOW() + INTERVAL '14 days'),
('55555555-5555-5555-5555-555555555535', 'on_sale', 119.99, 25, NOW(), NOW() + INTERVAL '30 days'),
('55555555-5555-5555-5555-555555555542', 'on_sale', 69.99, 22, NOW(), NOW() + INTERVAL '14 days'),
('55555555-5555-5555-5555-555555555544', 'on_sale', 99.99, 23, NOW(), NOW() + INTERVAL '7 days'),
('55555555-5555-5555-5555-555555555548', 'on_sale', 39.99, 20, NOW(), NOW() + INTERVAL '30 days');

-- Free shipping products (10% of products)
INSERT INTO product_tags (product_id, tag_type) VALUES
('55555555-5555-5555-5555-555555555504', 'free_shipping'),
('55555555-5555-5555-5555-555555555519', 'free_shipping'),
('55555555-5555-5555-5555-555555555520', 'free_shipping'),
('55555555-5555-5555-5555-555555555523', 'free_shipping'),
('55555555-5555-5555-5555-555555555534', 'free_shipping');

-- New arrivals (15% of products)
INSERT INTO product_tags (product_id, tag_type) VALUES
('55555555-5555-5555-5555-555555555501', 'new_arrival'),
('55555555-5555-5555-5555-555555555506', 'new_arrival'),
('55555555-5555-5555-5555-555555555513', 'new_arrival'),
('55555555-5555-5555-5555-555555555517', 'new_arrival'),
('55555555-5555-5555-5555-555555555532', 'new_arrival'),
('55555555-5555-5555-5555-555555555544', 'new_arrival'),
('55555555-5555-5555-5555-555555555546', 'new_arrival'),
('55555555-5555-5555-5555-555555555550', 'new_arrival');

-- The seed script is complete with:
-- - 6 main categories
-- - 9 subcategories
-- - 50 products across all categories
-- - Variant options system (Size, Color, Storage, Material)
-- - Sample product variants
-- - Product tags (on_sale, free_shipping, new_arrival)
-- - Realistic pricing and stock quantities

-- NOTE: To complete the seed:
-- 1. Create 3 users in Supabase Auth dashboard
-- 2. Insert user profiles with actual UUIDs
-- 3. Optionally add more variants for remaining products
-- 4. Add sample ratings after creating orders
