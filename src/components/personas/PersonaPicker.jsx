import React from 'react';
import { Link } from 'react-router-dom';
import { PERSONAS } from '@/lib/personas';
import CircleArrow from '@/components/consumer/film/CircleArrow';

/** Reusable persona block. Hairlines, numbered, every door ends somewhere real. */
export default function PersonaPicker({ heading = 'Who are you here as?', note = 'Six doors. Each one ends in a real next step.' }) {
  return (
    <section className="border-t border-site-line bg-site-surface">
      <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 md:py-20">
        <div className="flex flex-wrap items-baseline justify-between gap-4">
          <h2 className="max-w-xl font-display text-[30px] font-light leading-[1.05] tracking-tight text-site-moss sm:text-[44px]">
            {heading}
          </h2>
          <p className="max-w-xs text-[12px] leading-relaxed text-site-greige">{note}</p>
        </div>

        <div className="mt-9 grid gap-x-10 border-t border-site-line sm:grid-cols-2 lg:grid-cols-3">
          {PERSONAS.map((p, i) => (
            <article key={p.id} className="flex flex-col border-b border-site-line py-6">
              <span className="font-mono text-[10px] font-semibold tracking-[0.18em] text-site-rust">
                {String(i + 1).padStart(2, '0')}
              </span>
              <h3 className="mt-2 font-display text-[24px] font-light leading-tight tracking-tight text-site-moss">{p.label}</h3>
              <p className="mt-2 flex-1 text-[13px] leading-relaxed text-site-greige">{p.line}</p>

              <div className="mt-5 flex items-center justify-between border-t border-site-line pt-3">
                <Link to={p.to} className="text-[12.5px] font-semibold text-site-moss underline decoration-site-line underline-offset-4">
                  {p.cta}
                </Link>
                <CircleArrow to={p.to} label={p.cta} size={40} />
              </div>

              {p.secondary && (
                <Link to={p.secondary.to} className="mt-2 text-[11.5px] text-site-greige underline underline-offset-4">
                  Already set up? {p.secondary.label}
                </Link>
              )}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}