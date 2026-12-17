import { useEffect, useState } from 'react';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, errMsg } from '../lib/api';
import { fmtDateTime, variantLabel } from '../lib/format';
import { formatLKR } from '../lib/money';
import type { Paginated } from '../lib/types';
import { btnGold, btnOutline, btnPrimary, inputCls, labelCls } from '../lib/ui';
import { Icon } from '../components/Icon';
import { Badge, EmptyState, ErrorBox, Modal, PageHeader, Pager, Tabs, td, th } from '../components/ui';

type OrderStatus = 'pending' | 'confirmed' | 'packed' | 'shipped' | 'completed' | 'cancelled';

interface OrderItemRow {
  id: number;
  product_name: string;
  size: string | null;
  color: string | null;
  sku: string | null;
  qty: number;
  unit_price: number;
  line_total: number;
}

interface OrderRow {
  id: number;
  order_no: string;
  name: string;
  phone: string;
  email: string | null;
  address: string;
  city: string;
  note: string | null;
  status: OrderStatus;
  payment_method: 'cod' | 'bank';
  payment_status: 'unpaid' | 'paid';
  subtotal: number;
  shipping_fee: number;
  total: number;
  cancel_reason: string | null;
  created_at: string;
  items_count?: number;
  items?: OrderItemRow[];
  sale?: { id: number; invoice_no: string } | null;
}

const NEXT_STEPS: Record<OrderStatus, { to: OrderStatus; label: string }[]> = {
  pending: [{ to: 'confirmed', label: 'Confirm order' }],
  confirmed: [{ to: 'packed', label: 'Mark packed' }],
  packed: [
    { to: 'shipped', label: 'Mark shipped' },
    { to: 'completed', label: 'Collected in shop (Complete)' },
  ],
  shipped: [{ to: 'completed', label: 'Delivered & paid (Complete)' }],
  completed: [],
  cancelled: [],
};

function statusTone(s: OrderStatus): 'ok' | 'warn' | 'muted' | 'bad' {
  if (s === 'completed') return 'ok';
  if (s === 'cancelled') return 'bad';
  if (s === 'pending') return 'warn';
  return 'muted';
}

function OrderDetailModal({ orderId, onClose }: { orderId: number; onClose: () => void }) {
  const qc = useQueryClient();
  const [cancelMode, setCancelMode] = useState(false);
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');

  const detail = useQuery({
    queryKey: ['order', orderId],
    queryFn: async () => (await api.get<OrderRow>(`/orders/${orderId}`)).data,
  });

  const refreshAll = () => {
    qc.invalidateQueries({ queryKey: ['order', orderId] });
    qc.invalidateQueries({ queryKey: ['orders'] });
    qc.invalidateQueries({ queryKey: ['inventory'] });
    qc.invalidateQueries({ queryKey: ['dashboard'] });
  };

  const markPaid = useMutation({
    mutationFn: () => api.post(`/orders/${orderId}/paid`),
    onSuccess: () => {
      setError('');
      refreshAll();
    },
    onError: (e) => setError(errMsg(e)),
  });

  const changeStatus = useMutation({
    mutationFn: (payload: { status: OrderStatus; reason?: string }) =>
      api.post(`/orders/${orderId}/status`, payload),
    onSuccess: () => {
      setError('');
      setCancelMode(false);
      setReason('');
      refreshAll();
    },
    onError: (e) => setError(errMsg(e)),
  });

  const o = detail.data;

  return (
    <Modal title={o ? `Order ${o.order_no}` : 'Loading order...'} onClose={onClose} wide>
      {!o ? (
        <p className="text-sm text-mauve">Loading order details...</p>
      ) : (
        <div className="space-y-5">
          <ErrorBox message={error} />

          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-rose/60 bg-white p-4">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone={statusTone(o.status)}>{o.status}</Badge>
              <Badge tone={o.payment_status === 'paid' ? 'ok' : 'warn'}>
                {o.payment_method === 'bank' ? 'Bank transfer' : 'Cash on delivery'} · {o.payment_status}
              </Badge>
              {o.sale?.invoice_no && <Badge tone="ok">Bill {o.sale.invoice_no}</Badge>}
            </div>
            <div className="text-xs text-mauve">Placed {fmtDateTime(o.created_at)}</div>
          </div>

          <div className="grid gap-4 rounded-2xl border border-rose/60 bg-white p-4 text-sm sm:grid-cols-2">
            <div>
              <div className={labelCls}>Customer</div>
              <div className="font-semibold text-wine">{o.name}</div>
              <div className="text-mauve">{o.phone}</div>
              {o.email && <div className="text-mauve">{o.email}</div>}
            </div>
            <div>
              <div className={labelCls}>Delivery Address</div>
              <div className="text-wine">{o.address}</div>
              <div className="font-medium text-wine">{o.city}</div>
              {o.note && <div className="mt-1 text-xs italic text-mauve">Note: {o.note}</div>}
            </div>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-rose/60 bg-white">
            <table className="w-full">
              <thead className="border-b border-rose/50 bg-cream/60">
                <tr>
                  <th className={th}>Item</th>
                  <th className={th}>Qty</th>
                  <th className={th}>Price</th>
                  <th className={`${th} text-right`}>Line Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-rose/30">
                {(o.items ?? []).map((it) => (
                  <tr key={it.id}>
                    <td className={td}>
                      <div className="font-medium text-wine">{it.product_name}</div>
                      <div className="text-xs text-mauve">
                        {variantLabel(it.size, it.color) || 'Standard'} {it.sku ? `· ${it.sku}` : ''}
                      </div>
                    </td>
                    <td className={`${td} num`}>{it.qty}</td>
                    <td className={`${td} num`}>{formatLKR(it.unit_price)}</td>
                    <td className={`${td} num text-right font-semibold text-wine`}>{formatLKR(it.line_total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="ml-auto max-w-xs space-y-1.5 text-sm">
            <div className="flex justify-between text-mauve">
              <span>Subtotal</span>
              <span className="num">{formatLKR(o.subtotal)}</span>
            </div>
            <div className="flex justify-between text-mauve">
              <span>Delivery</span>
              <span className="num">{o.shipping_fee === 0 ? 'Free' : formatLKR(o.shipping_fee)}</span>
            </div>
            <div className="flex justify-between border-t border-rose/60 pt-2 font-serif text-lg font-semibold text-wine">
              <span>Total</span>
              <span className="num">{formatLKR(o.total)}</span>
            </div>
          </div>

          {o.cancel_reason && (
            <div className="rounded-xl border border-rose bg-white p-3 text-sm text-wine">
              <b>Cancellation reason:</b> {o.cancel_reason}
            </div>
          )}

          {o.status !== 'completed' && o.status !== 'cancelled' && (
            <div className="space-y-3 border-t border-rose/50 pt-4">
              <div className="flex flex-wrap items-center gap-2.5">
                {o.payment_method === 'bank' && o.payment_status !== 'paid' && (
                  <button
                    type="button"
                    className={btnGold}
                    disabled={markPaid.isPending}
                    onClick={() => markPaid.mutate()}
                  >
                    <Icon name="check" className="h-4 w-4" /> Mark bank transfer received
                  </button>
                )}

                {NEXT_STEPS[o.status].map((step) => (
                  <button
                    key={step.to}
                    type="button"
                    className={btnPrimary}
                    disabled={changeStatus.isPending}
                    onClick={() => changeStatus.mutate({ status: step.to })}
                  >
                    {step.label}
                  </button>
                ))}

                {!cancelMode && (
                  <button type="button" className={btnOutline} onClick={() => setCancelMode(true)}>
                    Cancel order
                  </button>
                )}
              </div>

              {cancelMode && (
                <div className="rounded-2xl border border-rose bg-white p-4">
                  <label className={labelCls}>Reason for cancellation (releases reserved stock)</label>
                  <input
                    className={inputCls}
                    placeholder="Customer cancelled, unreachable, etc."
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    autoFocus
                  />
                  <div className="mt-3 flex gap-2">
                    <button
                      type="button"
                      className={btnPrimary}
                      disabled={!reason.trim() || changeStatus.isPending}
                      onClick={() => changeStatus.mutate({ status: 'cancelled', reason: reason.trim() })}
                    >
                      Confirm cancellation
                    </button>
                    <button type="button" className={btnOutline} onClick={() => setCancelMode(false)}>
                      Keep order
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </Modal>
  );
}

export default function OnlineOrders() {
  const [status, setStatus] = useState<'all' | OrderStatus>('all');
  const [search, setSearch] = useState('');
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const [openId, setOpenId] = useState<number | null>(null);

  useEffect(() => {
    const id = setTimeout(() => {
      setQ(search);
      setPage(1);
    }, 300);
    return () => clearTimeout(id);
  }, [search]);

  const list = useQuery({
    queryKey: ['orders', status, q, page],
    queryFn: async () =>
      (
        await api.get<Paginated<OrderRow>>('/orders', {
          params: {
            status: status === 'all' ? undefined : status,
            search: q || undefined,
            page,
          },
        })
      ).data,
    placeholderData: keepPreviousData,
  });

  return (
    <div>
      <PageHeader
        eyebrow="Omnichannel Storefront"
        title="Online Orders"
        subtitle="Website orders reserve stock automatically and convert into a POS bill when completed."
      />

      <Tabs
        value={status}
        onChange={(v) => {
          setStatus(v);
          setPage(1);
        }}
        tabs={[
          { id: 'all', label: 'All orders' },
          { id: 'pending', label: 'Pending' },
          { id: 'confirmed', label: 'Confirmed' },
          { id: 'packed', label: 'Packed' },
          { id: 'shipped', label: 'Shipped' },
          { id: 'completed', label: 'Completed' },
          { id: 'cancelled', label: 'Cancelled' },
        ]}
      />

      <div className="mt-4 max-w-md">
        <div className="relative">
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-mauve">
            <Icon name="search" className="h-4 w-4" />
          </span>
          <input
            className={`${inputCls} pl-9`}
            placeholder="Search order no, customer name or phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="card mt-4 overflow-x-auto">
        <table className="w-full min-w-[720px]">
          <thead className="border-b border-rose/50 bg-cream/60">
            <tr>
              <th className={th}>Order No</th>
              <th className={th}>Placed</th>
              <th className={th}>Customer</th>
              <th className={th}>Payment</th>
              <th className={th}>Status</th>
              <th className={`${th} text-right`}>Total</th>
              <th className={th}></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-rose/30">
            {list.data?.data.length === 0 && (
              <tr>
                <td colSpan={7}>
                  <EmptyState
                    icon="globe"
                    title="No website orders yet"
                    text="Orders placed through the public /api/shop/orders endpoint appear here."
                  />
                </td>
              </tr>
            )}
            {list.data?.data.map((o) => (
              <tr key={o.id} className="hover:bg-paper/40">
                <td className={`${td} font-semibold text-wine`}>{o.order_no}</td>
                <td className={`${td} whitespace-nowrap text-xs text-mauve`}>{fmtDateTime(o.created_at)}</td>
                <td className={td}>
                  <div className="font-medium text-wine">{o.name}</div>
                  <div className="text-xs text-mauve">
                    {o.phone} · {o.city}
                  </div>
                </td>
                <td className={td}>
                  <Badge tone={o.payment_status === 'paid' ? 'ok' : 'muted'}>
                    {o.payment_method.toUpperCase()} · {o.payment_status}
                  </Badge>
                </td>
                <td className={td}>
                  <Badge tone={statusTone(o.status)}>{o.status}</Badge>
                </td>
                <td className={`${td} num text-right font-serif font-semibold text-wine`}>{formatLKR(o.total)}</td>
                <td className={`${td} text-right`}>
                  <button type="button" className={btnOutline} onClick={() => setOpenId(o.id)}>
                    Manage
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Pager page={page} last={list.data?.last_page ?? 1} onPage={setPage} />

      {openId !== null && <OrderDetailModal orderId={openId} onClose={() => setOpenId(null)} />}
    </div>
  );
}
