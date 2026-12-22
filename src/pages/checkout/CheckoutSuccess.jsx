import React, { useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { clearCart } from '@/lib/storefront/cart';

export default function CheckoutSuccess() {
  const [params] = useSearchParams();
  const order = params.get('order') || params.get('session_id') || '';

  useEffect(() => {
    clearCart();
  }, []);

  // Google Ads purchase conversion: fire once per Stripe session; reloads are skipped via sessionStorage.
  const sessionId = params.get('session_id') || '';
  const valueParam = params.get('value');
  useEffect(() => {
    if (!sessionId || typeof window.gtag !== 'function') return;
    const key = `gads_purchase_${sessionId}`;
    try {
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, '1');
    } catch {
      // Storage unavailable: still send; Google dedupes by transaction_id.
    }
    const payload = {
      send_to: 'AW-18231023166/gwZZCKLok70cEL6snfVD',
      currency: 'USD',
      transaction_id: sessionId,
    };
    const value = Number(valueParam);
    if (valueParam !== null && Number.isFinite(value) && value > 0) payload.value = Math.round(value * 100) / 100;
    window.gtag('event', 'conversion', payload);
  }, [sessionId, valueParam]);

  return (
    <section className="mx-auto max-w-2xl px-5 py-20 text-center sm:px-8">
      <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-site-rust">Payment received</p>
      <h1 className="mt-4 font-display text-[36px] leading-tight tracking-tight sm:text-[44px]">
        Thank you — your order is confirmed.
      </h1>
      <p className="mt-4 text-[14px] leading-relaxed text-site-greige">
        A receipt is on its way to your email. You will get tracking as soon as your order ships.
      </p>

      {order && (
        <p className="mt-6 rounded-lg border border-site-line bg-site-surface px-4 py-3 text-[12px] text-site-greige">
          Order reference: <span className="font-semibold text-site-moss">{order.slice(-8).toUpperCase()}</span>
        </p>
      )}

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link to="/shop" className="rounded-lg bg-site-moss px-5 py-3 text-[13px] font-semibold text-site-cream">
          Keep shopping
        </Link>
        <Link to="/patient-faq" className="rounded-lg border border-site-line px-5 py-3 text-[13px] font-semibold text-site-moss">
          Questions about my order
        </Link>
      </div>
    </section>
  );
}