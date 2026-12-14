import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle } from 'lucide-react';
import useStoreCart from '@/hooks/useStoreCart';
import { cartTotals } from '@/lib/storefront/cart';
import { money, US_STATES, COMPLIANCE, isResearch } from '@/lib/storefront/catalog';
import { startStorefrontCheckout } from '@/lib/checkout';

const EMPTY = { name: '', email: '', phone: '', address: '', city: '', state: '', zip: '' };

const field =
  'w-full rounded-lg border border-sf-line bg-sf-surface px-3 py-2.5 text-[13px] outline-none focus:border-sf-ink';

export default function ConsumerCheckout() {
  const cart = useStoreCart();
  const [value, setValue] = useState(EMPTY);
  const [rxAck, setRxAck] = useState(false);
  const [ageAck, setAgeAck] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const totals = cartTotals(cart);

  const rails = useMemo(() => {
    const set = new Set((cart.lines || []).map((l) => l.rail || 'commerce'));
    return set;
  }, [cart.lines]);

  const hasRx = rails.has('prescription');
  const hasResearch = rails.has('research');

  const set = (key) => (e) => setValue((prev) => ({ ...prev, [key]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (hasRx && !rxAck) return setError(COMPLIANCE.rxCheckbox);
    if (hasResearch && !ageAck) return setError(COMPLIANCE.ageGate);

    setBusy(true);
    try {
      await startStorefrontCheckout({
        lines: cart.lines.map((l) => ({
          sku: l.sku,
          quantity: l.quantity,
          purchase_type: l.purchase_type,
          dose_label: l.dose_label,
        })),
        customer: { name: value.name, email: value.email, phone: value.phone },
        shipAddress: value.address,
        shipCity: value.city,
        shipState: value.state,
        shipZip: value.zip,
        ageConfirmed: hasResearch ? ageAck : undefined,
      });
    } catch (err) {
      setError(err?.message || 'Checkout could not be started.');
      setBusy(false);
    }
  };

  if (cart.lines.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-20 text-center sm:px-8">
        <h1 className="font-display text-[32px]">Nothing to check out</h1>
        <Link to="/shop" className="mt-6 inline-flex rounded-lg bg-site-rust px-5 py-3 text-[13px] font-semibold text-site-cream">
          Browse the shop
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8">
      <Link to="/cart" className="text-[12px] font-semibold text-site-greige underline underline-offset-4">
        Back to basket
      </Link>
      <h1 className="mt-4 font-display text-[34px] tracking-tight sm:text-[40px]">Checkout</h1>

      <form onSubmit={submit} className="mt-8 grid gap-8 lg:grid-cols-[1.4fr_1fr]" noValidate>
        <div className="space-y-6">
          <section>
            <h2 className="text-[13px] font-semibold uppercase tracking-[0.08em] text-site-greige">Contact</h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <input className={field} placeholder="Full name *" required value={value.name} onChange={set('name')} />
              <input className={field} type="email" placeholder="Email *" required value={value.email} onChange={set('email')} />
              <input className={field} placeholder="Phone" value={value.phone} onChange={set('phone')} />
            </div>
          </section>

          <section>
            <h2 className="text-[13px] font-semibold uppercase tracking-[0.08em] text-site-greige">Shipping</h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <input className={`${field} sm:col-span-2`} placeholder="Street address *" required value={value.address} onChange={set('address')} />
              <input className={field} placeholder="City *" required value={value.city} onChange={set('city')} />
              <select className={field} required value={value.state} onChange={set('state')}>
                <option value="">State *</option>
                {US_STATES.map((s) => (
                  <option key={s.code} value={s.code}>{s.name}</option>
                ))}
              </select>
              <input className={field} placeholder="ZIP *" required value={value.zip} onChange={set('zip')} />
            </div>
          </section>

          {hasRx && (
            <label className="flex items-start gap-2.5 rounded-xl border border-site-line bg-site-surface p-4">
              <input type="checkbox" checked={rxAck} onChange={(e) => setRxAck(e.target.checked)} className="mt-0.5 h-4 w-4 accent-site-rust" />
              <span className="text-[12px] leading-relaxed text-site-greige">
                {COMPLIANCE.rxCheckbox}. {COMPLIANCE.prescription}
              </span>
            </label>
          )}

          {hasResearch && (
            <label className="flex items-start gap-2.5 rounded-xl border border-site-line bg-site-surface p-4">
              <input type="checkbox" checked={ageAck} onChange={(e) => setAgeAck(e.target.checked)} className="mt-0.5 h-4 w-4 accent-site-rust" />
              <span className="text-[12px] leading-relaxed text-site-greige">
                {COMPLIANCE.ageGate} {COMPLIANCE.research}{' '}
                <Link to="/ruo/documentation" className="font-semibold underline">Documentation</Link>
              </span>
            </label>
          )}

          {error && (
            <p className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-[12px] text-red-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /> {error}
            </p>
          )}

          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-lg bg-site-rust px-6 py-3.5 text-[13px] font-semibold text-site-cream disabled:opacity-60"
          >
            {busy ? 'Opening secure checkout…' : `Pay ${money(totals.total)}`}
          </button>
          <p className="text-[11px] leading-relaxed text-site-greige">
            Payment is processed by Stripe. Card details are entered on Stripe's secure page and never
            reach our servers.
          </p>
        </div>

        <aside className="h-fit rounded-xl border border-site-line bg-site-surface p-5">
          <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-site-greige">Order summary</p>
          <ul className="mt-4 space-y-3">
            {cart.lines.map((line) => (
              <li key={line.id} className="flex justify-between gap-3 text-[13px]">
                <span>
                  {line.name}
                  <span className="block text-[11px] text-site-greige">
                    Qty {line.quantity}
                    {line.dose_label ? ` · ${line.dose_label}` : ''}
                    {line.purchase_type === 'subscription' ? ` · refill every ${line.cadence_days} days` : ''}
                    {isResearch({ rail: line.rail }) ? ' · research use only' : ''}
                  </span>
                </span>
                <span className="font-semibold">{money(line.unit_price * line.quantity)}</span>
              </li>
            ))}
          </ul>
          <dl className="mt-4 space-y-2 border-t border-site-line pt-4 text-[13px]">
            <div className="flex justify-between"><dt className="text-site-greige">Subtotal</dt><dd>{money(totals.netSubtotal)}</dd></div>
            <div className="flex justify-between"><dt className="text-site-greige">Shipping</dt><dd>{totals.shipping === 0 ? 'Free' : money(totals.shipping)}</dd></div>
            <div className="flex justify-between"><dt className="text-site-greige">Estimated tax</dt><dd>{money(totals.tax)}</dd></div>
            <div className="flex justify-between border-t border-site-line pt-3 text-[15px] font-semibold"><dt>Total</dt><dd>{money(totals.total)}</dd></div>
          </dl>
        </aside>
      </form>
    </div>
  );
}