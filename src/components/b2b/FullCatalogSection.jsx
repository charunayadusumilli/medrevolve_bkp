import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';

/**
 * Every category with its live count, plus the operator (wholesale) price where
 * one is set on the product record.
 */
const CATEGORY_ROWS = [
  { slug: 'weight-loss', label: 'Weight loss', href: '/shop/weight-loss' },
  { slug: 'sexual-health', label: 'Sexual health', href: '/shop/sexual-health' },
  { slug: 'hair', label: 'Hair', href: '/shop/hair' },
  { slug: 'skin', label: 'Skin', href: '/shop/skin' },
  { slug: 'mental-health', label: 'Mental health', href: '/shop/mental-health' },
  { slug: 'testosterone', label: 'Testosterone', href: '/shop/testosterone' },
  { slug: 'labs', label: 'Labs', href: '/shop/labs' },
  { slug: 'daily-wellness', label: 'Daily wellness', href: '/shop/daily-wellness' },
  { slug: 'peptides', label: 'Peptide therapy', href: '/shop?include=unlisted' },
  { slug: 'research-supply', label: 'Research supply', href: '/research-products' },
];

const money = (v) => `$${(Number(v) || 0) % 1 === 0 ? Number(v) : Number(v).toFixed(2)}`;

export default function FullCatalogSection() {
  const [products, setProducts] = useState(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const page = await base44.entities.StorefrontProduct.filter(
        { active: { $ne: false } },
        { limit: 500 }
      );
      if (!cancelled) setProducts(page.items || []);
    })();
    return () => { cancelled = true; };
  }, []);

  const counts = {};
  const wholesale = {};
  for (const p of products || []) {
    counts[p.category] = (counts[p.category] || 0) + 1;
    if (p.wholesale_price != null) {
      wholesale[p.category] = Math.min(
        wholesale[p.category] ?? Infinity,
        Number(p.wholesale_price) || Infinity
      );
    }
  }

  return (
    <section id="catalog" className="border-t border-site-line bg-site-surface">
      <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 md:py-20">
        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-site-rust">
          Full product catalog
        </p>
        <h2 className="mt-3 max-w-2xl font-display text-[30px] leading-tight tracking-tight text-site-moss sm:text-[40px]">
          Every category, counted live.
        </h2>
        <p className="mt-4 max-w-2xl text-[14px] leading-relaxed text-site-greige">
          Counts and operator pricing read straight from the product catalog, so what you see here is what the
          storefront is selling today.
        </p>

        <div className="mt-8 overflow-hidden border border-site-line">
          <div className="hidden grid-cols-[1.4fr_0.6fr_1fr_1fr] gap-4 border-b border-site-line bg-site-cream px-5 py-3 sm:grid">
            <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-site-greige">Category</span>
            <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-site-greige">SKUs</span>
            <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-site-greige">Operator price</span>
            <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-site-greige">Open</span>
          </div>

          {CATEGORY_ROWS.map((row) => {
            const count = counts[row.slug] || 0;
            const price = wholesale[row.slug];
            return (
              <div
                key={row.slug}
                className="grid gap-2 border-b border-site-line px-5 py-4 last:border-b-0 sm:grid-cols-[1.4fr_0.6fr_1fr_1fr] sm:items-center sm:gap-4"
              >
                <p className="text-[14px] font-semibold text-site-moss">{row.label}</p>
                <p className="text-[13px] text-site-greige">
                  {products === null ? '—' : `${count} SKU${count === 1 ? '' : 's'}`}
                </p>
                <p className="text-[13px] text-site-greige">
                  {price != null && Number.isFinite(price) ? (
                    <span className="font-semibold text-site-rust">from {money(price)}</span>
                  ) : (
                    <Link to="/wholesale/request" className="font-semibold text-site-rust underline underline-offset-4">
                      Apply for wholesale pricing
                    </Link>
                  )}
                </p>
                <Link to={row.href} className="text-[12px] font-semibold text-site-moss underline underline-offset-4">
                  View catalog
                </Link>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}