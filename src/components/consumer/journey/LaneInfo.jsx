import React from 'react';
import { Link } from 'react-router-dom';
import { otherLanes } from '@/lib/consumer/lanes';

export default function LaneInfo({ lane }) {
  return (
    <>
      <section className="border-y border-site-line bg-site-cream">
        <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 md:py-24">
          <div className="flex flex-wrap items-baseline justify-between gap-4">
            <h2 className="max-w-xl font-display text-[32px] font-light leading-[1.05] tracking-tight text-site-moss sm:text-[46px]">
              What is worth knowing before you start
            </h2>
            <p className="max-w-xs text-[12px] leading-relaxed text-site-greige">
              Written for this lane only. Nothing here is a promise about how you will feel.
            </p>
          </div>

          <div className="mt-10 grid gap-x-10 border-t border-site-line sm:grid-cols-3">
            {lane.education.map((e, i) => (
              <article key={e.title} className="border-b border-site-line py-6">
                <span className="font-mono text-[10px] font-semibold tracking-[0.18em] text-site-rust">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <h3 className="mt-2 text-[15px] font-medium leading-snug text-site-moss">{e.title}</h3>
                <p className="mt-2 text-[13px] leading-relaxed text-site-greige">{e.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-5 py-16 sm:px-8 md:py-20">
        <h2 className="font-display text-[30px] font-light leading-tight tracking-tight text-site-moss sm:text-[40px]">
          Questions people ask
        </h2>
        <div className="mt-6 divide-y divide-site-line border-t border-site-line">
          {lane.faq.map((f) => (
            <details key={f.q} className="group py-4">
              <summary className="flex cursor-pointer items-baseline justify-between gap-4 text-[15px] font-medium text-site-moss">
                {f.q}
                <span aria-hidden="true" className="text-site-rust transition-transform duration-300 group-open:rotate-45">+</span>
              </summary>
              <p className="mt-2 max-w-xl text-[13.5px] leading-relaxed text-site-greige">{f.a}</p>
            </details>
          ))}
        </div>

        <h2 className="mt-14 text-[13px] font-semibold uppercase tracking-[0.14em] text-site-moss">Important safety information</h2>
        <p className="mt-3 max-w-xl text-[13px] leading-relaxed text-site-greige">{lane.safety}</p>

        <div className="mt-14 border-t border-site-line pt-8">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-site-rust">Other lanes</p>
          <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
            {otherLanes(lane.slug).map((l) => (
              <Link
                key={l.slug}
                to={`/care/${l.slug}`}
                className="border-b border-site-line pb-0.5 text-[13px] font-medium text-site-moss transition-colors hover:border-site-rust hover:text-site-rust"
              >
                {l.label}
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}