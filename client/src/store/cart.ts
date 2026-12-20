import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { CustomerLite } from '../lib/types';

export interface CartLine {
  variantId: number;
  name: string;
  size: string | null;
  color: string | null;
  sku: string;
  price: number; // cents
  qty: number;
  discount: number; // cents, for the whole line
  stock: number;
}

interface CartState {
  lines: CartLine[];
  billDiscount: number;
  customer: CustomerLite | null;
  heldId: number | null;
  /** returns an error message when the item cannot be added */
  add: (item: Omit<CartLine, 'qty' | 'discount'>) => string | null;
  setQty: (variantId: number, qty: number) => void;
  setDiscount: (variantId: number, cents: number) => void;
  remove: (variantId: number) => void;
  setBillDiscount: (cents: number) => void;
  setCustomer: (c: CustomerLite | null) => void;
  load: (d: { lines: CartLine[]; customer: CustomerLite | null; billDiscount: number; heldId: number }) => void;
  clear: () => void;
}

const empty = { lines: [] as CartLine[], billDiscount: 0, customer: null, heldId: null };

export const useCart = create<CartState>()(
  persist(
    (set, get) => ({
      ...empty,

      add: (item) => {
        if (item.stock <= 0) return 'This item is out of stock.';
        const found = get().lines.find((l) => l.variantId === item.variantId);
        if (found) {
          if (found.qty + 1 > item.stock) return `Only ${item.stock} in stock.`;
          set({ lines: get().lines.map((l) => (l.variantId === item.variantId ? { ...l, qty: l.qty + 1, stock: item.stock } : l)) });
        } else {
          set({ lines: [...get().lines, { ...item, qty: 1, discount: 0 }] });
        }
        return null;
      },

      setQty: (id, qty) =>
        set({
          lines: get().lines.map((l) =>
            l.variantId === id ? { ...l, qty: Math.max(1, Math.min(qty || 1, l.stock)) } : l
          ),
        }),

      setDiscount: (id, cents) =>
        set({
          lines: get().lines.map((l) =>
            l.variantId === id ? { ...l, discount: Math.max(0, Math.min(cents, l.price * l.qty)) } : l
          ),
        }),

      remove: (id) => set({ lines: get().lines.filter((l) => l.variantId !== id) }),
      setBillDiscount: (cents) => set({ billDiscount: Math.max(0, cents) }),
      setCustomer: (customer) => set({ customer }),
      load: (d) => set({ lines: d.lines, customer: d.customer, billDiscount: d.billDiscount, heldId: d.heldId }),
      clear: () => set({ ...empty }),
    }),
    { name: 'pos_cart' }
  )
);

/** Same maths the server uses (the server calculates it again and has the final say). */
export function cartTotals(s: { lines: CartLine[]; billDiscount: number }) {
  const gross = s.lines.reduce((a, l) => a + l.price * l.qty, 0);
  const lineDiscounts = s.lines.reduce((a, l) => a + l.discount, 0);
  const subtotal = gross - lineDiscounts;
  const bill = Math.min(s.billDiscount, subtotal);
  return {
    gross,
    lineDiscounts,
    subtotal,
    bill,
    total: subtotal - bill,
    count: s.lines.reduce((a, l) => a + l.qty, 0),
  };
}
