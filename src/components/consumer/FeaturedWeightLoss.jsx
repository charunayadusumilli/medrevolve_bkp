import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { priceDisplay } from '@/lib/storefront/catalog';

/** The featured category: prescription GLP-1 care, in catalog order, prices from the records. */
const FEATURED = [
  'compounded-semaglutide',
  'compounded-tirzepatide',
  'semaglutide-microdose',
  'tirzepatide-microdose',
  'sublingual-semaglutide',
  'wegovy',
  'ozempic',
  'zepbound',
  'mounjaro',
];

export const FEATURED_LABEL =
  'Prescription-based — Synchronous clinician consultation & Good Faith Exam ready';

export default function FeaturedWeightLoss({ safety, labelLinks = [], trademarkNote = '' }) {
  const [products, setProducts] = useState(null);

  useEffect(() => {
    let live = true;
    base44.entities.StorefrontProduct
      .filter({ slug: { $in: FEATURED }, rail: 'prescription' }, { limit: 20 })
      .then((page) => {
        const items = page.items || page || [];
        if (live) setProducts(FEATURED.map((s) => items.find((p) => p.slug === s)).filter(Boolean));
      })
      .catch(() => live && setProducts([]));
    return () => { live = false; };
  }, []);

  return (
    <section id="weight-loss" className="scroll-mt-20 border-b border-site-line bg-site-cream">
      <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 md:py-24">
        <div className="grid gap-8 md:grid-cols-[1.25fr_0.75fr] md:items-end">
          <div>
            <p className="flex items-center gap-4 font-mono text-[10px] font-medium uppercase tracking-[0.34em] text-site-greige">
              <span className="h-px w-12 bg-site-moss/35" />
              MedRevolve · Weight Loss — featured
            </p>
            <h2 className="mt-6 max-w-3xl font-display text-[40px] font-light leading-[1.03] tracking-[-0.02em] text-site-moss sm:text-[58px]">
              Prescription GLP-1 weight care, with the price up front.
            </h2>
          </div>
          <div>
            <p className="text-[14px] leading-relaxed text-site-greige">
              Compounded and branded options, all prescription-based. Sign up and complete your assessment, and a
              licensed clinician decides what, if anything, is prescribed. Nothing is charged before a clinician
              approves treatment.
            </p>
            <Link
              to="/care/weight-loss"
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-site-moss px-5 py-3 text-[13px] font-semibold text-site-cream"
            >
              Explore weight care <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        {products === null ? (
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURED.map((s) => <div key={s} className="h-52 animate-pulse rounded-2xl bg-site-surface" />)}
          </div>
        ) : (
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((p) => {
              const price = priceDisplay(p);
              return (
                <article key={p.slug} className="flex flex-col rounded-2xl border border-site-line bg-site-surface p-5">
                  <p className="font-mono text-[9.5px] font-semibold uppercase leading-relaxed tracking-[0.1em] text-site-rust">
                    {FEATURED_LABEL}
                  </p>
                  <h3 className="mt-3 font-display text-[22px] font-light leading-tight tracking-tight text-site-moss">
                    {p.display_name}
                  </h3>
                  <p className="mt-3 text-[20px] font-semibold leading-none text-site-moss">{price.primary}</p>
                  <p className="mt-1.5 text-[11px] leading-relaxed text-site-greige">{price.secondary}</p>
                  <Link
                    to={`/product/${p.slug}`}
                    className="mt-auto inline-flex items-center justify-between gap-2 border-t border-site-line pt-3 text-[12.5px] font-semibold text-site-moss"
                  >
                    View details <ArrowRight className="h-3.5 w-3.5 text-site-rust" />
                  </Link>
                </article>
              );
            })}
          </div>
        )}

        <p className="mt-10 max-w-3xl border-t border-site-line pt-6 text-[12px] font-light leading-relaxed text-site-greige">
          <strong className="font-medium">Important safety information.</strong> {safety} Prescribing information:{' '}
          {labelLinks.map((l) => (
            <a key={l.name} href={l.href} target="_blank" rel="noopener noreferrer" className="mr-3 underline underline-offset-4">{l.name}</a>
          ))}
          {trademarkNote}
        </p>
        <p className="mt-3 max-w-3xl text-[11px] leading-relaxed text-site-greige">
          GLP-1 weight management is provider-supervised and prescription-only. A prescription is issued only if clinically appropriate, and a prescription is never guaranteed. Compounded medications are not FDA-approved and are prepared by state-licensed pharmacies. Prices exclude taxes and are
          charged only after a clinician approves treatment. State availability is confirmed at intake.
        </p>
      </div>
    </section>
  );
}