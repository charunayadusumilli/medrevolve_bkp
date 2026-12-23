import React, { useEffect, useMemo, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { money, quoteLine, quoteTotals, isWithdrawnFromPublic } from '@/lib/storefront/catalog';

/**
 * The intake summary. Every price here is read from the StorefrontProduct
 * record through the same quote helpers the cards and the checkout use, so the
 * card, this summary and the checkout summary always read the same number.
 * A treatment whose record still says "Pricing after intake" or "Price
 * confirmed at consultation" stays that way — nothing is quoted for it.
 */
export default function IntakeQuote({ slugs = [], value, onChange, note }) {
  const key = useMemo(() => slugs.filter(Boolean).join(','), [slugs]);
  const [products, setProducts] = useState(null);

  useEffect(() => {
    if (!key) {
      setProducts([]);
      return undefined;
    }
    let live = true;
    const order = key.split(',');
    base44.entities.StorefrontProduct
      .filter({ slug: { $in: order }, rail: { $ne: 'research' } }, { limit: 60 })
      .then((page) => {
        const items = page.items || page || [];
        const ordered = order.map((slug) => items.find((p) => p.slug === slug)).filter((p) => p && !isWithdrawnFromPublic(p));
        if (live) setProducts(ordered);
      })
      .catch(() => live && setProducts([]));
    return () => {
      live = false;
    };
  }, [key]);

  const lines = useMemo(() => (products || []).map((p) => quoteLine(p)), [products]);
  const totals = useMemo(() => quoteTotals(lines), [lines]);
  const selected = lines.find((line) => line.slug === value) || null;

  useEffect(() => {
    if (!products) return;
    onChange?.({ selected, lines, totals });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, value, products]);

  if (!key) return null;

  if (!products) {
    return <div className="mt-6 h-24 animate-pulse rounded-xl bg-site-surface" />;
  }

  if (!products.length) return null;

  return (
    <div className="mt-6 border-t border-site-line pt-5">
      <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-site-greige">
        Your treatment and price
      </p>

      <div className="mt-3 border-t border-site-line">
        {lines.map((line) => {
          const on = line.slug === value;
          return (
            <button
              key={line.slug}
              type="button"
              aria-pressed={on}
              onClick={() => onChange?.({ selected: on ? null : line, lines, totals })}
              className={`flex w-full items-baseline justify-between gap-3 border-b border-site-line py-3 text-left transition-colors ${
                on ? 'text-site-moss' : 'text-site-greige hover:text-site-moss'
              }`}
            >
              <span className="flex items-baseline gap-2">
                <span className={`mt-1 h-1.5 w-1.5 flex-shrink-0 rounded-full ${on ? 'bg-site-rust' : 'bg-site-line'}`} />
                <span className={`text-[14px] ${on ? 'font-semibold' : ''}`}>{line.name}</span>
              </span>
              <span className="whitespace-nowrap text-right text-[13px] font-medium">{line.primary}</span>
            </button>
          );
        })}
      </div>

      <div className="mt-4 rounded-xl bg-site-surface px-4 py-3">
        {selected ? (
          <>
            <p className="text-[13px] font-semibold text-site-moss">
              {selected.name} · {selected.primary}
            </p>
            <p className="mt-1 text-[11.5px] leading-relaxed text-site-greige">{selected.secondary}</p>
            {selected.price_published ? (
              <p className="mt-2 text-[11.5px] leading-relaxed text-site-greige">
                This is the amount carried onto your order summary: <strong className="text-site-moss">{money(selected.unit)}</strong>.
                Nothing is charged until a clinician approves treatment.
              </p>
            ) : (
              <p className="mt-2 text-[11.5px] leading-relaxed text-site-greige">
                Your cash price is confirmed with your clinician before anything is charged.
              </p>
            )}
          </>
        ) : (
          <p className="text-[12px] leading-relaxed text-site-greige">
            No treatment selected yet. Your clinician and your cash price are confirmed after review — nothing is
            charged now.
          </p>
        )}
        {note && <p className="mt-2 text-[11px] leading-relaxed text-site-greige">{note}</p>}
      </div>
    </div>
  );
}