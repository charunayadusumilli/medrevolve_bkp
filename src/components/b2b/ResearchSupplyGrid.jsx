import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import ProductTile from '@/components/storefront/ProductTile';
import { RUO_DISCLAIMER } from '@/lib/partner/offerings';

/**
 * Live research + prescription supply grid for medrevolveb2b.com. Reads the same
 * StorefrontProduct rows as the consumer storefront, so a card here and the
 * product page it opens always show the same price.
 */
export default function ResearchSupplyGrid() {
  const [products, setProducts] = useState(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const page = await base44.entities.StorefrontProduct.filter(
        { rail: { $in: ['research', 'prescription'] }, active: { $ne: false } },
        { sort: 'display_name', limit: 200 }
      );
      if (!cancelled) setProducts(page.items || []);
    })();
    return () => { cancelled = true; };
  }, []);

  const research = (products || []).filter((p) => p.rail === 'research');
  const rx = (products || []).filter((p) => p.rail === 'prescription');

  return (
    <div className="mt-10">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h3 className="font-display text-[24px] leading-tight text-site-moss">Order from the live catalog</h3>
          <p className="mt-1 text-[13px] leading-relaxed text-site-greige">
            Research supply ships today. Prescription compounds are ordered against a provider review.
          </p>
        </div>
        <Link to="/research-products" className="text-[12px] font-semibold text-site-rust underline underline-offset-4">
          Open the research catalog
        </Link>
      </div>

      {products === null ? (
        <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-72 animate-pulse rounded-2xl bg-site-surface" />
          ))}
        </div>
      ) : (
        <>
          {research.length > 0 && (
            <>
              <p className="mt-6 font-mono text-[10px] uppercase tracking-[0.18em] text-site-rust">
                Research supply · {research.length}
              </p>
              <div className="mt-3 grid grid-cols-2 gap-4 lg:grid-cols-4">
                {research.slice(0, 8).map((product) => (
                  <ProductTile key={product.id} product={product} />
                ))}
              </div>
            </>
          )}

          {rx.length > 0 && (
            <>
              <p className="mt-8 font-mono text-[10px] uppercase tracking-[0.18em] text-site-rust">
                Prescription compounds · {rx.length}
              </p>
              <div className="mt-3 grid grid-cols-2 gap-4 lg:grid-cols-4">
                {rx.slice(0, 8).map((product) => (
                  <ProductTile key={product.id} product={product} />
                ))}
              </div>
            </>
          )}

          <p className="mt-6 max-w-2xl text-[11px] leading-relaxed text-site-greige">{RUO_DISCLAIMER}</p>
        </>
      )}
    </div>
  );
}