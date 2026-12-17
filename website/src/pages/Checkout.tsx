import { type FormEvent, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { api, errMsg } from '../lib/api';
import { formatLKR } from '../lib/money';
import type { TrackedOrder } from '../lib/types';
import { useBag } from '../store/cart';
import { useShopInfo } from '../components/StoreLayout';

const inputCls =
  'w-full rounded-xl border border-rose/80 bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-wine focus:ring-4 focus:ring-mauve/20';
const labelCls = 'mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.12em] text-mauve';

export default function Checkout() {
  const { items, clear } = useBag();
  const { data: shop } = useShopInfo();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('Colombo');
  const [note, setNote] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'bank'>('cod');
  const [error, setError] = useState('');

  const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
  const freeOver = shop?.free_shipping_over ?? 1500000;
  const fee = shop?.shipping_fee ?? 35000;
  const shipping = items.length === 0 ? 0 : subtotal >= freeOver ? 0 : fee;
  const total = subtotal + shipping;

  const placeOrder = useMutation({
    mutationFn: async () =>
      (
        await api.post<TrackedOrder>('/shop/orders', {
          name: name.trim(),
          phone: phone.trim(),
          email: email.trim() || undefined,
          address: address.trim(),
          city: city.trim(),
          note: note.trim() || undefined,
          payment_method: paymentMethod,
          items: items.map((i) => ({ variant_id: i.variantId, qty: i.qty })),
        })
      ).data,
    onSuccess: (order) => {
      const cleanPhone = phone.trim();
      clear();
      navigate(
        `/track?order=${encodeURIComponent(order.order_no)}&phone=${encodeURIComponent(cleanPhone)}&placed=1`,
        { replace: true }
      );
    },
    onError: (e) => setError(errMsg(e)),
  });

  if (items.length === 0) {
    return (
      <div className="card mx-auto max-w-lg p-10 text-center">
        <div className="eyebrow">Checkout</div>
        <h1 className="mt-1 font-serif text-2xl font-semibold text-wine">Your bag is empty</h1>
        <p className="mt-2 text-sm text-mauve">Add at least one garment to place an online order.</p>
        <Link to="/shop" className="mt-5 inline-flex rounded-xl bg-wine px-5 py-2.5 text-sm font-semibold text-cream">
          Browse Collection
        </Link>
      </div>
    );
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError('');
    placeOrder.mutate();
  };

  return (
    <div className="page-enter">
      <div className="text-center">
        <div className="eyebrow">Order Completion</div>
        <h1 className="mt-1 font-serif text-3xl font-semibold text-wine">Checkout</h1>
        <div className="rule mx-auto mt-3 max-w-xs"><span /></div>
      </div>

      <form onSubmit={handleSubmit} className="mt-8 grid gap-8 lg:grid-cols-[1.4fr_1fr]">
        {/* Left: Delivery & Payment */}
        <div className="space-y-6">
          <section className="card p-6">
            <h2 className="font-serif text-xl font-semibold text-wine">1. Delivery Details</h2>
            <p className="mt-0.5 text-xs text-mauve">
              Your phone number is also used to track your order and link your loyalty points.
            </p>

            {error && (
              <div className="mt-4 rounded-xl border border-gold/50 bg-gold/10 px-4 py-3 text-sm text-wine">
                {error}
              </div>
            )}

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label className={labelCls}>Full Name *</label>
                <input required className={inputCls} value={name} onChange={(e) => setName(e.target.value)} placeholder="Kamal Perera" />
              </div>
              <div>
                <label className={labelCls}>Mobile Phone *</label>
                <input required className={inputCls} value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="077 123 4567" />
              </div>
              <div className="sm:col-span-2">
                <label className={labelCls}>Email (Optional)</label>
                <input type="email" className={inputCls} value={email} onChange={(e) => setEmail(e.target.value)} placeholder="kamal@example.lk" />
              </div>
              <div className="sm:col-span-2">
                <label className={labelCls}>Street Address *</label>
                <input required className={inputCls} value={address} onChange={(e) => setAddress(e.target.value)} placeholder="No. 24, Flower Road, Colombo 07" />
              </div>
              <div>
                <label className={labelCls}>City / Town *</label>
                <input required className={inputCls} value={city} onChange={(e) => setCity(e.target.value)} />
              </div>
              <div>
                <label className={labelCls}>Delivery Note (Optional)</label>
                <input className={inputCls} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Gate code or preferred time" />
              </div>
            </div>
          </section>

          <section className="card p-6">
            <h2 className="font-serif text-xl font-semibold text-wine">2. Payment Method</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <label
                className={`cursor-pointer rounded-2xl border p-4 transition ${
                  paymentMethod === 'cod' ? 'border-wine bg-cream shadow-xs' : 'border-rose/70 bg-white'
                }`}
              >
                <div className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="payment"
                    checked={paymentMethod === 'cod'}
                    onChange={() => setPaymentMethod('cod')}
                    className="accent-[#0E3326]"
                  />
                  <span className="font-serif text-base font-semibold text-wine">Cash on Delivery</span>
                </div>
                <p className="mt-1.5 text-xs text-mauve">
                  Pay in LKR cash when your parcel arrives at your doorstep.
                </p>
              </label>

              <label
                className={`cursor-pointer rounded-2xl border p-4 transition ${
                  paymentMethod === 'bank' ? 'border-wine bg-cream shadow-xs' : 'border-rose/70 bg-white'
                }`}
              >
                <div className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="payment"
                    checked={paymentMethod === 'bank'}
                    onChange={() => setPaymentMethod('bank')}
                    className="accent-[#0E3326]"
                  />
                  <span className="font-serif text-base font-semibold text-wine">Bank Transfer</span>
                </div>
                <p className="mt-1.5 text-xs text-mauve">
                  Transfer directly using your order number as the reference.
                </p>
              </label>
            </div>

            {paymentMethod === 'bank' && shop?.bank_details && (
              <div className="mt-4 rounded-xl border border-gold/40 bg-paper p-3.5 text-xs text-wine">
                <b>Bank Transfer Note:</b> {shop.bank_details}
              </div>
            )}
          </section>
        </div>

        {/* Right: Order Summary */}
        <div>
          <section className="card sticky top-24 p-6">
            <h2 className="font-serif text-xl font-semibold text-wine">Order Summary</h2>
            <ul className="mt-4 divide-y divide-rose/40 text-sm">
              {items.map((item) => (
                <li key={item.variantId} className="flex items-center justify-between gap-3 py-2.5">
                  <div className="min-w-0">
                    <div className="truncate font-medium text-wine">
                      {item.name} <span className="text-mauve">× {item.qty}</span>
                    </div>
                    <div className="text-xs text-mauve">
                      {[item.size, item.color].filter(Boolean).join(' / ') || 'Standard'}
                    </div>
                  </div>
                  <span className="num font-semibold text-wine">{formatLKR(item.price * item.qty)}</span>
                </li>
              ))}
            </ul>

            <div className="mt-4 space-y-1.5 border-t border-rose/50 pt-4 text-sm">
              <div className="flex justify-between text-mauve">
                <span>Subtotal</span>
                <span className="num">{formatLKR(subtotal)}</span>
              </div>
              <div className="flex justify-between text-mauve">
                <span>Islandwide Delivery</span>
                <span className="num">{shipping === 0 ? 'Complimentary' : formatLKR(shipping)}</span>
              </div>
              <div className="flex justify-between border-t border-rose/50 pt-2.5 font-serif text-xl font-semibold text-wine">
                <span>Total</span>
                <span className="num">{formatLKR(total)}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={placeOrder.isPending}
              className="mt-6 w-full rounded-xl bg-wine py-3.5 text-sm font-semibold text-cream shadow-md shadow-wine/25 transition hover:bg-[#144735] disabled:opacity-50"
            >
              {placeOrder.isPending ? 'Reserving Stock & Placing Order...' : 'Place Order'}
            </button>

            <p className="mt-3 text-center text-[11px] text-mauve">
              Stock is reserved immediately in our showroom system upon confirmation.
            </p>
          </section>
        </div>
      </form>
    </div>
  );
}
