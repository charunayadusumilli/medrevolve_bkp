import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { Lock } from 'lucide-react';
import { money } from '@/lib/storefront/catalog';

const STATUS = { fda_approved: 'FDA-approved', compounded_503a: 'Compounded · not FDA-approved' };

export default function CareProducts({ care }) {
  const [products, setProducts] = useState(null);

  useEffect(() => {
    let live = true;
    const slugs = [...care.brand, ...care.other];
    base44.entities.StorefrontProduct.filter({ slug: { $in: slugs }, rail: { $ne: 'research' } }, { limit: 20 })
      .then((page) => {
        const items = page.items || page || [];
        if (live) setProducts(slugs.map((s) => items.find((p) => p.slug === s)).filter(Boolean));
      })
      .catch(() => live && setProducts([]));
    return () => { live = false; };
  }, [care]);

  if (!products) return <div className="h-64 animate-pulse rounded-2xl bg-site-surface" />;
  if (!products.length) return <p className="text-[14px] text-site-greige">Pricing is unavailable right now. Check eligibility and we will send it to you.</p>;

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {products.map((p) => {
        const rx = p.rail === 'prescription';
        return (
          <article key={p.slug} className="flex flex-col border-t border-site-line pt-6">
            <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-site-rust">
              {rx ? STATUS[p.fda_status] || 'Prescription' : 'No prescription needed'}
            </p>
            <h3 className="mt-3 font-display text-[24px] font-light leading-tight tracking-tight text-site-moss">{p.display_name}</h3>
            <p className="mt-4 text-[30px] font-light tracking-tight text-site-moss">
              {money(p.subscription_price ?? p.price)}
              {p.subscription_price != null && <span className="text-[13px] font-medium text-site-greige"> /mo on a plan</span>}
            </p>
            {p.subscription_price != null && (
              <p className="text-[12px] text-site-greige">{money(p.price)} one-time</p>
            )}
            {rx && (
              <p className="mt-3 flex items-start gap-1.5 rounded-lg bg-site-surface px-2.5 py-2 text-[11px] leading-snug text-site-greige">
                <Lock className="mt-0.5 h-3 w-3 shrink-0" />
                Locked until a licensed provider reviews your intake. No purchase, no checkout before that decision.
              </p>
            )}
            <Link
              reloadDocument={rx}
              to={rx ? `/assessment/${care.slug}?product=${p.slug}` : `/product/${p.slug}`}
              className="mt-6 inline-flex items-center justify-between border-t border-site-line pt-3 text-[13px] font-semibold text-site-moss"
            >
              {rx ? 'Check eligibility' : 'View details'}
            </Link>
          </article>
        );
      })}
    </div>
  );
}