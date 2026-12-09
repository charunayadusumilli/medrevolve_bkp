import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check } from 'lucide-react';
import { IMAGE_NOTE } from '@/lib/consumer/care';
import { prefersReducedMotion } from './Reveal';

const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const HEADER = 68;

/**
 * A pinned full-screen stage. Scrolling moves through the items: the wide photo
 * focuses in, a portrait card rises over it, then the next item takes over.
 * Visitors who ask for reduced motion get a plain stacked list instead.
 */
export default function ScrollScene({ items, label, perSegment = 85 }) {
  const wrap = useRef(null);
  const stage = useRef(null);
  const refs = useRef([]);
  const [active, setActive] = useState(0);
  const [still] = useState(prefersReducedMotion);
  const n = items.length;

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
      const cur = Math.min(n - 1, Math.floor(seg));
      if (cur !== last) { last = cur; setActive(cur); }
      items.forEach((_, i) => {
        const L = refs.current[i];
        if (!L) return;
        const l = clamp(seg - i);
        const fadeIn = i === 0 ? 1 : clamp((seg - (i - 0.3)) / 0.35);
        const d = seg - (i + 0.5);
        const hold = (i === 0 && d < 0) || (i === n - 1 && d > 0);
        const text = hold ? 1 : clamp((0.5 - Math.abs(d)) * 5);
        L.root.style.opacity = fadeIn.toFixed(3);
        L.root.style.visibility = fadeIn <= 0 ? 'hidden' : 'visible';
        L.root.style.pointerEvents = text > 0.6 ? 'auto' : 'none';
        L.bg.style.transform = `translate3d(0, ${((0.5 - l) * 36).toFixed(1)}px, 0) scale(${(1.06 + 0.14 * l).toFixed(3)})`;
        L.bg.style.filter = `blur(${((1 - clamp(l / 0.25)) * 10).toFixed(1)}px)`;
        L.text.style.opacity = text.toFixed(3);
        L.text.style.transform = `translate3d(0, ${(hold ? 0 : clamp(d, -0.5, 0.5) * -70).toFixed(1)}px, 0)`;
        if (L.card) {
          const rise = clamp(l / 0.4);
          const leave = i === n - 1 ? 0 : clamp((l - 0.85) / 0.15);
          L.card.style.opacity = (clamp((l - 0.05) / 0.25) * (1 - leave)).toFixed(3);
          L.card.style.transform = `translate3d(0, ${((1 - rise) * 90 - leave * 50).toFixed(1)}px, 0) rotate(${((1 - rise) * -4).toFixed(2)}deg)`;
        }
      });
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [items, n, still]);

  const jump = (i) => {
    if (!wrap.current || !stage.current) return;
    const top = wrap.current.getBoundingClientRect().top + window.scrollY;
    const total = wrap.current.offsetHeight - stage.current.offsetHeight;
    window.scrollTo({ top: top - HEADER + ((i + 0.5) / n) * total, behavior: 'smooth' });
  };

  if (still) {
    return (
      <section aria-label={label} className="mx-auto max-w-7xl space-y-6 px-5 py-10 sm:px-8">
        {items.map((it) => (
          <article key={it.id} className="grid overflow-hidden rounded-3xl md:grid-cols-2" style={{ background: it.tint || '#f1ece1' }}>
            <img src={it.wide} alt="" loading="lazy" className="h-64 w-full object-cover md:h-full" />
            <div className="p-8">
              <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-site-rust">{it.kicker}</p>
              <h2 className="mt-2 font-display text-[32px] leading-tight text-site-moss">{it.title}</h2>
              <p className="mt-3 text-[15px] text-site-greige">{it.body}</p>
              {it.to && <Link to={it.to} className="mt-5 inline-flex rounded-full bg-site-moss px-6 py-3 text-[13px] font-semibold text-site-cream">{it.cta}</Link>}
            </div>
          </article>
        ))}
        <p className="text-[11px] text-site-greige">{IMAGE_NOTE}</p>
      </section>
    );
  }

  return (
    <section ref={wrap} aria-label={label} style={{ height: `${n * perSegment + 100}svh` }} className="relative bg-site-moss">
      <div ref={stage} className="sticky overflow-hidden" style={{ top: HEADER, height: `calc(100svh - ${HEADER}px)` }}>
        {items.map((it, i) => (
          <div
            key={it.id}
            ref={(el) => { if (el) refs.current[i] = { root: el, bg: el.querySelector('[data-bg]'), text: el.querySelector('[data-text]'), card: el.querySelector('[data-card]') }; }}
            aria-hidden={i !== active}
            className="absolute inset-0"
            style={{ visibility: i === 0 ? 'visible' : 'hidden', opacity: i === 0 ? 1 : 0 }}
          >
            <img data-bg src={it.wide} alt="" loading={i === 0 ? 'eager' : 'lazy'} className="absolute inset-0 h-full w-full object-cover will-change-transform" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-black/10 md:bg-gradient-to-r md:from-black/75 md:via-black/35 md:to-transparent" />
            <div className="relative mx-auto flex h-full max-w-7xl items-end px-5 pb-20 sm:px-8 md:items-center md:justify-between md:pb-0">
              <div data-text className="max-w-xl text-white will-change-transform">
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-white/75">{it.kicker}</p>
                <h2 className="mt-3 font-display text-[34px] leading-[1.05] tracking-tight sm:text-[54px]">{it.title}</h2>
                <p className="mt-4 text-[15px] leading-relaxed text-white/85">{it.body}</p>
                {it.points.length > 0 && (
                  <ul className="mt-5 space-y-2">
                    {it.points.map((point) => (
                      <li key={point} className="flex items-start gap-2 text-[14px]"><Check className="mt-0.5 h-4 w-4 shrink-0" />{point}</li>
                    ))}
                  </ul>
                )}
                {it.to && (
                  <Link to={it.to} tabIndex={i === active ? 0 : -1} className="mt-6 inline-flex rounded-full bg-white px-6 py-3 text-[13px] font-semibold text-black transition-opacity hover:opacity-90">{it.cta}</Link>
                )}
              </div>
              {it.portrait && (
                <img data-card src={it.portrait} alt="" loading="lazy" className="hidden aspect-[4/5] w-[28vw] max-w-[360px] rounded-3xl object-cover shadow-2xl will-change-transform md:block" />
              )}
            </div>
          </div>
        ))}
        <ol className="absolute bottom-5 left-1/2 z-10 flex -translate-x-1/2 gap-2">
          {items.map((it, i) => (
            <li key={it.id}>
              <button type="button" aria-label={`Go to ${it.title}`} aria-current={i === active} onClick={() => jump(i)} className={`h-2 rounded-full transition-all duration-300 ${i === active ? 'w-8 bg-white' : 'w-2 bg-white/45'}`} />
            </li>
          ))}
        </ol>
        <p className="absolute bottom-4 right-5 z-10 hidden text-[11px] text-white/70 sm:block">{IMAGE_NOTE}</p>
      </div>
    </section>
  );
}
