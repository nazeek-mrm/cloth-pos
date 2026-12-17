import { type FormEvent, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api, errMsg } from '../lib/api';
import { formatLKR } from '../lib/money';
import type { TrackedOrder } from '../lib/types';

const STEPS: TrackedOrder['status'][] = ['pending', 'confirmed', 'packed', 'shipped', 'completed'];

export default function TrackOrder() {
  const [params] = useSearchParams();
  const [orderNo, setOrderNo] = useState(params.get('order') ?? '');
  const [phone, setPhone] = useState(params.get('phone') ?? '');
  const [justPlaced] = useState(params.get('placed') === '1');

  const [order, setOrder] = useState<TrackedOrder | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const lookup = async (no: string, ph: string) => {
    if (!no.trim() || !ph.trim()) return;
    setLoading(true);
    setError('');
    try {
      const res = await api.get<TrackedOrder>(`/shop/orders/${encodeURIComponent(no.trim())}`, {
        params: { phone: ph.trim() },
      });
      setOrder(res.data);
    } catch (e) {
      setOrder(null);
      setError(errMsg(e));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const initialOrder = params.get('order');
    const initialPhone = params.get('phone');
    if (initialOrder && initialPhone) {
      lookup(initialOrder, initialPhone);
    }
  }, [params]);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    lookup(orderNo, phone);
  };

  const currentIdx = order ? STEPS.indexOf(order.status) : -1;

  return (
    <div className="page-enter mx-auto max-w-3xl">
      <div className="text-center">
        <div className="eyebrow">Order Concierge</div>
        <h1 className="mt-1 font-serif text-3xl font-semibold text-wine">Track Your Order</h1>
        <p className="mt-1 text-sm text-mauve">
          Enter your order reference and mobile phone number to view live showroom preparation status.
        </p>
        <div className="rule mx-auto mt-4 max-w-xs"><span /></div>
      </div>

      {justPlaced && order && (
        <div className="mt-6 rounded-2xl border border-emerald-300 bg-emerald-50 p-5 text-center text-emerald-950">
          <div className="font-serif text-xl font-semibold">Thank you! Your order has been placed.</div>
          <p className="mt-1 text-sm">
            Reference <b>{order.order_no}</b> — your items are now reserved in our showroom inventory.
          </p>
        </div>
      )}

      <form onSubmit={onSubmit} className="card mt-6 grid gap-3 p-5 sm:grid-cols-[1fr_1fr_auto]">
        <input
          required
          className="rounded-xl border border-rose/80 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-wine"
          placeholder="Order No (e.g. WEB-20261217-0001)"
          value={orderNo}
          onChange={(e) => setOrderNo(e.target.value)}
        />
        <input
          required
          className="rounded-xl border border-rose/80 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-wine"
          placeholder="Phone number used at checkout"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
        />
        <button
          type="submit"
          disabled={loading}
          className="rounded-xl bg-wine px-5 py-2.5 text-sm font-semibold text-cream shadow-md transition hover:bg-[#144735] disabled:opacity-50"
        >
          {loading ? 'Checking...' : 'Track'}
        </button>
      </form>

      {error && (
        <div className="mt-4 rounded-xl border border-gold/50 bg-gold/10 px-4 py-3 text-center text-sm text-wine">
          {error}
        </div>
      )}

      {order && (
        <section className="card mt-6 space-y-6 p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rose/50 pb-4">
            <div>
              <div className="eyebrow">Order Reference</div>
              <div className="font-serif text-2xl font-semibold text-wine">{order.order_no}</div>
            </div>
            <div className="text-right text-xs text-mauve">
              <div>
                Payment:{' '}
                <b className="uppercase text-wine">
                  {order.payment_method === 'bank' ? 'Bank Transfer' : 'Cash on Delivery'} ({order.payment_status})
                </b>
              </div>
              <div>Placed {new Date(order.created_at).toLocaleString('en-LK')}</div>
            </div>
          </div>

          {/* Progress Stepper */}
          {order.status === 'cancelled' ? (
            <div className="rounded-xl bg-wine px-4 py-3 text-center text-sm font-semibold text-cream">
              This order has been cancelled.
            </div>
          ) : (
            <div className="grid grid-cols-5 gap-2 text-center text-xs">
              {STEPS.map((step, idx) => {
                const done = idx <= currentIdx;
                return (
                  <div key={step} className="flex flex-col items-center gap-1.5">
                    <div
                      className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold ${
                        done ? 'bg-wine text-cream shadow-sm' : 'border border-rose bg-paper text-mauve'
                      }`}
                    >
                      {idx + 1}
                    </div>
                    <span className={`capitalize ${done ? 'font-semibold text-wine' : 'text-mauve'}`}>
                      {step}
                    </span>
                  </div>
                );
              })}
            </div>
          )}

          {order.bank_details && (
            <div className="rounded-xl border border-gold/50 bg-cream p-4 text-xs text-wine">
              <b>Bank Transfer Instructions:</b> {order.bank_details} (Please quote <b>{order.order_no}</b> as your reference.)
            </div>
          )}

          <div>
            <h3 className="font-serif text-lg font-semibold text-wine">Items Ordered</h3>
            <ul className="mt-2 divide-y divide-rose/40 text-sm">
              {order.items.map((it, idx) => (
                <li key={idx} className="flex items-center justify-between py-2.5">
                  <div>
                    <span className="font-medium text-wine">{it.product_name}</span>
                    <span className="text-mauve">
                      {' '}
                      ({[it.size, it.color].filter(Boolean).join(' / ') || 'Standard'}) × {it.qty}
                    </span>
                  </div>
                  <span className="num font-semibold text-wine">{formatLKR(it.line_total)}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="ml-auto max-w-xs space-y-1 border-t border-rose/50 pt-3 text-sm">
            <div className="flex justify-between text-mauve">
              <span>Subtotal</span>
              <span className="num">{formatLKR(order.subtotal)}</span>
            </div>
            <div className="flex justify-between text-mauve">
              <span>Delivery</span>
              <span className="num">{order.shipping_fee === 0 ? 'Complimentary' : formatLKR(order.shipping_fee)}</span>
            </div>
            <div className="flex justify-between pt-1.5 font-serif text-lg font-semibold text-wine">
              <span>Total</span>
              <span className="num">{formatLKR(order.total)}</span>
            </div>
          </div>

          <div className="pt-2 text-center">
            <Link to="/shop" className="text-sm font-semibold text-wine underline decoration-gold decoration-2 underline-offset-4">
              Continue Shopping →
            </Link>
          </div>
        </section>
      )}
    </div>
  );
}
