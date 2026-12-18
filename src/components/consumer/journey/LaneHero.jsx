import React from 'react';
import { ArrowRight } from 'lucide-react';

export default function LaneHero({ lane }) {
  return (
    <section className="relative overflow-hidden bg-site-moss text-site-cream">
      <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-32 h-[420px] w-[420px] rounded-full bg-site-rust/25 blur-3xl" />
      <div className="relative mx-auto max-w-7xl px-5 pb-12 pt-14 sm:px-8 md:pb-16 md:pt-20">
        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-site-cream/60">{lane.kicker}</p>
        <h1 className="mt-4 max-w-3xl font-display text-[38px] leading-[1.03] tracking-tight sm:text-[58px]">
          {lane.headline}
        </h1>
        <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-site-cream/70">{lane.sub}</p>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <a href="#start" className="inline-flex items-center gap-2 rounded-full bg-site-cream px-6 py-3 text-[13px] font-semibold text-site-moss transition-opacity hover:opacity-90">
            Start the 3-minute check <ArrowRight className="h-4 w-4" />
          </a>
          <a href="#options" className="inline-flex items-center rounded-full border border-site-cream/25 px-6 py-3 text-[13px] font-semibold text-site-cream/85">
            See what is available
          </a>
        </div>
        <p className="mt-4 text-[11.5px] text-site-cream/50">
          A prescription is not guaranteed · No insurance required · US residents 18+
        </p>

        <ol className="mt-10 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
          {lane.chapters.map((c) => (
            <li key={c.key} className="rounded-xl border border-site-cream/15 p-3">
              <span className="font-mono text-[10px] font-semibold tracking-[0.18em] text-site-rust">{c.num}</span>
              <p className="mt-1.5 text-[12px] font-medium leading-snug text-site-cream/80">{c.title}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}