export type ProductKind = "original" | "print";
export type ProductStatus = "draft" | "available" | "sold" | "archived";
export type OrderStatus =
  | "pending"
  | "paid"
  | "fulfilled"
  | "shipped"
  | "delivered"
  | "cancelled"
  | "refunded";
export type SourceType = "own" | "supplier";

export interface Collection {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  sort: number;
}

export interface Variant {
  id: string;
  product_id: string;
  name: string;
  sku: string | null;
  price: number;
  compare_at_price: number | null;
  currency: string;
  inventory: number;
  is_original: boolean;
  width_in: number | null;
  height_in: number | null;
  depth_in: number | null;
  weight_oz: number | null;
  supplier_cost: number | null;
  position: number;
}

export interface Product {
  id: string;
  slug: string;
  title: string;
  subtitle: string | null;
  description: string | null;
  story: string | null;
  artist: string | null;
  year: number | null;
  medium: string | null;
  category: ProductKind;
  status: ProductStatus;
  featured: boolean;
  hero_image: string | null;
  images: string[];
  tags: string[];
  collection_id: string | null;
  source: SourceType;
  supplier_name: string | null;
  supplier_url: string | null;
  supplier_cost: number | null;
  markup_type: "percent" | "fixed" | null;
  markup_value: number | null;
  sort: number;
  created_at: string;
  updated_at: string;
}

export interface ProductWithVariants extends Product {
  variants: Variant[];
  collection?: Collection | null;
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string | null;
  variant_id: string | null;
  title: string | null;
  variant_name: string | null;
  unit_price: number | null;
  quantity: number;
  image: string | null;
}

export interface Order {
  id: string;
  order_number: string | null;
  email: string | null;
  status: OrderStatus;
  stripe_session_id: string | null;
  stripe_payment_intent: string | null;
  subtotal: number | null;
  shipping: number | null;
  tax: number | null;
  total: number | null;
  currency: string;
  customer_name: string | null;
  shipping_address: ShippingAddress | null;
  carrier: string | null;
  tracking_number: string | null;
  tracking_url: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface OrderWithItems extends Order {
  items: OrderItem[];
}

export interface ShippingAddress {
  name?: string;
  line1?: string;
  line2?: string | null;
  city?: string;
  state?: string;
  postal_code?: string;
  country?: string;
}

export interface CartLine {
  variantId: string;
  quantity: number;
}
