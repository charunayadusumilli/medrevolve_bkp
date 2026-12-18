import React, { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import SceneArt from './SceneArt';
import WorldScene from '@/components/consumer/film/WorldScene';
import LineReveal from '@/components/consumer/film/LineReveal';
import RingProgress from '@/components/consumer/film/RingProgress';
import { worldFor, shadeFor } from '@/lib/consumer/worlds';

/** Literal classes only — Tailwind cannot see a computed name. */
const SHADE = { moss: 'bg-site-moss', cream: 'bg-site-cream', surface: 'bg-site-surface' };
const HEADING = { moss: 'text-site-cream', cream: 'text-site-moss', surface: 'text-site-moss' };
const MUTED = { moss: 'text-site-cream/60', cream: 'text-site-greige', surface: 'text-site-greige' };
const LINE = { moss: 'border-site-cream/20', cream: 'border-site-line', surface: 'border-site-line' };

/**
 * The scroll film. One chapter per viewport, a sticky scene that evolves with the
 * chapter, light and shade carrying the arc, ring progress and chapter numbers as
 * quiet wayfinding. Under reduced-motion the parallax and crossfade stop entirely
 * and every chapter renders as a calm static frame with the same text.
 */
export default function ScrollJourney({ lane, world }) {
  const [active, setActive] = useState(0);
  const refs = useRef([]);
  const film = useRef(null);
  const reduce = useReducedMotion();
  const theme = world || worldFor(lane.slug);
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
  const shade = shadeFor(lane.slug, active, chapter.shade || 'cream');
  const dark = shade === 'moss';
  const slate = `${lane.label} · ${theme.tone}`;

  return (
    <section ref={film} className={`relative transition-colors duration-[900ms] ease-out ${SHADE[shade] || SHADE.cream}`}>
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="lg:grid lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
          {/* Sticky scene — desktop only; mobile gets it inline per chapter */}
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
                  {world ? (
                    <WorldScene
                      scene={theme.scene}
                      accent={theme.accent}
                      step={active}
                      className="aspect-[4/5] w-full"
                      label={`Chapter ${chapter.num}: ${chapter.title}. Illustration, not a patient.`}
                    />
                  ) : (
                    <SceneArt step={chapter.key} className="aspect-[4/5] w-full" />
                  )}
                </motion.div>
              </motion.div>

              <p className={`mt-5 font-display text-[22px] font-light leading-snug tracking-tight ${HEADING[shade]}`}>
                {chapter.title}
              </p>
              <p className={`mt-2 font-mono text-[9.5px] uppercase tracking-[0.18em] ${MUTED[shade]}`}>{slate}</p>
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

                <LineReveal
                  as="h3"
                  text={c.title}
                  className={`mt-4 max-w-xl font-display text-[30px] font-light leading-[1.06] tracking-tight sm:text-[44px] ${HEADING[shade]}`}
                  lineClassName="block"
                />
                <LineReveal
                  text={c.body}
                  className={`mt-4 max-w-md text-[14.5px] leading-relaxed ${MUTED[shade]}`}
                  lineClassName="mb-1"
                  delay={0.15}
                />

                {world && (
                  <div className="mt-8 lg:hidden">
                    <WorldScene
                      scene={theme.scene}
                      accent={theme.accent}
                      step={i}
                      className="aspect-[16/10] w-full"
                      label={`Chapter ${c.num}: ${c.title}. Illustration, not a patient.`}
                    />
                  </div>
                )}
                {!world && <SceneArt step={c.key} className="mt-8 aspect-[16/10] w-full lg:hidden" />}
              </section>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}