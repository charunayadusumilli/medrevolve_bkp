import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';
import { applyStoreSeo } from '@/lib/storefront/seo';

const INCLUDED = ['Entity formation and setup', 'Your branded storefront and domain', 'Provider network and patient intake', 'Pharmacy integration and order routing', 'Payment integration on your own checkout', 'Product catalog build and import', 'Marketing integration: channels, tracking, lifecycle flows', 'Your business portal: sales, products and customers in one view'];

export default function Pricing() {
  useEffect(() => { applyStoreSeo({ title: 'Pricing — $4,999 complete package | MedRevolve', description: 'The MedRevolve complete B2B package is $4,999: storefront, providers, pharmacy, payments and compliance setup under your brand.', path: '/pricing' }); }, []);
  return (
    <main className="bg-[#f7f3e9] text-[#22302a]">
      <section className="relative overflow-hidden">
        <div aria-hidden="true" className="lane-breathe pointer-events-none absolute -right-32 top-10 h-[420px] w-[420px] rounded-full bg-[#cbd6bd]/60 blur-3xl" />
        <div className="relative mx-auto max-w-7xl px-6 py-24 sm:px-10 lg:px-16 lg:py-32">
          <p className="flex items-center gap-4 text-[10px] font-medium uppercase tracking-[0.34em] text-[#22302a]/55"><span className="h-px w-12 bg-[#22302a]/35" />B2B pricing</p>
          <h1 className="mt-8 max-w-4xl font-display text-[52px] font-light leading-[0.98] tracking-[-0.02em] sm:text-[80px]">One complete package.<br /><em className="font-light italic text-[#5c7355]">$4,999.</em></h1>
          <p className="mt-8 max-w-2xl text-[16px] font-light leading-relaxed text-[#22302a]/70">The $4,999 complete package covers the build, providers, pharmacy, payments and compliance setup for your clinic, med spa, pharmacy or brand. Ongoing terms are set out in your proposal before you commit.</p>
          <div className="mt-10 flex flex-wrap gap-3">
            <Link to="/launch" className="inline-flex min-h-[56px] items-center gap-3 rounded-full bg-[#22302a] px-7 text-[15px] font-semibold text-[#f3efe4] shadow-xl transition-transform hover:scale-[1.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-site-rust">Start your launch <ArrowRight className="h-5 w-5" aria-hidden="true" /></Link>
            <Link to="/services" className="inline-flex min-h-[56px] items-center rounded-full border border-[#22302a]/30 px-7 text-[15px] font-medium hover:border-[#22302a]">See platform modules</Link>
            <Link to="/Contact" className="inline-flex min-h-[56px] items-center rounded-full border border-[#22302a]/20 px-7 text-[15px] font-medium hover:border-[#22302a]">Talk to us</Link>
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-6 pb-24 sm:px-10 lg:px-16 lg:pb-32">
        <h2 className="font-display text-[36px] font-light tracking-tight sm:text-[48px]">What the complete package includes</h2>
        <ul className="mt-10 grid gap-0 sm:grid-cols-2">
          {INCLUDED.map((item, i) => (
            <li key={item} className="flex items-baseline gap-4 border-t border-[#22302a]/15 px-2 py-6 last:border-b sm:[&:nth-last-child(2)]:border-b">
              <span className="font-display text-[15px] italic text-[#9a6b3f]">{String(i + 1).padStart(2, '0')}</span>
              <Check className="h-4 w-4 shrink-0 translate-y-0.5 text-[#5c7355]" aria-hidden="true" />
              <span className="text-[15px] font-light leading-relaxed">{item}</span>
            </li>
          ))}
        </ul>
        <p className="mt-10 max-w-3xl border-t border-[#22302a]/15 pt-6 text-[13px] font-light leading-relaxed text-[#22302a]/60">Licensing, signed partners and state coverage are confirmed before launch. This is business pricing for operators; it is not a consumer treatment price.</p>
      </section>
    </main>
  );
}
