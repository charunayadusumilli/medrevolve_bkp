import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { SUPPORT_FAMILIES, SUPPORT_NOTE } from '@/lib/partner/telehealthServices';

export default function TelehealthSupport() {
  return (
    <section id="telehealth-support" className="border-t border-site-line bg-site-cream">
      <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8 md:py-16">
        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-site-rust">
          Complete telehealth support
        </p>
        <h2 className="mt-3 max-w-2xl font-display text-[30px] leading-tight tracking-tight text-site-moss sm:text-[38px]">
          One small task or the whole business.
        </h2>

        {SUPPORT_FAMILIES.map((family) => (
          <div key={family.id} id={family.id} className="mt-10">
            <h3 className="font-display text-[22px] text-site-moss">{family.name}</h3>
            <p className="mt-1 max-w-2xl text-[13px] text-site-greige">{family.blurb}</p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {family.services.map((s) => (
                <article key={s.slug} className="flex flex-col border border-site-line bg-site-surface p-5">
                  <h4 className="text-[15px] font-semibold text-site-moss">{s.name}</h4>
                  <p className="mt-2 text-[13px] leading-relaxed text-site-greige">{s.summary}</p>
                  <p className="mt-2 text-[12px] leading-relaxed text-site-greige">Includes: {s.includes}</p>
                  <Link
                    to={family.id === 'payments' ? '/payment-intake' : `/quote?service=${s.slug}`}
                    className="mt-auto inline-flex items-center gap-1.5 pt-4 text-[12px] font-semibold text-site-rust"
                  >
                    {family.id === 'payments' ? 'Start payment intake' : 'Request a quote'} <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </article>
              ))}
            </div>
          </div>
        ))}

        <p className="mt-8 max-w-3xl text-[11px] leading-relaxed text-site-greige">{SUPPORT_NOTE}</p>
      </div>
    </section>
  );
}
