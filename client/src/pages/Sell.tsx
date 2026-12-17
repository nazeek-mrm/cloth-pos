import { type FormEvent, useEffect, useRef, useState } from 'react';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, errMsg } from '../lib/api';
import { centsToLKR, lkrToCents, variantLabel } from '../lib/format';
import { formatLKR } from '../lib/money';
import type { CustomerLite, Named, Paginated, PosVariant, SaleDetail, ShiftCurrent } from '../lib/types';
import { btnOutline, btnPrimary, inputCls, labelCls } from '../lib/ui';
import { type CartLine, cartTotals, useCart } from '../store/cart';
import { Icon } from '../components/Icon';
import { Receipt } from '../components/Receipt';
import { ErrorBox, Modal } from '../components/ui';

/* ---------- open shift ---------- */
function OpenShift() {
  const qc = useQueryClient();
  const [cash, setCash] = useState('');
  const [error, setError] = useState('');
  const open = useMutation({
    mutationFn: () => api.post('/shifts/open', { opening_cash: lkrToCents(cash) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['shift'] }),
    onError: (e) => setError(errMsg(e)),
  });

  return (
    <div className="mx-auto mt-10 max-w-md card p-6">
      <h1 className="font-serif text-2xl font-semibold text-wine">Open your shift</h1>
      <p className="mt-1 text-sm text-mauve">Count the cash in the drawer and enter it to start selling.</p>
      <form
        className="mt-5"
        onSubmit={(e: FormEvent) => {
          e.preventDefault();
          setError('');
          open.mutate();
        }}
      >
        <ErrorBox message={error} />
        <label className={labelCls}>Opening cash (LKR)</label>
        <input className={inputCls} inputMode="decimal" value={cash} onChange={(e) => setCash(e.target.value)} autoFocus />
        <button className={`${btnPrimary} mt-4 w-full`} disabled={open.isPending}>
          Start shift
        </button>
      </form>
    </div>
  );
}

/* ---------- customer picker ---------- */
function CustomerPicker({ onClose }: { onClose: () => void }) {
  const setCustomer = useCart((s) => s.setCustomer);
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');

  const list = useQuery({
    queryKey: ['customer-pick', search],
    queryFn: async () => (await api.get<Paginated<CustomerLite>>('/customers', { params: { search: search || undefined } })).data,
  });

  const create = useMutation({
    mutationFn: async () => (await api.post<CustomerLite>('/customers', { name, phone: phone || null })).data,
    onSuccess: (c) => {
      qc.invalidateQueries({ queryKey: ['customers'] });
      setCustomer({ ...c, points: c.points ?? 0 });
      onClose();
    },
    onError: (e) => setError(errMsg(e)),
  });

  return (
    <Modal title="Customer" onClose={onClose}>
      <input className={inputCls} placeholder="Search name or phone" value={search} onChange={(e) => setSearch(e.target.value)} autoFocus />
      <ul className="mt-3 max-h-52 divide-y divide-rose/40 overflow-y-auto rounded-lg border border-rose/50 bg-white">
        {list.data?.data.length === 0 && <li className="p-3 text-sm text-mauve">No customer found.</li>}
        {list.data?.data.map((c) => (
          <li key={c.id}>
            <button
              className="flex w-full items-center justify-between px-3 py-2.5 text-left hover:bg-cream"
              onClick={() => {
                setCustomer(c);
                onClose();
              }}
            >
              <span>
                <span className="block font-medium text-wine">{c.name}</span>
                <span className="text-xs text-mauve">{c.phone ?? 'No phone'}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>

      <h3 className="mt-5 font-serif text-lg font-semibold text-wine">New customer</h3>
      <ErrorBox message={error} />
      <div className="mt-2 grid gap-2 sm:grid-cols-2">
        <input className={inputCls} placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} />
        <input className={inputCls} placeholder="Phone" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} />
      </div>
      <button
        className={`${btnOutline} mt-3`}
        disabled={!name.trim() || create.isPending}
        onClick={() => {
          setError('');
          create.mutate();
        }}
      >
        <Icon name="plus" className="h-4 w-4" /> Add and select
      </button>
    </Modal>
  );
}

/* ---------- held bills ---------- */
interface HeldRow { id: number; customer: string | null; total: number; note: string | null; created_at: string }

function HeldBills({ onClose }: { onClose: () => void }) {
  const qc = useQueryClient();
  const cart = useCart();
  const [error, setError] = useState('');
  const list = useQuery({ queryKey: ['held'], queryFn: async () => (await api.get<HeldRow[]>('/sales/held')).data });

  const recall = async (id: number) => {
    try {
      if (cart.lines.length > 0 && !window.confirm('Replace the current cart with this held bill?')) return;
      const { data } = await api.get(`/sales/held/${id}`);
      const lines: CartLine[] = data.items.map((i: any) => ({
        variantId: i.variant_id, name: i.name, size: i.size, color: i.color, sku: i.sku,
        price: i.price, qty: Math.max(1, Math.min(i.qty, i.stock || 1)), discount: i.discount, stock: i.stock,
      }));
      const lineDisc = lines.reduce((a, l) => a + l.discount, 0);
      cart.load({ lines, customer: data.customer, billDiscount: Math.max(0, data.discount - lineDisc), heldId: id });
      onClose();
    } catch (e) {
      setError(errMsg(e));
    }
  };

  const discard = async (id: number) => {
    if (!window.confirm('Discard this held bill?')) return;
    try {
      await api.delete(`/sales/held/${id}`);
      qc.invalidateQueries({ queryKey: ['held'] });
    } catch (e) {
      setError(errMsg(e));
    }
  };

  return (
    <Modal title="Held bills" onClose={onClose}>
      <ErrorBox message={error} />
      {list.data?.length === 0 && <p className="text-sm text-mauve">No held bills.</p>}
      <ul className="divide-y divide-rose/40">
        {list.data?.map((h) => (
          <li key={h.id} className="flex items-center justify-between gap-3 py-3">
            <div className="min-w-0">
              <div className="truncate font-medium text-wine">{h.note || `Held bill #${h.id}`}</div>
              <div className="text-xs text-mauve">{h.customer ?? 'No customer'} · {formatLKR(h.total)}</div>
            </div>
            <div className="flex shrink-0 gap-2">
              <button className={btnPrimary} onClick={() => recall(h.id)}>Recall</button>
              <button className="rounded-lg p-2 text-mauve hover:bg-cream" onClick={() => discard(h.id)} aria-label="Discard">
                <Icon name="trash" className="h-4 w-4" />
              </button>
            </div>
          </li>
        ))}
      </ul>
    </Modal>
  );
}

/* ---------- payment ---------- */
type PayMode = 'cash' | 'card' | 'bank' | 'split';

function PayModal({ onClose, onDone }: { onClose: () => void; onDone: (s: SaleDetail) => void }) {
  const cart = useCart();
  const t = cartTotals(cart);
  const [mode, setMode] = useState<PayMode>('cash');
  const [cash, setCash] = useState(centsToLKR(t.total));
  const [card, setCard] = useState('');
  const [bank, setBank] = useState('');
  const [error, setError] = useState('');

  const payments =
    mode === 'card'
      ? [{ method: 'card', amount: t.total }]
      : mode === 'bank'
      ? [{ method: 'bank', amount: t.total }]
      : mode === 'cash'
      ? [{ method: 'cash', amount: lkrToCents(cash) }]
      : [
          { method: 'cash', amount: lkrToCents(cash) },
          { method: 'card', amount: lkrToCents(card) },
          { method: 'bank', amount: lkrToCents(bank) },
        ];

  const tendered = payments.reduce((sum, p) => sum + p.amount, 0);
  const change = Math.max(0, tendered - t.total);
  const short = Math.max(0, t.total - tendered);

  const selectMode = (next: PayMode) => {
    setMode(next);
    setError('');
    if (next === 'cash') {
      setCash(centsToLKR(t.total));
      setCard('');
      setBank('');
    } else if (next === 'split') {
      setCash('');
      setCard('');
      setBank('');
    }
  };

  const resetAmounts = () => {
    setCash('');
    setCard('');
    setBank('');
    setError('');
  };

  const pay = useMutation({
    mutationFn: async () =>
      (
        await api.post<SaleDetail>('/sales', {
          customer_id: cart.customer?.id ?? null,
          hold_id: cart.heldId,
          items: cart.lines.map((l) => ({ variant_id: l.variantId, qty: l.qty, discount: l.discount })),
          bill_discount: cart.billDiscount,
          points_used: 0,
          payments: payments.filter((p) => p.amount > 0),
        })
      ).data,
    onSuccess: onDone,
    onError: (e) => setError(errMsg(e)),
  });

  const amountInput = (label: string, v: string, set: (s: string) => void, showExact?: boolean) => (
    <div>
      <label className={labelCls}>{label}</label>
      <div className="flex gap-2">
        <div className="relative flex-1">
          <input
            className={`${inputCls} ${v ? 'pr-9' : ''}`}
            inputMode="decimal"
            placeholder="0.00"
            value={v}
            onChange={(e) => set(e.target.value)}
          />
          {v && (
            <button
              type="button"
              onClick={() => set('')}
              aria-label={`Clear ${label}`}
              className="absolute inset-y-0 right-2.5 flex items-center px-1 text-mauve hover:text-wine"
            >
              <Icon name="close" className="h-4 w-4" />
            </button>
          )}
        </div>
        {showExact && (
          <button type="button" className={btnOutline} onClick={() => set(centsToLKR(t.total))}>
            Exact
          </button>
        )}
      </div>
    </div>
  );

  return (
    <Modal title="Payment" onClose={onClose}>
      <div className="rounded-xl bg-wine p-4 text-center text-cream">
        <div className="text-xs uppercase tracking-widest text-rose">Amount due</div>
        <div className="font-sans text-3xl font-bold tabular-nums">{formatLKR(t.total)}</div>
      </div>

      <ErrorBox message={error} />

      {/* Simple method tabs */}
      <div className="mt-4 grid grid-cols-4 gap-2">
        {(
          [
            ['cash', 'Cash'],
            ['card', 'Card'],
            ['bank', 'Bank'],
            ['split', 'Split'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => selectMode(id)}
            className={`rounded-xl py-2.5 text-sm font-semibold transition ${
              mode === id
                ? 'bg-wine text-cream shadow-sm'
                : 'border border-rose bg-white text-wine hover:bg-cream'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {mode === 'cash' && (
        <div className="mt-4 space-y-3">
          {amountInput('Cash received (LKR)', cash, setCash, true)}
          <div className="flex justify-between rounded-xl border border-rose/60 bg-white px-4 py-3 text-sm">
            <span className="text-mauve">{short > 0 ? 'Still due' : 'Change to return'}</span>
            <span className="num font-semibold text-wine">{formatLKR(short > 0 ? short : change)}</span>
          </div>
        </div>
      )}

      {(mode === 'card' || mode === 'bank') && (
        <div className="mt-4 rounded-xl border border-rose/60 bg-white px-4 py-3.5 text-center text-sm text-wine">
          Charging <b className="num">{formatLKR(t.total)}</b> by{' '}
          <b>{mode === 'card' ? 'Card' : 'Bank transfer'}</b>.
        </div>
      )}

      {mode === 'split' && (
        <div className="mt-4 space-y-3">
          {amountInput('Cash (LKR)', cash, setCash)}
          {amountInput('Card (LKR)', card, setCard)}
          {amountInput('Bank transfer (LKR)', bank, setBank)}
          <div className="flex items-center justify-between rounded-xl border border-rose/60 bg-white px-4 py-2.5 text-sm">
            <span className="text-mauve">{short > 0 ? `Still due ${formatLKR(short)}` : `Change ${formatLKR(change)}`}</span>
            {(cash || card || bank) && (
              <button type="button" onClick={resetAmounts} className="text-xs font-semibold text-wine underline">
                Reset
              </button>
            )}
          </div>
        </div>
      )}

      <button
        className={`${btnPrimary} mt-4 w-full py-3 text-base`}
        disabled={pay.isPending || (short > 0 && t.total > 0)}
        onClick={() => {
          setError('');
          pay.mutate();
        }}
      >
        {pay.isPending ? 'Saving...' : 'Complete sale'}
      </button>
    </Modal>
  );
}

/* ---------- cart panel ---------- */
function CartPanel(props: {
  onPay: () => void;
  onHold: () => void;
  onCustomer: () => void;
  onHeld: () => void;
  heldCount: number;
  holding: boolean;
}) {
  const cart = useCart();
  const t = cartTotals(cart);
  const c = cart.customer;

  return (
    <div className="flex flex-col card">
      <div className="flex items-center justify-between border-b border-rose/50 px-4 py-3">
        <h2 className="font-serif text-xl font-semibold text-wine">Cart ({t.count})</h2>
        <div className="flex gap-1">
          <button className="rounded-lg px-2 py-1 text-sm text-mauve hover:bg-cream" onClick={props.onHeld}>
            Held ({props.heldCount})
          </button>
          {cart.lines.length > 0 && (
            <button
              className="rounded-lg px-2 py-1 text-sm text-mauve hover:bg-cream"
              onClick={() => window.confirm('Clear the cart?') && cart.clear()}
            >
              Clear
            </button>
          )}
        </div>
      </div>

      <div className="max-h-[42vh] min-h-24 divide-y divide-rose/40 overflow-y-auto lg:max-h-[46vh]">
        {cart.lines.length === 0 && <p className="p-6 text-center text-sm text-mauve">Scan or tap an item to start.</p>}
        {cart.lines.map((l) => (
          <div key={l.variantId} className="p-3">
            <div className="flex justify-between gap-2">
              <div className="min-w-0">
                <div className="truncate text-sm font-medium text-wine">{l.name}</div>
                <div className="text-xs text-mauve">{variantLabel(l.size, l.color)} · {formatLKR(l.price)}</div>
              </div>
              <div className="text-sm font-medium text-wine">{formatLKR(l.price * l.qty - l.discount)}</div>
            </div>
            <div className="mt-2 flex items-center gap-2">
              <button className="rounded-lg border border-rose p-1.5 text-wine hover:bg-cream" onClick={() => cart.setQty(l.variantId, l.qty - 1)} aria-label="Less">
                <Icon name="minus" className="h-4 w-4" />
              </button>
              <input
                className="w-12 rounded-lg border border-rose py-1 text-center text-sm outline-none focus:border-wine"
                inputMode="numeric"
                value={l.qty}
                onChange={(e) => cart.setQty(l.variantId, parseInt(e.target.value) || 1)}
              />
              <button className="rounded-lg border border-rose p-1.5 text-wine hover:bg-cream" onClick={() => cart.setQty(l.variantId, l.qty + 1)} aria-label="More">
                <Icon name="plus" className="h-4 w-4" />
              </button>
              <input
                className="ml-auto w-24 rounded-lg border border-rose px-2 py-1 text-right text-xs outline-none focus:border-wine"
                placeholder="Discount"
                inputMode="decimal"
                value={l.discount ? centsToLKR(l.discount) : ''}
                onChange={(e) => cart.setDiscount(l.variantId, lkrToCents(e.target.value))}
              />
              <button className="rounded-lg p-1.5 text-mauve hover:bg-cream" onClick={() => cart.remove(l.variantId)} aria-label="Remove">
                <Icon name="trash" className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="space-y-2 border-t border-rose/50 p-4 text-sm">
        <button className="flex w-full items-center justify-between rounded-lg border border-dashed border-rose px-3 py-2 text-left hover:bg-cream" onClick={props.onCustomer}>
          <span className="flex items-center gap-2 text-wine">
            <Icon name="user" className="h-4 w-4" />
            {c ? c.name : 'Add customer'}
          </span>
          {c && (
            <span
              className="text-xs text-mauve underline"
              onClick={(e) => {
                e.stopPropagation();
                cart.setCustomer(null);
              }}
            >
              remove
            </span>
          )}
        </button>

        <div className="flex items-center justify-between gap-2">
          <span className="text-mauve">Bill discount (LKR)</span>
          <input
            className="w-24 rounded-lg border border-rose px-2 py-1 text-right text-sm outline-none focus:border-wine"
            inputMode="decimal"
            value={cart.billDiscount ? centsToLKR(cart.billDiscount) : ''}
            onChange={(e) => cart.setBillDiscount(lkrToCents(e.target.value))}
          />
        </div>

        <div className="flex justify-between text-mauve"><span>Subtotal</span><span>{formatLKR(t.gross)}</span></div>
        {t.gross - t.total > 0 && (
          <div className="flex justify-between text-mauve"><span>Discounts</span><span>-{formatLKR(t.gross - t.total)}</span></div>
        )}
        <div className="flex justify-between font-sans text-2xl font-bold tabular-nums text-wine"><span>Total</span><span>{formatLKR(t.total)}</span></div>

        <div className="grid grid-cols-[1fr_2fr] gap-2 pt-1">
          <button className={btnOutline} disabled={cart.lines.length === 0 || props.holding} onClick={props.onHold}>
            <Icon name="pause" className="h-4 w-4" /> Hold
          </button>
          <button className={`${btnPrimary} py-3 text-base`} disabled={cart.lines.length === 0} onClick={props.onPay}>
            Pay
          </button>
        </div>
      </div>
    </div>
  );
}

/* ---------- counter ---------- */
function Counter() {
  const qc = useQueryClient();
  const cart = useCart();
  const t = cartTotals(cart);
  const inputRef = useRef<HTMLInputElement>(null);

  const [search, setSearch] = useState('');
  const [q, setQ] = useState('');
  const [category, setCategory] = useState('');
  const [notice, setNotice] = useState('');
  const [showCart, setShowCart] = useState(false);
  const [modal, setModal] = useState<'pay' | 'customer' | 'held' | null>(null);
  const [receipt, setReceipt] = useState<SaleDetail | null>(null);

  useEffect(() => {
    const id = setTimeout(() => setQ(search), 250);
    return () => clearTimeout(id);
  }, [search]);

  const categories = useQuery({ queryKey: ['pos-categories'], queryFn: async () => (await api.get<Named[]>('/pos/categories')).data });
  const held = useQuery({ queryKey: ['held'], queryFn: async () => (await api.get<unknown[]>('/sales/held')).data });
  const items = useQuery({
    queryKey: ['pos-variants', q, category],
    queryFn: async () =>
      (await api.get<PosVariant[]>('/pos/variants', { params: { search: q || undefined, category_id: category || undefined } })).data,
    placeholderData: keepPreviousData,
  });

  const addVariant = (v: PosVariant) => {
    const err = cart.add({
      variantId: v.id, name: v.product_name, size: v.size, color: v.color, sku: v.sku, price: v.sell_price, stock: v.stock,
    });
    setNotice(err ?? '');
    inputRef.current?.focus();
  };

  // Enter key: a barcode scanner types the code and presses Enter
  const onEnter = async () => {
    const code = search.trim();
    if (!code) return;
    if (/^\d{8,14}$/.test(code)) {
      const { data } = await api.get<PosVariant[]>('/pos/variants', { params: { barcode: code } });
      if (data[0]) addVariant(data[0]);
      else setNotice(`No item with barcode ${code}.`);
      setSearch('');
      return;
    }
    if (items.data?.length === 1) {
      addVariant(items.data[0]);
      setSearch('');
    }
  };

  const hold = useMutation({
    mutationFn: async () => {
      const note = window.prompt('Name or note for this held bill (optional):') ?? '';
      if (cart.heldId) await api.delete(`/sales/held/${cart.heldId}`).catch(() => undefined);
      await api.post('/sales/hold', {
        customer_id: cart.customer?.id ?? null,
        items: cart.lines.map((l) => ({ variant_id: l.variantId, qty: l.qty, discount: l.discount })),
        bill_discount: cart.billDiscount,
        note: note || null,
      });
    },
    onSuccess: () => {
      cart.clear();
      qc.invalidateQueries({ queryKey: ['held'] });
      setShowCart(false);
    },
    onError: (e) => setNotice(errMsg(e)),
  });

  const done = (sale: SaleDetail) => {
    cart.clear();
    setModal(null);
    setShowCart(false);
    setReceipt(sale);
    qc.invalidateQueries({ queryKey: ['pos-variants'] });
    qc.invalidateQueries({ queryKey: ['shift'] });
    qc.invalidateQueries({ queryKey: ['held'] });
    qc.invalidateQueries({ queryKey: ['dashboard'] });
  };

  const panel = (
    <CartPanel
      onPay={() => setModal('pay')}
      onHold={() => hold.mutate()}
      onCustomer={() => setModal('customer')}
      onHeld={() => setModal('held')}
      heldCount={held.data?.length ?? 0}
      holding={hold.isPending}
    />
  );

  return (
    <div className="pb-20 lg:pb-0">
      <div className="grid gap-5 lg:h-[calc(100vh-7.5rem)] lg:grid-cols-[1fr_390px] lg:overflow-hidden">
        {/* products (independent scroll) */}
        <div className="flex flex-col lg:h-full lg:min-h-0">
          <div className="shrink-0">
            <div className="relative">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-mauve">
                <Icon name="search" className="h-4 w-4" />
              </span>
              <input
                ref={inputRef}
                autoFocus
                className={`${inputCls} py-3 pl-9 text-base`}
                placeholder="Scan barcode or search name / SKU"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && onEnter()}
              />
            </div>

            <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
              {[{ id: '', name: 'All' }, ...(categories.data ?? [])].map((c) => (
                <button
                  key={c.id}
                  onClick={() => setCategory(String(c.id))}
                  className={`whitespace-nowrap rounded-full border px-4 py-1.5 text-sm transition ${
                    category === String(c.id) ? 'border-wine bg-wine text-cream' : 'border-rose text-wine hover:bg-cream'
                  }`}
                >
                  {c.name}
                </button>
              ))}
            </div>

            {notice && <div className="mt-3 rounded-lg border border-rose bg-cream px-3 py-2 text-sm text-wine">{notice}</div>}
          </div>

          <div className="mt-4 lg:flex-1 lg:overflow-y-auto lg:pr-2 lg:pb-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {items.data?.length === 0 && <p className="col-span-full py-10 text-center text-mauve">No items found.</p>}
              {Object.values(
                (items.data ?? []).reduce<Record<number, ProductGroup>>((acc, v) => {
                  if (!acc[v.product_id]) {
                    acc[v.product_id] = {
                      product_id: v.product_id,
                      product_name: v.product_name,
                      category_name: v.category_name,
                      image_url: v.image_url,
                      variants: [],
                    };
                  }
                  acc[v.product_id].variants.push(v);
                  return acc;
                }, {})
              ).map((group) => (
                <ProductCard key={group.product_id} group={group} onAdd={addVariant} />
              ))}
            </div>
          </div>
        </div>

        {/* desktop cart (independent scroll) */}
        <div className="hidden lg:block lg:h-full lg:min-h-0 lg:overflow-y-auto lg:pr-1">
          {panel}
        </div>
      </div>

      {/* mobile cart */}
      {showCart && (
        <div className="fixed inset-0 z-40 overflow-y-auto bg-paper p-4 lg:hidden">
          <button className={`${btnOutline} mb-3`} onClick={() => setShowCart(false)}>
            <Icon name="close" className="h-4 w-4" /> Back to items
          </button>
          {panel}
        </div>
      )}
      {!showCart && cart.lines.length > 0 && (
        <button
          onClick={() => setShowCart(true)}
          className="fixed inset-x-4 bottom-4 z-30 flex items-center justify-between rounded-xl bg-wine px-5 py-3.5 text-cream shadow-lg lg:hidden"
        >
          <span className="flex items-center gap-2"><Icon name="cart" /> {t.count} items</span>
          <span className="font-sans text-lg font-bold tabular-nums">{formatLKR(t.total)}</span>
        </button>
      )}

      {modal === 'pay' && <PayModal onClose={() => setModal(null)} onDone={done} />}
      {modal === 'customer' && <CustomerPicker onClose={() => setModal(null)} />}
      {modal === 'held' && <HeldBills onClose={() => setModal(null)} />}

      {receipt && (
        <Modal title="Sale complete" onClose={() => setReceipt(null)}>
          <Receipt sale={receipt} />
          <div className="mt-4 flex gap-2">
            <button className={`${btnPrimary} flex-1`} onClick={() => window.print()}>
              <Icon name="printer" className="h-4 w-4" /> Print receipt
            </button>
            <button className={`${btnOutline} flex-1`} onClick={() => setReceipt(null)}>
              New sale
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}

const COLOR_HEX: Record<string, string> = {
  white: '#FFFFFF',
  'sky blue': '#7DD3FC',
  navy: '#1E3A5F',
  khaki: '#C3B091',
  black: '#1F1F23',
  indigo: '#2E3B6E',
  brown: '#7B4B2A',
  red: '#DC2626',
  blue: '#2563EB',
  green: '#16A34A',
  gray: '#9CA3AF',
  grey: '#9CA3AF',
  beige: '#E6D7B9',
};

interface ProductGroup {
  product_id: number;
  product_name: string;
  category_name: string | null | undefined;
  image_url: string | null | undefined;
  variants: PosVariant[];
}

function ProductCard({ group, onAdd }: { group: ProductGroup; onAdd: (v: PosVariant) => void }) {
  const colors = Array.from(new Set(group.variants.map((v) => v.color ?? 'Standard')));
  const [selectedColor, setSelectedColor] = useState(colors[0] ?? 'Standard');

  const activeColor = colors.includes(selectedColor) ? selectedColor : (colors[0] ?? 'Standard');
  const colorVariants = group.variants.filter((v) => (v.color ?? 'Standard') === activeColor);
  const activeImage = colorVariants.find((v) => v.image_url)?.image_url ?? group.image_url;

  const totalStock = colorVariants.reduce((sum, v) => sum + v.stock, 0);
  const prices = colorVariants.map((v) => v.sell_price);
  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);
  const priceText = minPrice === maxPrice ? formatLKR(minPrice) : `${formatLKR(minPrice)} – ${formatLKR(maxPrice)}`;

  return (
    <div className="group flex flex-col overflow-hidden card transition-all duration-200 hover:-translate-y-0.5 hover:border-wine/60 hover:shadow-lg">
      {/* Product Studio Image */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#EFEFEA] p-2">
        {activeImage ? (
          <img
            key={activeImage}
            src={activeImage}
            alt={`${group.product_name} - ${activeColor}`}
            className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-cream via-rose/30 to-mauve/20 text-wine/40">
            <svg className="h-12 w-12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M12 6a2 2 0 1 0-2-2c0 1.5 2 2 2 3.5L3 14.5A1.5 1.5 0 0 0 4 17h16a1.5 1.5 0 0 0 1-2.5L12 7.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
        )}

        {group.category_name && (
          <span className="absolute left-2.5 top-2.5 rounded-full bg-white/90 px-2.5 py-0.5 text-[11px] font-semibold text-wine shadow-xs backdrop-blur-xs">
            {group.category_name}
          </span>
        )}
        <span className="absolute right-2.5 top-2.5 rounded-full bg-wine/90 px-2.5 py-0.5 text-[11px] font-semibold text-cream shadow-xs backdrop-blur-xs">
          {totalStock <= 0 ? 'Out of stock' : `${totalStock} in stock`}
        </span>
      </div>

      {/* Product Details, Color Swatches & Size Chips */}
      <div className="flex flex-1 flex-col justify-between p-3.5">
        <div>
          <h3 className="line-clamp-1 text-sm font-semibold text-wine">{group.product_name}</h3>
          <div className="mt-0.5 font-sans text-base font-bold tabular-nums text-wine">{priceText}</div>

          {/* Color Selector */}
          {colors.some((c) => c !== 'Standard') && (
            <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
              {colors.map((color) => {
                const isSelected = color === activeColor;
                const swatch = COLOR_HEX[color.toLowerCase()];
                return (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setSelectedColor(color)}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium transition ${
                      isSelected
                        ? 'border-wine bg-wine text-cream shadow-xs'
                        : 'border-rose/70 bg-paper/70 text-wine hover:border-wine'
                    }`}
                  >
                    {swatch && (
                      <span
                        className="h-2.5 w-2.5 rounded-full border border-black/20"
                        style={{ backgroundColor: swatch }}
                      />
                    )}
                    <span>{color}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Size / Quick-Add Buttons for Selected Color */}
        <div className="mt-3 flex flex-wrap gap-1.5 border-t border-rose/30 pt-2.5">
          {colorVariants.map((v) => {
            const label = v.size || 'Add to cart';
            return (
              <button
                key={v.id}
                type="button"
                onClick={() => onAdd(v)}
                disabled={v.stock <= 0}
                title={`${v.color ?? ''} ${v.size ?? ''} — ${v.stock} left`.trim()}
                className="inline-flex items-center gap-1 rounded-lg border border-rose/80 bg-paper/60 px-2.5 py-1 text-[11px] font-semibold text-wine transition hover:border-wine hover:bg-wine hover:text-cream active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <span>{label}</span>
                <span className="font-normal opacity-70">({v.stock})</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default function Sell() {
  const shift = useQuery({
    queryKey: ['shift'],
    queryFn: async () => (await api.get<ShiftCurrent>('/shifts/current')).data,
  });

  if (shift.isLoading) return <p className="text-mauve">Loading...</p>;
  if (!shift.data?.shift) return <OpenShift />;
  return <Counter />;
}
