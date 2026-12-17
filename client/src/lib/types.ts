export interface Named {
  id: number;
  name: string;
  products_count?: number;
}

export interface Variant {
  id: number;
  product_id: number;
  sku: string;
  barcode: string;
  size: string | null;
  color: string | null;
  cost_price: number; // cents
  sell_price: number; // cents
  reorder_level: number;
}

export interface Product {
  id: number;
  name: string;
  description: string | null;
  image_url?: string | null;
  is_active: boolean;
  is_online?: boolean;
  slug?: string | null;
  category_id: number;
  brand_id: number | null;
  category?: { id: number; name: string };
  brand?: { id: number; name: string } | null;
  variants: Variant[];
}

export interface Paginated<T> {
  data: T[];
  current_page: number;
  last_page: number;
  total: number;
}

/** A sellable variant as returned by /pos/variants */
export interface PosVariant {
  id: number;
  product_id: number;
  product_name: string;
  category_id: number | null;
  category_name?: string | null;
  image_url?: string | null;
  size: string | null;
  color: string | null;
  sku: string;
  barcode: string;
  sell_price: number;
  cost_price: number | null; // only sent to admin / manager
  stock: number;
}

export interface CustomerLite {
  id: number;
  name: string;
  phone: string | null;
  points: number;
}

export interface SaleItemRow {
  id: number;
  variant_id: number;
  product_name: string;
  size: string | null;
  color: string | null;
  sku: string | null;
  qty: number;
  unit_price: number;
  discount: number;
  line_total: number;
  returned_qty: number;
}

export interface PaymentRow {
  id: number;
  method: 'cash' | 'card' | 'bank';
  amount: number;
}

export interface ReturnRow {
  id: number;
  return_no: string;
  refund_total: number;
  refund_method: string;
  reason: string | null;
  created_at: string;
  sale?: { id: number; invoice_no: string };
  user?: { id: number; name: string };
  items_count?: number;
}

export interface SaleDetail {
  id: number;
  invoice_no: string | null;
  status: 'completed' | 'held' | 'voided';
  subtotal: number;
  discount: number;
  total: number;
  paid: number;
  change_due: number;
  points_earned: number;
  points_used: number;
  note: string | null;
  void_reason: string | null;
  completed_at: string | null;
  created_at: string;
  user?: { id: number; name: string };
  customer?: CustomerLite | null;
  items: SaleItemRow[];
  payments: PaymentRow[];
  returns?: ReturnRow[];
}

export interface SaleSummary {
  id: number;
  invoice_no: string | null;
  status: 'completed' | 'held' | 'voided';
  total: number;
  completed_at: string | null;
  user?: { name: string };
  customer?: { name: string } | null;
}

export interface ShiftSummary {
  bills: number;
  sales_total: number;
  cash: number;
  card: number;
  bank: number;
  refunds_total: number;
  cash_refunds: number;
  expected_cash: number;
}

export interface Shift {
  id: number;
  status: 'open' | 'closed';
  opened_at: string;
  closed_at: string | null;
  opening_cash: number;
  closing_cash: number | null;
  expected_cash: number | null;
  difference: number | null;
  notes: string | null;
  user?: { name: string };
}

export interface ShiftCurrent {
  shift: Shift | null;
  summary: ShiftSummary | null;
}

export interface ShopInfo {
  name: string;
  address: string;
  phone: string;
  receipt_footer: string;
}
