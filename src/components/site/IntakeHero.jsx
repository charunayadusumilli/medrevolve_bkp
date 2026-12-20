import React from 'react';

/** Forest hero band used by the provider and pharmacy intake pages. */
export default function IntakeHero({ eyebrow, title, accent, sub }) {
  return (
    <section className="relative overflow-hidden bg-site-moss text-site-cream">
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#22302A] to-[#1F2D27]" />
      <div className="pointer-events-none absolute -right-24 -top-20 h-72 w-72 rounded-full bg-site-rust/25 blur-[90px]" />
      <div className="relative mx-auto max-w-4xl px-5 pb-12 pt-12 sm:px-8 md:pb-16 md:pt-16">
        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-site-rust">{eyebrow}</p>
        <h1 className="mt-4 font-display text-[34px] leading-[1.06] tracking-tight sm:text-[48px]">
          {title}
          <span className="mt-1 block italic text-site-rust">{accent}</span>
        </h1>
        <p className="mt-4 max-w-2xl text-[14.5px] leading-relaxed text-site-cream/70">{sub}</p>
      </div>
    </section>
  );
}