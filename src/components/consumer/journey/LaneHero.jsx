import React from 'react';
import CircleArrow from '@/components/consumer/film/CircleArrow';

export default function LaneHero({ lane }) {
  return (
    <section className="relative overflow-hidden bg-site-moss text-site-cream">
      <div aria-hidden="true" className="pointer-events-none absolute -right-40 -top-40 h-[520px] w-[520px] rounded-full bg-site-rust/20 blur-3xl" />
      <div className="relative mx-auto max-w-7xl px-5 pb-10 pt-16 sm:px-8 md:pb-14 md:pt-24">
        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.24em] text-site-cream/55">{lane.kicker}</p>

        <h1 className="mt-6 max-w-4xl font-display text-[42px] font-light leading-[0.98] tracking-tight sm:text-[72px] lg:text-[88px]">
          {lane.headline}
        </h1>

        <div className="mt-10 grid gap-6 border-t border-site-cream/20 pt-7 sm:grid-cols-[1.5fr_auto] sm:items-end">
          <div>
            <p className="max-w-xl text-[15px] font-light leading-relaxed text-site-cream/70">{lane.sub}</p>
            <p className="mt-4 text-[11.5px] text-site-cream/45">
              A prescription is not guaranteed · No insurance required · US residents 18+
            </p>
          </div>
          <div className="flex items-center gap-5">
            <a href="#start" className="text-[13px] font-semibold text-site-cream underline decoration-site-cream/40 underline-offset-4">
              Start the 3-minute check
            </a>
            <CircleArrow href="#start" label="Start the check" tone="cream" size={60} />
          </div>
        </div>

        <ol className="mt-12 grid grid-cols-2 gap-x-6 gap-y-0 border-t border-site-cream/15 sm:grid-cols-3 lg:grid-cols-6">
          {lane.chapters.map((c) => (
            <li key={c.key} className="border-b border-site-cream/15 py-4 sm:border-b-0 sm:py-5">
              <span className="font-mono text-[10px] font-semibold tracking-[0.18em] text-site-rust">{c.num}</span>
              <p className="mt-1.5 text-[12px] font-light leading-snug text-site-cream/75">{c.title}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}