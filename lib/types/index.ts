export type UserRole = "customer" | "employee" | "admin";

export interface UserProfile {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  role: UserRole;
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  parent_id: string | null;
  image_url: string | null;
  description: string | null;
  created_at: string;
}

export interface VariantOption {
  id: string;
  name: string;
  display_order: number;
  created_at: string;
}

export interface VariantOptionValue {
  id: string;
  option_id: string;
  value: string;
  display_order: number;
  created_at: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  base_price: number;
  category_id: string;
  subcategory_id: string | null;
  brand: string | null;
  created_at: string;
  updated_at: string;
  category?: Category;
  subcategory?: Category;
  variants?: ProductVariant[];
  tags?: ProductTag[];
  rating?: number;
  review_count?: number;
}

export interface ProductVariantOption {
  id: string;
  product_id: string;
  option_id: string;
  created_at: string;
  option?: VariantOption;
}

export interface ProductVariant {
  id: string;
  product_id: string;
  sku: string;
  name: string;
  price: number;
  stock_quantity: number;
  image_urls: string[];
  created_at: string;
  updated_at: string;
  product?: Product;
  variant_values?: ProductVariantValue[];
}

export interface ProductVariantValue {
  id: string;
  variant_id: string;
  option_value_id: string;
  created_at: string;
  option_value?: VariantOptionValue;
}

export type TagType = "on_sale" | "free_shipping" | "new_arrival" | "custom";

export interface ProductTag {
  id: string;
  product_id: string;
  tag_type: TagType;
  tag_value: string | null;
  sale_price: number | null;
  discount_percentage: number | null;
  valid_from: string | null;
  valid_until: string | null;
  created_at: string;
}

export interface ProductRating {
  id: string;
  product_id: string;
  user_id: string;
  order_id: string;
  rating: number;
  review_text: string | null;
  created_at: string;
  user?: UserProfile;
}

export interface Cart {
  id: string;
  user_id: string | null;
  session_id: string | null;
  created_at: string;
  updated_at: string;
  items?: CartItem[];
}

export interface CartItem {
  id: string;
  cart_id: string;
  variant_id: string;
  quantity: number;
  created_at: string;
  variant?: ProductVariant;
}

export type OrderStatus =
  | "pending"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled";

export interface Order {
  id: string;
  user_id: string;
  order_number: string;
  tracking_number: string | null;
  total_amount: number;
  status: OrderStatus;
  shipping_address: string;
  created_at: string;
  updated_at: string;
  items?: OrderItem[];
  user?: UserProfile;
  shippo_transaction_id?: string | null;
  label_url?: string | null;
  carrier?: string | null;
  estimated_delivery?: string | null;
}

export interface OrderItem {
  id: string;
  order_id: string;
  variant_id: string;
  quantity: number;
  price_at_purchase: number;
  product_snapshot: Record<string, unknown>;
  created_at: string;
  variant?: ProductVariant;
}

export interface FilterOptions {
  categories?: string[];
  subcategories?: string[];
  priceMin?: number;
  priceMax?: number;
  inStock?: boolean;
  brands?: string[];
  rating?: number;
  tags?: TagType[];
  search?: string;
  sortBy?: "price_asc" | "price_desc" | "rating" | "newest";
  page?: number;
  limit?: number;
}
