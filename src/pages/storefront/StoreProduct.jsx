import React, { useEffect, useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { ShieldCheck, Truck, Lock, ArrowLeft } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import {
  money,
  statusChip,
  railBadge,
  isPrescription,
  isResearch,
  isCompounded,
  isLabPanel,
  categoryLabel,
  categoryImage,
  COMPLIANCE,
  isWithdrawnFromPublic,
  withoutWithdrawn,
} from '@/lib/storefront/catalog';
import { applyStoreSeo, productJsonLd } from '@/lib/storefront/seo';
import BuyBox from '@/components/storefront/BuyBox';
import ProductTimeline from '@/components/storefront/ProductTimeline';
import SafetyBlock from '@/components/storefront/SafetyBlock';
import CertificateBlock from '@/components/storefront/CertificateBlock';
import BoughtTogether from '@/components/storefront/BoughtTogether';
import ProductTile from '@/components/storefront/ProductTile';
import { INTAKE_BANNER } from '@/components/storefront/QuickAdd';

export default function StoreProduct() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState('');

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setProduct(null);
    setRelated([]);

    (async () => {
      const page = await base44.entities.StorefrontProduct.filter({ slug, rail: { $ne: 'research' } }, { limit: 1 });
      if (cancelled) return;
      const found = (page.items || []).filter((p) => !isWithdrawnFromPublic(p))[0];
      if (!found) {
        setLoading(false);
        return;
      }
      setProduct(found);
      setActiveImage(found.image_url || categoryImage(found.category));
      setLoading(false);

      const rel = await base44.entities.StorefrontProduct.filter(
        { category: found.category, active: { $ne: false }, rail: { $ne: 'research' } },
        { limit: 12 }
      );
      if (cancelled) return;
      setRelated(
        (rel.items || [])
          .filter((p) => p.slug !== found.slug && p.visibility !== 'unlisted' && !isWithdrawnFromPublic(p))
          .slice(0, 4)
      );
    })();

    return () => { cancelled = true; };
  }, [slug]);

  useEffect(() => {
    if (product) {
      const path = `/product/${product.slug}`;
      applyStoreSeo({
        title: `${product.display_name}${product.generic_name ? ` (${product.generic_name})` : ''} — ${isPrescription(product) ? 'cash price confirmed before you start' : money(product.price)} | MedRevolve`,
        description: `${product.display_name} from MedRevolve. ${isPrescription(product) ? 'Sign up and complete your assessment. Your cash price is confirmed before you start, and nothing is charged before a clinician approves.' : isLabPanel(product) ? 'Cash-pay pricing with Add to basket and Buy now checkout.' : 'Cash-pay pricing, free shipping over $50, subscription savings available.'}`,
        path,
        jsonLd: productJsonLd(product, path),
      });
    }
  }, [product]);

  // 404 signal — only after loading has finished.
  useEffect(() => {
    if (loading || product) return undefined;
    const meta = document.createElement('meta');
    meta.name = 'prerender-status-code';
    meta.content = '404';
    document.head.appendChild(meta);
    return () => meta.remove();
  }, [loading, product]);

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8">
        <div className="h-[420px] animate-pulse rounded-2xl bg-sf-surface" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-20 text-center sm:px-8">
        <p className="font-display text-[40px]">Product not found</p>
        <p className="mt-2 text-[14px] text-sf-muted">This treatment may have been renamed or retired.</p>
        <Link to="/shop" className="mt-6 inline-flex items-center gap-2 rounded-full bg-sf-ink px-6 py-3 text-[13px] font-semibold text-white">
          <ArrowLeft className="h-4 w-4" /> Back to shop
        </Link>
      </div>
    );
  }

  const prescription = isPrescription(product);
  const research = isResearch(product);

  // Compliance gate: a prescription PDP without safety information never publishes.
  if (prescription && !product.safety_info) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-20 text-center sm:px-8">
        <p className="font-display text-[34px]">This treatment isn't available yet</p>
        <p className="mt-2 text-[14px] text-sf-muted">
          Safety information is required before this page can go live. In the meantime you can start an intake
          to speak with a provider about alternatives.
        </p>
        <Link
          to={`/intake/${product.category}`}
          className="mt-6 inline-flex rounded-full bg-sf-ink px-6 py-3 text-[13px] font-semibold text-white"
        >
          Start an intake
        </Link>
      </div>
    );
  }

  const chip = statusChip(product);
  const gallery = [activeImage, categoryImage(product.category)].filter(
    (src, index, arr) => src && arr.indexOf(src) === index
  );

  const handleGuardedAdd = () => {
    navigate(`/intake/${product.category}`, { state: { banner: INTAKE_BANNER } });
  };

  return (
    <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8">
      <nav className="flex flex-wrap items-center gap-2 text-[12px] text-sf-muted">
        <Link to="/" className="hover:text-sf-ink">Home</Link>
        <span>/</span>
        <Link to="/shop" className="hover:text-sf-ink">Shop</Link>
        <span>/</span>
        <Link to={`/shop/${product.category}`} className="hover:text-sf-ink">{categoryLabel(product.category)}</Link>
        <span>/</span>
        <span className="text-sf-ink">{product.display_name}</span>
      </nav>

      <div className="mt-6 grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <div className="overflow-hidden rounded-3xl border border-sf-line bg-sf-surface">
            <img
              src={activeImage}
              alt={product.display_name}
              className="aspect-square w-full object-cover"
            />
          </div>
          {gallery.length > 1 && (
            <div className="mt-3 flex gap-2">
              {gallery.map((src) => (
                <button
                  key={src}
                  type="button"
                  onClick={() => setActiveImage(src)}
                  className={`h-16 w-16 overflow-hidden rounded-xl border transition-colors ${
                    activeImage === src ? 'border-sf-ink' : 'border-sf-line'
                  }`}
                >
                  <img src={src} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <h1 className="font-display text-[34px] leading-tight tracking-tight sm:text-[40px]">
            {product.display_name}
          </h1>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            {product.generic_name && <p className="text-[13px] text-sf-muted">{product.generic_name}</p>}
            <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${chip.className}`}>
              {chip.label}
            </span>
            <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${railBadge(product).className}`}>
              {railBadge(product).label}
            </span>
            {product.brand_name && <span className="text-[11px] text-sf-muted">· {product.brand_name}</span>}
          </div>

          {product.short_pitch && (
            <p className="mt-3 text-[14px] font-medium leading-snug text-sf-ink">{product.short_pitch}</p>
          )}

          {product.description && (
            <p className="mt-3 whitespace-pre-line text-[13px] leading-relaxed text-sf-muted">
              {product.description}
            </p>
          )}

          <div className="mt-6">
            <BuyBox product={product} onGuardedAdd={handleGuardedAdd} />
          </div>

          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-[11px] text-sf-muted">
            <span className="inline-flex items-center gap-1.5"><ShieldCheck className="h-3.5 w-3.5 text-sf-accent" /> Licensed US providers</span>
            {isLabPanel(product)
              ? <span className="inline-flex items-center gap-1.5"><Lock className="h-3.5 w-3.5 text-sf-accent" /> Lab requisition and instructions emailed</span>
              : <span className="inline-flex items-center gap-1.5"><Truck className="h-3.5 w-3.5 text-sf-accent" /> Free shipping over $50</span>}
            <span className="inline-flex items-center gap-1.5"><Lock className="h-3.5 w-3.5 text-sf-accent" /> Private intake</span>
          </div>

          <CertificateBlock product={product} />
        </div>
      </div>

      <div className="mt-10 space-y-4">
        <ProductTimeline prescription={prescription} lab={isLabPanel(product)} />

        {product.clinical_notes && (
          <details className="rounded-2xl border border-sf-line bg-sf-surface p-6" open>
            <summary className="cursor-pointer font-display text-[24px] tracking-tight">
              Clinical notes
            </summary>
            <p className="mt-3 whitespace-pre-line text-[13px] leading-relaxed text-sf-ink/85">
              {product.clinical_notes}
            </p>
          </details>
        )}

        {(product.coa_url || product.lot_number) && (
          <section className="rounded-2xl border border-sf-line bg-sf-surface p-6">
            <h2 className="font-display text-[24px] tracking-tight">Batch documentation</h2>
            <dl className="mt-3 grid gap-x-8 gap-y-2 text-[12px] sm:grid-cols-2">
              {product.lot_number && (
                <div className="flex justify-between border-b border-sf-line pb-1">
                  <dt className="text-sf-muted">Lot</dt>
                  <dd className="font-semibold">{product.lot_number}</dd>
                </div>
              )}
              {product.lab_name && (
                <div className="flex justify-between border-b border-sf-line pb-1">
                  <dt className="text-sf-muted">Laboratory</dt>
                  <dd className="font-semibold">{product.lab_name}</dd>
                </div>
              )}
              {product.purity_pct != null && (
                <div className="flex justify-between border-b border-sf-line pb-1">
                  <dt className="text-sf-muted">HPLC purity</dt>
                  <dd className="font-semibold">{product.purity_pct}%</dd>
                </div>
              )}
            </dl>
            {product.coa_url ? (
              <a
                href={product.coa_url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-block text-[12px] font-semibold text-sf-accent underline"
              >
                View lot certificate of analysis
              </a>
            ) : (
              <p className="mt-4 text-[12px] text-sf-muted">Report pending for this lot.</p>
            )}
          </section>
        )}

        <SafetyBlock product={product} />

        <section className="rounded-2xl border border-sf-line bg-sf-paper p-6">
          <h2 className="text-[13px] font-semibold">Regulatory notice</h2>
          <p className="mt-2 text-[11px] leading-relaxed text-sf-muted">
            {research
              ? COMPLIANCE.research
              : isCompounded(product)
                ? COMPLIANCE.compounded
                : product.fda_status === 'fda_approved'
                  ? 'This product is FDA-approved for its labeled indication. A licensed provider determines whether it is appropriate for you. Prescription required.'
                  : isLabPanel(product)
                  ? 'This is a diagnostic laboratory test for screening and monitoring. Results are not a diagnosis on their own and should be interpreted with a licensed provider alongside your history and medications.'
                  : 'This product is a dietary supplement. Statements have not been evaluated by the FDA. This product is not intended to diagnose, treat, cure, or prevent any disease.'}
          </p>
          {isPrescription(product) && (
            <p className="mt-2 text-[11px] leading-relaxed text-sf-muted">{COMPLIANCE.prescription}</p>
          )}
        </section>

        {!prescription && <BoughtTogether product={product} />}

        {related.length > 0 && (
          <section>
            <h2 className="mt-8 font-display text-[26px] tracking-tight">Related treatments</h2>
            <div className="mt-4 grid grid-cols-2 gap-4 lg:grid-cols-4">
              {related.map((item) => (
                <ProductTile key={item.id} product={item} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}