export interface ShopInfo {
  name: string;
  currency: string;
  address: string;
  phone: string;
  receipt_footer: string;
  shipping_fee: number;
  free_shipping_over: number;
  bank_details: string;
}

export interface ShopCategory {
  id: number;
  name: string;
  products_count: number;
}

export interface ProductCard {
  id: number;
  slug: string;
  name: string;
  summary: string;
  category: { id: number; name: string } | null;
  brand: string | null;
  image_url: string | null;
  price_from: number;
  price_to: number;
  sizes: string[];
  colors: string[];
  in_stock: boolean;
}

export interface ShopVariant {
  id: number;
  size: string | null;
  color: string | null;
  sku: string | null;
  price: number;
  available: number;
  image_url: string | null;
}

export interface ProductDetail extends ProductCard {
  description: string | null;
  variants: ShopVariant[];
}

export interface Paginated<T> {
  data: T[];
  current_page: number;
  last_page: number;
  total: number;
}

export interface TrackedOrder {
  order_no: string;
  status: 'pending' | 'confirmed' | 'packed' | 'shipped' | 'completed' | 'cancelled';
  payment_method: 'cod' | 'bank';
  payment_status: 'unpaid' | 'paid';
  subtotal: number;
  shipping_fee: number;
  total: number;
  created_at: string;
  items: {
    product_name: string;
    size: string | null;
    color: string | null;
    qty: number;
    unit_price: number;
    line_total: number;
  }[];
  bank_details: string | null;
}
