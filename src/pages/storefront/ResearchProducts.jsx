import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { applyStoreSeo } from '@/lib/storefront/seo';
import ProductTile from '@/components/storefront/ProductTile';
import { COMPLIANCE } from '@/lib/storefront/catalog';

/**
 * Research supply collection — reads the research rail straight from
 * StorefrontProduct. This is the alias target for /ResearchProducts.
 */
export default function ResearchProducts() {
  const [products, setProducts] = useState(null);

  useEffect(() => {
    applyStoreSeo({
      title: 'Research supply catalog — laboratory reference materials | MedRevolve',
      description:
        'Laboratory reference materials with lot-matched certificates of analysis. For research use only. Not for human or veterinary use.',
      path: '/research-products',
    });
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const page = await base44.entities.StorefrontProduct.filter(
        { rail: 'research', active: { $ne: false } },
        { sort: 'display_name', limit: 200 }
      );
      if (!cancelled) setProducts(page.items || []);
    })();
    return () => { cancelled = true; };
  }, []);

  return (
    <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8">
      <nav className="flex items-center gap-2 text-[12px] text-sf-muted">
        <Link to="/" className="hover:text-sf-ink">Home</Link>
        <span>/</span>
        <span className="text-sf-ink">Research supply</span>
      </nav>

      <header className="mt-6 max-w-3xl">
        <h1 className="font-display text-[38px] leading-tight tracking-tight sm:text-[46px]">
          Research supply
        </h1>
        <p className="mt-3 text-[14px] leading-relaxed text-sf-muted">
          Every lot is released with a certificate of analysis covering identity and purity. Materials are
          supplied for laboratory research only.
        </p>
        <p className="mt-3 rounded-xl border border-sf-line bg-sf-paper p-3 text-[12px] leading-relaxed text-sf-ink/80">
          {COMPLIANCE.research}{' '}
          <Link to="/ruo/documentation" className="font-semibold underline">Research documentation</Link>
        </p>
      </header>

      <div className="mt-8">
        {products === null ? (
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
              <div key={i} className="h-80 animate-pulse rounded-2xl bg-sf-surface" />
            ))}
          </div>
        ) : products.length === 0 ? (
          <p className="rounded-2xl border border-sf-line p-10 text-center text-[13px] text-sf-muted">
            The research catalog is being restocked. Check back shortly.
          </p>
        ) : (
          <>
            <p className="mb-4 text-[12px] text-sf-muted">{products.length} materials listed</p>
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              {products.map((product) => (
                <ProductTile key={product.id} product={product} />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}