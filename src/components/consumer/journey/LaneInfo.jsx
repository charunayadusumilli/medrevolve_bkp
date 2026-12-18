import React from 'react';
import { Link } from 'react-router-dom';
import { otherLanes } from '@/lib/consumer/lanes';

export default function LaneInfo({ lane }) {
  return (
    <>
      <section className="border-y border-site-line bg-site-cream">
        <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 md:py-20">
          <h2 className="font-display text-[28px] leading-tight tracking-tight text-site-moss sm:text-[36px]">
            What is worth knowing before you start
          </h2>
          <div className="mt-8 grid gap-3 sm:grid-cols-3">
            {lane.education.map((e) => (
              <article key={e.title} className="rounded-2xl border border-site-line bg-site-surface p-5">
                <h3 className="text-[15px] font-semibold text-site-moss">{e.title}</h3>
                <p className="mt-2 text-[13px] leading-relaxed text-site-greige">{e.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-5 py-14 sm:px-8">
        <h2 className="font-display text-[28px] tracking-tight text-site-moss sm:text-[34px]">Questions people ask</h2>
        <div className="mt-6 divide-y divide-site-line border-y border-site-line">
          {lane.faq.map((f) => (
            <details key={f.q} className="py-4">
              <summary className="cursor-pointer text-[15px] font-semibold text-site-moss">{f.q}</summary>
              <p className="mt-2 text-[14px] leading-relaxed text-site-greige">{f.a}</p>
            </details>
          ))}
        </div>

        <h2 className="mt-12 text-[14px] font-semibold text-site-moss">Important safety information</h2>
        <p className="mt-2 text-[13px] leading-relaxed text-site-greige">{lane.safety}</p>

        <div className="mt-12 border-t border-site-line pt-8">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-site-rust">Other lanes</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {otherLanes(lane.slug).map((l) => (
              <Link
                key={l.slug}
                to={`/care/${l.slug}`}
                className="rounded-full border border-site-line px-4 py-2 text-[12.5px] font-medium text-site-moss transition-colors hover:border-site-rust hover:text-site-rust"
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