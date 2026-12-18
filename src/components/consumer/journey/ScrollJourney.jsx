import React, { useEffect, useRef, useState } from 'react';
import SceneArt from './SceneArt';

/** Literal classes only — Tailwind cannot see a computed name. */
const SHADE = {
  moss: 'bg-site-moss',
  cream: 'bg-site-cream',
  surface: 'bg-site-surface',
};

export default function ScrollJourney({ lane }) {
  const [active, setActive] = useState(0);
  const refs = useRef([]);

  useEffect(() => {
    const nodes = refs.current.filter(Boolean);
    if (!nodes.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            const i = Number(e.target.dataset.index);
            if (!Number.isNaN(i)) setActive(i);
          }
        });
      },
      { rootMargin: '-45% 0px -45% 0px', threshold: 0 },
    );
    nodes.forEach((n) => io.observe(n));
    return () => io.disconnect();
  }, [lane]);

  const chapter = lane.chapters[active] || lane.chapters[0];
  const dark = chapter.shade === 'moss';

  return (
    <section className="relative border-y border-site-line">
      <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 md:py-20">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-site-rust">
              The journey, in six chapters
            </p>
            <h2 className="mt-3 font-display text-[30px] leading-tight tracking-tight text-site-moss sm:text-[42px]">
              What actually happens, step by step
            </h2>
          </div>
          <div className="hidden items-center gap-1.5 md:flex" aria-hidden="true">
            {lane.chapters.map((c, i) => (
              <span
                key={c.key}
                className={`h-1.5 rounded-full transition-all duration-500 ${i === active ? 'w-8 bg-site-rust' : 'w-3 bg-site-line'}`}
              />
            ))}
          </div>
        </div>

        <div className="lg:grid lg:grid-cols-[0.92fr_1.08fr] lg:gap-16">
          {/* Sticky visual — the thing that stays while the story moves */}
          <div className="hidden lg:block">
            <div className="sticky top-24">
              <div className={`rounded-[32px] p-6 transition-colors duration-700 ${SHADE[chapter.shade] || SHADE.cream}`}>
                <div className="flex items-baseline justify-between">
                  <span className={`font-mono text-[11px] font-semibold tracking-[0.2em] ${dark ? 'text-site-cream/60' : 'text-site-rust'}`}>
                    {chapter.num} / {String(lane.chapters.length).padStart(2, '0')}
                  </span>
                  <span className={`text-[11px] ${dark ? 'text-site-cream/50' : 'text-site-greige'}`}>{lane.label}</span>
                </div>
                <h3 className={`mt-2 font-display text-[26px] leading-tight tracking-tight ${dark ? 'text-site-cream' : 'text-site-moss'}`}>
                  {chapter.title}
                </h3>
                <SceneArt step={chapter.key} className="mt-5 aspect-[4/5] w-full bg-site-surface" />
              </div>
            </div>
          </div>

          {/* Chapters */}
          <div>
            {lane.chapters.map((c, i) => (
              <section
                key={c.key}
                data-index={i}
                ref={(el) => { refs.current[i] = el; }}
                aria-current={i === active ? 'step' : undefined}
                className="flex min-h-[58vh] flex-col justify-center border-b border-site-line py-12 last:border-b-0 md:min-h-[64vh]"
              >
                <div className="flex items-center gap-3">
                  <span className={`font-mono text-[11px] font-semibold tracking-[0.2em] ${i === active ? 'text-site-rust' : 'text-site-greige'}`}>
                    {c.num}
                  </span>
                  <span className="h-px flex-1 bg-site-line" />
                </div>
                <h3 className="mt-4 font-display text-[27px] leading-tight tracking-tight text-site-moss sm:text-[34px]">
                  {c.title}
                </h3>
                <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-site-greige">{c.body}</p>
                <SceneArt step={c.key} className="mt-6 aspect-[16/10] w-full lg:hidden" />
              </section>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}