import React from 'react';
import { Link } from 'react-router-dom';
import { Check } from 'lucide-react';
import { SECTIONS, IMAGE_NOTE } from '@/lib/consumer/care';

export default function CategorySections() {
  return (
    <div className="mx-auto max-w-7xl space-y-6 px-5 py-6 sm:px-8">
      {SECTIONS.map((s, i) => (
        <section key={s.id} id={s.id} className="grid scroll-mt-24 overflow-hidden rounded-3xl border border-site-line bg-site-surface md:grid-cols-2">
          <img src={s.image} alt="" loading="lazy" className={`h-64 w-full object-cover md:h-full md:max-h-[520px] ${i % 2 ? 'md:order-2' : ''}`} />
          <div className="flex flex-col justify-center p-7 sm:p-10">
            <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-site-rust">{s.kicker}{s.soon && ' · Coming soon'}</p>
            <h2 className="mt-3 font-display text-[30px] leading-tight tracking-tight text-site-moss sm:text-[38px]">{s.title}</h2>
            <p className="mt-3 text-[15px] leading-relaxed text-site-greige">{s.body}</p>
            <ul className="mt-5 space-y-2">
              {s.points.map((point) => (
                <li key={point} className="flex items-start gap-2 text-[14px] text-site-moss"><Check className="mt-0.5 h-4 w-4 shrink-0 text-site-rust" />{point}</li>
              ))}
            </ul>
            {!s.soon && (
              <Link to={s.to} className="mt-7 inline-flex self-start rounded-full bg-site-moss px-6 py-3 text-[13px] font-semibold text-site-cream transition-opacity hover:opacity-90">{s.cta}</Link>
            )}
            {s.note && <p className="mt-4 text-[11px] leading-relaxed text-site-greige">{s.note}</p>}
          </div>
        </section>
      ))}
      <p className="text-[11px] text-site-greige">{IMAGE_NOTE}</p>
    </div>
  );
}
