import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { LANES } from '@/lib/consumer/lanes';
import CircleArrow from '@/components/consumer/film/CircleArrow';

/**
 * Audience tabs + peeking carousel. Tabs are the same lanes as the routes,
 * so a tab is also a deep link. The carousel peeks the next card on purpose.
 */
export default function AudienceTabs() {
  const [active, setActive] = useState(0);
  const scroller = useRef(null);
  const cards = useRef([]);

  useEffect(() => {
    const el = cards.current[active];
    if (el && scroller.current) {
      el.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    }
  }, [active]);

  const onKeyDown = (e) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    setActive((i) => {
      const next = e.key === 'ArrowRight' ? Math.min(LANES.length - 1, i + 1) : Math.max(0, i - 1);
      return next;
    });
  };

  return (
    <section className="border-y border-site-line bg-site-surface">
      <div className="mx-auto max-w-7xl px-5 pt-14 sm:px-8 md:pt-20">
        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-site-rust">Entry doors</p>
        <h2 className="mt-3 max-w-2xl font-display text-[32px] font-light leading-[1.04] tracking-tight text-site-moss sm:text-[48px]">
          Whichever door you came through, the first step is the same.
        </h2>

        <div
          role="group"
          aria-label="Care lanes"
          onKeyDown={onKeyDown}
          className="mt-8 flex gap-5 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {LANES.map((lane, i) => (
            <button
              key={lane.slug}
              aria-pressed={active === i}
              onClick={() => setActive(i)}
              className={`relative flex-shrink-0 pb-2 text-[13px] font-medium transition-colors ${
                active === i ? 'text-site-moss' : 'text-site-greige hover:text-site-moss'
              }`}
            >
              {lane.label}
              <span
                className={`absolute -bottom-px left-0 h-px w-full origin-left bg-site-rust transition-transform duration-300 ${
                  active === i ? 'scale-x-100' : 'scale-x-0'
                }`}
              />
            </button>
          ))}
        </div>
      </div>

      <div
        ref={scroller}
        className="mt-6 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-14 sm:px-8 md:pb-20 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {LANES.map((lane, i) => (
          <article
            key={lane.slug}
            ref={(el) => { cards.current[i] = el; }}
            data-lane={lane.slug}
            className={`w-[80%] flex-shrink-0 snap-center border-t pt-5 transition-opacity duration-500 sm:w-[46%] lg:w-[31%] ${
              active === i ? 'border-site-rust opacity-100' : 'border-site-line opacity-70'
            }`}
          >
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-site-rust">{lane.kicker}</p>
            <h3 className="mt-3 font-display text-[26px] font-light leading-tight tracking-tight text-site-moss">{lane.label}</h3>
            <p className="mt-2 min-h-[72px] text-[13px] leading-relaxed text-site-greige">{lane.sub}</p>
            <div className="mt-4 flex items-center justify-between">
              <Link to={`/care/${lane.slug}`} className="text-[12.5px] font-semibold text-site-moss underline decoration-site-line underline-offset-4">
                Enter this lane
              </Link>
              <CircleArrow to={`/care/${lane.slug}`} label={`Enter ${lane.label}`} size={40} />
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}