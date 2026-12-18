import React from 'react';
import { worldFor } from '@/lib/consumer/worlds';

/**
 * Honest proof: the process, who reviews it and the safety steps.
 * No outcomes, no testimonials, no before-and-after, no invented numbers.
 */
export default function ProofBand({ lane }) {
  const world = worldFor(lane.slug);
  if (!world.proof?.length) return null;

  return (
    <section className="border-b border-site-line bg-site-surface">
      <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 md:py-20">
        <div className="flex flex-wrap items-baseline justify-between gap-4">
          <h2 className="max-w-lg font-display text-[28px] font-light leading-[1.08] tracking-tight text-site-moss sm:text-[40px]">
            What you can actually check
          </h2>
          <p className="max-w-xs text-[11.5px] leading-relaxed text-site-greige">
            Process, credentials and safety steps. No testimonials, no before-and-after, no promised outcomes.
          </p>
        </div>

        <div className="mt-8 grid gap-x-10 border-t border-site-line sm:grid-cols-3">
          {world.proof.map((item, i) => (
            <article key={item.title} className="border-b border-site-line py-6 sm:border-b-0 sm:border-r sm:pr-8 sm:last:border-r-0">
              <span className="font-mono text-[10px] font-semibold tracking-[0.18em] text-site-rust">
                {String(i + 1).padStart(2, '0')}
              </span>
              <h3 className="mt-2 font-display text-[20px] font-light leading-tight tracking-tight text-site-moss">{item.title}</h3>
              <p className="mt-2 text-[12.5px] leading-relaxed text-site-greige">{item.body}</p>
            </article>
          ))}
        </div>

        <p className="mt-6 text-[11px] leading-relaxed text-site-greige">
          {lane.label} · {world.tone}. Clinical services are delivered by independently licensed providers; pharmacy
          fulfilment by state-licensed partners.
        </p>
      </div>
    </section>
  );
}