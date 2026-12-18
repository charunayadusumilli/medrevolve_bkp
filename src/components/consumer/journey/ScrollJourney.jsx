import React, { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import SceneArt from './SceneArt';
import RingProgress from '@/components/consumer/film/RingProgress';

/** Literal classes only — Tailwind cannot see a computed name. */
const SHADE = { moss: 'bg-site-moss', cream: 'bg-site-cream', surface: 'bg-site-surface' };
const HEADING = { moss: 'text-site-cream', cream: 'text-site-moss', surface: 'text-site-moss' };
const MUTED = { moss: 'text-site-cream/60', cream: 'text-site-greige', surface: 'text-site-greige' };
const LINE = { moss: 'border-site-cream/20', cream: 'border-site-line', surface: 'border-site-line' };

/**
 * Scroll film: one chapter per viewport, a sticky animated visual, shades that
 * bleed into each other, slow parallax and a ring that fills as you go.
 */
export default function ScrollJourney({ lane }) {
  const [active, setActive] = useState(0);
  const refs = useRef([]);
  const film = useRef(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: film, offset: ['start end', 'end start'] });
  const drift = useTransform(scrollYProgress, [0, 1], ['-3.5%', '3.5%']);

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

  const total = lane.chapters.length;
  const chapter = lane.chapters[active] || lane.chapters[0];
  const shade = chapter.shade || 'cream';
  const dark = shade === 'moss';

  return (
    <section ref={film} className={`relative transition-colors duration-[900ms] ease-out ${SHADE[shade] || SHADE.cream}`}>
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="lg:grid lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
          {/* Sticky visual */}
          <div className="hidden lg:block">
            <div className="sticky top-20 py-14">
              <div className="flex items-center justify-between">
                <RingProgress value={(active + 1) / total} size={46} label={chapter.num} tone={dark ? 'cream' : 'rust'} />
                <span className={`font-mono text-[10px] font-semibold uppercase tracking-[0.2em] ${MUTED[shade]}`}>
                  {lane.label}
                </span>
              </div>

              <motion.div style={reduce ? undefined : { y: drift }} className="mt-6">
                <motion.div
                  key={chapter.key}
                  initial={reduce ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.9, ease: 'easeOut' }}
                >
                  <SceneArt step={chapter.key} className="aspect-[4/5] w-full" />
                </motion.div>
              </motion.div>

              <p className={`mt-5 font-display text-[22px] font-light leading-snug tracking-tight ${HEADING[shade]}`}>
                {chapter.title}
              </p>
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
                className={`flex min-h-[86vh] flex-col justify-center border-t py-16 lg:min-h-screen ${LINE[shade]}`}
              >
                <div className="flex items-baseline gap-5">
                  <span className={`font-display text-[52px] font-light leading-none tracking-tight sm:text-[64px] ${dark ? 'text-site-cream/25' : 'text-site-moss/20'}`}>
                    {c.num}
                  </span>
                  <span className={`font-mono text-[10px] font-semibold uppercase tracking-[0.2em] ${MUTED[shade]}`}>
                    of {String(total).padStart(2, '0')}
                  </span>
                </div>

                <h3 className={`mt-4 max-w-xl font-display text-[30px] font-light leading-[1.06] tracking-tight sm:text-[44px] ${HEADING[shade]}`}>
                  {c.title}
                </h3>
                <p className={`mt-4 max-w-md text-[14.5px] leading-relaxed ${MUTED[shade]}`}>{c.body}</p>

                <SceneArt step={c.key} className="mt-8 aspect-[16/10] w-full lg:hidden" />
              </section>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}