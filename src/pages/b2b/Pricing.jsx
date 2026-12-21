import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';
import { applyStoreSeo } from '@/lib/storefront/seo';
import RuoWhatYouGet from '@/components/b2b/RuoWhatYouGet';
import { BUNDLE_SERVICE, PLATFORM_SERVICES, PARTNER_SERVICES, PRICE_NOTE } from '@/lib/partner/offerings';

const SERVICES = [...PARTNER_SERVICES, ...PLATFORM_SERVICES];

export default function Pricing() {
  useEffect(() => {
    applyStoreSeo({
      title: 'Pricing — thirteen services, intake first | MedRevolve',
      description:
        'Every MedRevolve B2B service priced individually, from $499. Intake first, no card required. The whole-platform package is optional at $4,999.',
      path: '/pricing',
    });
  }, []);

  return (
    <main className="bg-[#f7f3e9] text-[#22302a]">
      <section className="relative overflow-hidden">
        <div aria-hidden="true" className="lane-breathe pointer-events-none absolute -right-32 top-10 h-[420px] w-[420px] rounded-full bg-[#cbd6bd]/60 blur-3xl" />
        <div className="relative mx-auto max-w-7xl px-6 py-24 sm:px-10 lg:px-16 lg:py-32">
          <p className="flex items-center gap-4 text-[10px] font-medium uppercase tracking-[0.34em] text-[#22302a]/55"><span className="h-px w-12 bg-[#22302a]/35" />B2B pricing</p>
          <h1 className="mt-8 max-w-4xl font-display text-[52px] font-light leading-[0.98] tracking-[-0.02em] sm:text-[80px]">Thirteen services.<br /><em className="font-light italic text-[#5c7355]">Priced plainly.</em></h1>
          <p className="mt-8 max-w-2xl text-[16px] font-light leading-relaxed text-[#22302a]/70">Each service below is a real price, from $499. Take one, or take several. Intake comes first and no card is required to get your quote; payment is only offered after your intake is complete.</p>
          <div className="mt-10 flex flex-wrap gap-3">
            <Link to="/quote" className="inline-flex min-h-[56px] items-center gap-3 rounded-full bg-[#22302a] px-7 text-[15px] font-semibold text-[#f3efe4] shadow-xl transition-transform hover:scale-[1.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-site-rust">Start with intake <ArrowRight className="h-5 w-5" aria-hidden="true" /></Link>
            <Link to="/services" className="inline-flex min-h-[56px] items-center rounded-full border border-[#22302a]/30 px-7 text-[15px] font-medium hover:border-[#22302a]">See what each includes</Link>
            <Link to="/Contact" className="inline-flex min-h-[56px] items-center rounded-full border border-[#22302a]/20 px-7 text-[15px] font-medium hover:border-[#22302a]">Talk to us</Link>
          </div>
          <p className="mt-6 max-w-2xl text-[13px] font-light leading-relaxed text-[#22302a]/60">Intake first. No card, no upfront payment and no card verification are required to get a quote.</p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 pb-16 sm:px-10 lg:px-16">
        <div className="rounded-[24px] border border-[#9a6b3f]/45 bg-[#f3efe4] p-7 sm:p-10">
          <p className="text-[10px] font-medium uppercase tracking-[0.3em] text-[#9a6b3f]">Featured service</p>
          <h2 className="mt-4 max-w-2xl font-display text-[30px] font-light leading-tight tracking-tight sm:text-[40px]">RUO Safeguard Audit — $499 one-time</h2>
          <p className="mt-3 max-w-2xl text-[15px] font-light leading-relaxed text-[#22302a]/70">Enter your website URL and we will scan and crawl your website as part of your complete RUO Safeguard Audit — $499 one-time. Intake comes first, so no card is required to get your quote.</p>
          <RuoWhatYouGet className="mt-6 max-w-2xl" />
          <Link
            to="/quote?service=ruo-safeguard-audit"
            className="mt-6 inline-flex min-h-[56px] items-center gap-3 rounded-full bg-[#22302a] px-7 text-[15px] font-semibold text-[#f3efe4] shadow-xl transition-transform hover:scale-[1.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-site-rust"
          >
            Start RUO audit — enter your website <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </Link>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 pb-20 sm:px-10 lg:px-16">
        <h2 className="font-display text-[36px] font-light tracking-tight sm:text-[48px]">The thirteen services</h2>
        <ul className="mt-10 grid gap-0 sm:grid-cols-2">
          {SERVICES.map((service, i) => (
            <li key={service.slug} className="flex items-baseline justify-between gap-6 border-t border-[#22302a]/15 px-2 py-6 last:border-b sm:[&:nth-last-child(2)]:border-b">
              <span className="flex items-baseline gap-4">
                <span className="font-display text-[15px] italic text-[#9a6b3f]">{String(i + 1).padStart(2, '0')}</span>
                <Link to={`/services/${service.slug}`} className="text-[15px] font-light leading-relaxed underline decoration-[#22302a]/20 underline-offset-4 hover:decoration-[#22302a]">{service.name}</Link>
              </span>
              <span className="shrink-0 font-mono text-[13px] font-semibold text-[#5c7355]">{service.price}</span>
            </li>
          ))}
        </ul>
        <p className="mt-6 max-w-3xl text-[12px] font-light leading-relaxed text-[#22302a]/60">{PRICE_NOTE}</p>
      </section>

      <section className="mx-auto max-w-7xl px-6 pb-24 sm:px-10 lg:px-16 lg:pb-32">
        <div className="rounded-[24px] border border-[#22302a]/15 bg-[#f3efe4] p-8 sm:p-12">
          <p className="text-[10px] font-medium uppercase tracking-[0.3em] text-[#22302a]/50">Optional</p>
          <h2 className="mt-5 max-w-2xl font-display text-[34px] font-light leading-tight tracking-tight sm:text-[44px]">The whole-platform package, if you would rather not buy service by service.</h2>
          <p className="mt-4 max-w-2xl text-[15px] font-light leading-relaxed text-[#22302a]/70">One engagement across every platform service for a single optional {BUNDLE_SERVICE.price}. It is never the default and never required: the thirteen services above can be bought individually, and the package is only offered after intake if it suits you.</p>
          <ul className="mt-8 grid gap-0 sm:grid-cols-2">
            {BUNDLE_SERVICE.included.map((item, i) => (
              <li key={item} className="flex items-baseline gap-4 border-t border-[#22302a]/15 px-2 py-5 last:border-b sm:[&:nth-last-child(2)]:border-b">
                <span className="font-display text-[15px] italic text-[#9a6b3f]">{String(i + 1).padStart(2, '0')}</span>
                <Check className="h-4 w-4 shrink-0 translate-y-0.5 text-[#5c7355]" aria-hidden="true" />
                <span className="text-[15px] font-light leading-relaxed">{item}</span>
              </li>
            ))}
          </ul>
          <div className="mt-10 flex flex-wrap gap-3">
            <Link to="/quote" className="inline-flex min-h-[56px] items-center gap-3 rounded-full bg-[#22302a] px-7 text-[15px] font-semibold text-[#f3efe4] shadow-xl transition-transform hover:scale-[1.02]">Start with intake <ArrowRight className="h-5 w-5" aria-hidden="true" /></Link>
            <Link to="/quote?service=full-platform-bundle" className="inline-flex min-h-[56px] items-center rounded-full border border-[#22302a]/30 px-7 text-[15px] font-medium hover:border-[#22302a]">Quote the optional package</Link>
          </div>
          <p className="mt-6 max-w-3xl border-t border-[#22302a]/15 pt-6 text-[13px] font-light leading-relaxed text-[#22302a]/60">Licensing, signed partners and state coverage are confirmed before launch. This is business pricing for operators; it is not a consumer treatment price.</p>
        </div>
      </section>
    </main>
  );
}