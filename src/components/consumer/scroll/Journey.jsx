import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { CARE } from '@/lib/consumer/care';
import { prefersReducedMotion } from './Reveal';

const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const HEADER = 68;

export const JOURNEY = [
  {
    key: 'summit',
    short: 'Begin',
    image: '/care/journey/summit.webp',
    title: 'Your care starts with one honest question.',
    body: 'Weight, longevity, men’s or women’s health, hair or skin. Tell us what you want help with, and we take it from there.',
    cta: 'Start the check',
    to: '/assessment',
  },
  {
    key: 'valley',
    short: 'Answer',
    image: '/care/journey/valley.webp',
    title: 'A few questions, asked once.',
    body: 'Your goals, history and current medicines. It takes a few minutes, and a licensed provider reads every answer.',
    cta: 'See how it works',
    to: '/assessment',
  },
  {
    key: 'plains',
    short: 'See a clinician',
    image: '/care/journey/plains.webp',
    title: 'A licensed provider decides what fits.',
    body: 'A US-licensed provider reviews your history online. If a treatment is not right for you, they will tell you.',
    cta: 'Browse care areas',
    to: '/#programs',
  },
  {
    key: 'home',
    short: 'Delivered',
    image: '/care/journey/home.webp',
    title: 'Prescribed, then sent to your door.',
    body: 'If a provider prescribes, a licensed pharmacy ships it to you. Cash prices are listed before you commit.',
    cta: 'View prices',
    to: '/#programs',
  },
  {
    key: 'meadow',
    short: 'Keep going',
    image: '/care/journey/meadow.webp',
    title: 'Care that stays with you.',
    body: 'Follow-ups, dose reviews and lab checks with the same team, so the plan keeps fitting your life.',
    cta: 'Start the check',
    to: '/assessment',
    chips: true,
  },
];

function Cta({ to, children }) {
  return (
    <Link to={to} className="group mt-8 inline-flex flex-col gap-3 text-white">
      <span className="flex items-center gap-4 text-[11px] font-semibold uppercase tracking-[0.22em]">
        {children}
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-site-moss transition-transform duration-300 group-hover:translate-x-1">
          <ArrowRight size={14} />
        </span>
      </span>
      <span className="h-px w-56 bg-white/50 transition-all duration-500 group-hover:w-72 group-hover:bg-white" />
    </Link>
  );
}

function Marker({ n }) {
  return (
    <span className="relative mb-7 inline-flex h-11 w-11 items-center justify-center">
      <span className="absolute inset-0 rotate-45 border border-white/60" />
      <span className="relative text-xs font-light tracking-widest text-white">{n}</span>
    </span>
  );
}

function Chips() {
  return (
    <div className="mt-6 flex flex-wrap gap-2">
      {CARE.map((c) => (
        <Link
          key={c.slug}
          to={`/care/${c.slug}`}
          className="rounded-full border border-white/40 px-3.5 py-1.5 text-[11px] uppercase tracking-[0.16em] text-white backdrop-blur-sm transition-colors hover:bg-white hover:text-site-moss"
        >
          {c.label}
        </Link>
      ))}
    </div>
  );
}

const headline =
  'font-sans font-light uppercase leading-[1.1] tracking-[0.04em] text-[clamp(1.65rem,4.1vw,3.5rem)] text-white';

/**
 * One continuous scroll through the whole patient journey. The backdrop changes
 * from mountain to valley to plain to home to meadow while you scroll; a route
 * rail on the right shows where you are and lets you jump between stops.
 * Visitors who ask for reduced motion get the same five stops stacked.
 */
export default function Journey({ perSegment = 95 }) {
  const wrap = useRef(null);
  const stage = useRef(null);
  const layers = useRef([]);
  const fill = useRef(null);
  const [active, setActive] = useState(0);
  const [still] = useState(prefersReducedMotion);
  const n = JOURNEY.length;

  useEffect(() => {
    if (still) return undefined;
    let raf = 0;
    let last = -1;
    const update = () => {
      raf = 0;
      if (!wrap.current || !stage.current) return;
      const r = wrap.current.getBoundingClientRect();
      const total = r.height - stage.current.offsetHeight;
      const p = clamp((HEADER - r.top) / total);
      const seg = p * n;
      layers.current.forEach((L, i) => {
        if (!L) return;
        const d = seg - i;
        const bg = i === 0 ? 1 : clamp((seg - (i - 0.55)) / 0.55);
        const grow = clamp((d + 0.55) / (n * 0.35 + 1));
        L.bg.style.opacity = bg.toFixed(3);
        L.img.style.transform = `translate3d(0, ${(-d * 26).toFixed(1)}px, 0) scale(${(1.04 + 0.1 * clamp((d + 0.6) / 2.2) + grow * 0.02).toFixed(3)})`;
        const hold = (i === 0 && d < 0.5) || (i === n - 1 && d > 0.5);
        const text = hold ? 1 : clamp((0.5 - Math.abs(d - 0.5)) * 4.5);
        L.text.style.opacity = text.toFixed(3);
        L.text.style.visibility = text < 0.01 ? 'hidden' : 'visible';
        L.text.style.pointerEvents = text > 0.6 ? 'auto' : 'none';
        L.text.style.transform = `translate3d(0, ${(hold ? 0 : clamp(d - 0.5, -0.5, 0.5) * -60).toFixed(1)}px, 0)`;
      });
      if (fill.current) fill.current.style.transform = `scaleY(${p.toFixed(4)})`;
      const idx = Math.min(n - 1, Math.floor(seg + 0.0001));
      if (idx !== last) {
        last = idx;
        setActive(idx);
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [n, still]);

  const jump = (i) => {
    const r = wrap.current.getBoundingClientRect();
    const total = r.height - stage.current.offsetHeight;
    window.scrollTo({ top: r.top + window.scrollY - HEADER + ((i + 0.5) / n) * total, behavior: 'smooth' });
  };

  if (still) {
    return (
      <section aria-label="Your journey">
        {JOURNEY.map((s, i) => (
          <article key={s.key} className="relative isolate flex min-h-[70svh] items-center overflow-hidden bg-site-moss">
            <img src={s.image} alt="" className="absolute inset-0 -z-10 h-full w-full object-cover" />
            <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#0b1a15]/80 via-[#0b1a15]/40 to-transparent" />
            <div className="mx-auto w-full max-w-6xl px-6 py-16">
              <div className="max-w-xl">
                <Marker n={i + 1} />
                <h2 className={headline}>{s.title}</h2>
                <p className="mt-5 text-base leading-relaxed text-white/85">{s.body}</p>
                {s.chips && <Chips />}
                <Cta to={s.to}>{s.cta}</Cta>
              </div>
            </div>
          </article>
        ))}
      </section>
    );
  }

  return (
    <section
      ref={wrap}
      aria-label="Your journey"
      className="relative"
      style={{ height: `${n * perSegment + 100}svh` }}
    >
      <div
        ref={stage}
        className="sticky overflow-hidden bg-[#0b1a15]"
        style={{ top: HEADER, height: `calc(100svh - ${HEADER}px)` }}
      >
        {JOURNEY.map((s, i) => (
          <div
            key={s.key}
            ref={(el) => {
              if (!el) return;
              layers.current[i] = {
                bg: el.querySelector('[data-bg]'),
                img: el.querySelector('[data-img]'),
                text: el.querySelector('[data-text]'),
              };
            }}
          >
            <div data-bg className="absolute inset-0" style={{ opacity: i === 0 ? 1 : 0, zIndex: i }}>
              <img
                data-img
                src={s.image}
                alt=""
                loading={i < 2 ? 'eager' : 'lazy'}
                className="h-full w-full object-cover will-change-transform"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#0b1a15]/75 via-[#0b1a15]/35 to-[#0b1a15]/5 md:from-[#0b1a15]/65" />
              <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[#0b1a15]/60 to-transparent" />
            </div>
            <div
              data-text
              className="absolute inset-0 flex items-center"
              style={{ zIndex: 20, opacity: i === 0 ? 1 : 0, visibility: i === 0 ? 'visible' : 'hidden' }}
            >
              <div className="mx-auto w-full max-w-6xl px-6 pr-16 md:px-10 md:pr-28">
                <div className="max-w-xl">
                  <Marker n={i + 1} />
                  <p className="mb-4 text-[11px] font-medium uppercase tracking-[0.28em] text-white/75">
                    {s.short}
                  </p>
                  <h2 className={headline}>{s.title}</h2>
                  <p className="mt-5 max-w-md text-[15px] font-light leading-relaxed text-white/90 md:text-base">
                    {s.body}
                  </p>
                  {s.chips && <Chips />}
                  <Cta to={s.to}>{s.cta}</Cta>
                </div>
              </div>
            </div>
          </div>
        ))}

        {/* route rail */}
        <div className="absolute right-4 top-1/2 z-30 flex -translate-y-1/2 flex-col items-end md:right-8" role="tablist" aria-label="Journey stops">
          <div className="relative flex flex-col items-end gap-9">
            <span className="absolute right-[7px] top-2 bottom-2 w-px bg-white/25" />
            <span
              ref={fill}
              className="absolute right-[7px] top-2 bottom-2 w-px origin-top bg-white"
              style={{ transform: 'scaleY(0)' }}
            />
            {JOURNEY.map((s, i) => (
              <button
                key={s.key}
                type="button"
                role="tab"
                aria-selected={active === i}
                aria-label={`Stop ${i + 1}: ${s.short}`}
                onClick={() => jump(i)}
                className="relative flex items-center gap-3"
              >
                <span
                  className={`hidden text-[10px] uppercase tracking-[0.22em] transition-opacity duration-300 md:block ${
                    active === i ? 'text-white opacity-100' : 'text-white/60 opacity-0'
                  }`}
                >
                  {s.short}
                </span>
                <span
                  className={`h-[15px] w-[15px] rotate-45 border transition-all duration-300 ${
                    active >= i ? 'border-white bg-white' : 'border-white/60 bg-transparent'
                  } ${active === i ? 'scale-125' : ''}`}
                />
              </button>
            ))}
          </div>
        </div>

        {/* stop counter + scroll cue */}
        <div className="pointer-events-none absolute bottom-6 left-6 z-30 flex items-center gap-4 text-[10px] uppercase tracking-[0.26em] text-white/80 md:left-10">
          <span>
            Stop {active + 1} / {n}
          </span>
          <span className="h-px w-10 bg-white/40" />
          <span>{active === 0 ? 'Scroll' : JOURNEY[active].short}</span>
        </div>
      </div>
    </section>
  );
}
