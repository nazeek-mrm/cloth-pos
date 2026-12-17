import { create } from 'zustand';

export interface BagItem {
  variantId: number;
  slug: string;
  name: string;
  size: string | null;
  color: string | null;
  price: number;
  qty: number;
  maxAvailable: number;
  imageUrl: string | null;
}

interface BagState {
  items: BagItem[];
  drawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  addItem: (item: Omit<BagItem, 'qty'>, qty?: number) => void;
  setQty: (variantId: number, qty: number) => void;
  removeItem: (variantId: number) => void;
  clear: () => void;
}

const STORAGE_KEY = 'kens_shop_bag';

function loadItems(): BagItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveItems(items: BagItem[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // ignore quota errors
  }
}

export const useBag = create<BagState>((set) => ({
  items: loadItems(),
  drawerOpen: false,
  openDrawer: () => set({ drawerOpen: true }),
  closeDrawer: () => set({ drawerOpen: false }),

  addItem: (incoming, qty = 1) =>
    set((state) => {
      const existing = state.items.find((i) => i.variantId === incoming.variantId);
      let next: BagItem[];
      if (existing) {
        const clamped = Math.min(incoming.maxAvailable, existing.qty + qty);
        next = state.items.map((i) =>
          i.variantId === incoming.variantId
            ? { ...i, ...incoming, qty: Math.max(1, clamped) }
            : i
        );
      } else {
        next = [
          ...state.items,
          { ...incoming, qty: Math.max(1, Math.min(incoming.maxAvailable, qty)) },
        ];
      }
      saveItems(next);
      return { items: next, drawerOpen: true };
    }),

  setQty: (variantId, qty) =>
    set((state) => {
      const next =
        qty <= 0
          ? state.items.filter((i) => i.variantId !== variantId)
          : state.items.map((i) =>
              i.variantId === variantId
                ? { ...i, qty: Math.min(i.maxAvailable, qty) }
                : i
            );
      saveItems(next);
      return { items: next };
    }),

  removeItem: (variantId) =>
    set((state) => {
      const next = state.items.filter((i) => i.variantId !== variantId);
      saveItems(next);
      return { items: next };
    }),

  clear: () => {
    saveItems([]);
    set({ items: [] });
  },
}));
