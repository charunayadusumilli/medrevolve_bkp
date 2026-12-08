import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { money } from '@/lib/storefront/catalog';

const STATUS = { fda_approved: 'FDA-approved', compounded_503a: 'Compounded · not FDA-approved' };

export default function CareProducts({ care }) {
  const [products, setProducts] = useState(null);

  useEffect(() => {
    let live = true;
    const slugs = [...care.brand, ...care.other];
    base44.entities.StorefrontProduct.filter({ slug: { $in: slugs } }, { limit: 20 })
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
          <article key={p.slug} className="flex flex-col rounded-2xl border border-site-line bg-site-surface p-6">
            <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-site-rust">
              {rx ? STATUS[p.fda_status] || 'Prescription' : 'No prescription needed'}
            </p>
            <h3 className="mt-3 font-display text-[24px] leading-tight text-site-moss">{p.display_name}</h3>
            <p className="mt-4 text-[30px] font-semibold tracking-tight text-site-moss">
              {money(p.subscription_price ?? p.price)}
              {p.subscription_price != null && <span className="text-[13px] font-medium text-site-greige"> /mo on a plan</span>}
            </p>
            {p.subscription_price != null && (
              <p className="text-[12px] text-site-greige">{money(p.price)} one-time</p>
            )}
            <Link
              reloadDocument={rx}
              to={rx ? `/assessment/${care.slug}?product=${p.slug}` : `/product/${p.slug}`}
              className="mt-6 inline-flex justify-center rounded-full bg-site-moss px-5 py-3 text-[13px] font-semibold text-site-cream transition-opacity hover:opacity-90"
            >
              {rx ? 'Check eligibility' : 'View details'}
            </Link>
          </article>
        );
      })}
    </div>
  );
}
