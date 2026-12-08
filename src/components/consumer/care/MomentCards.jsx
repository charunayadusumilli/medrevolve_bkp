import React, { useEffect, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { MOMENTS } from '@/lib/consumer/care';

const SLOTS = 4;
const PER_SLOT = Math.ceil(MOMENTS.length / SLOTS);
const DECKS = Array.from({ length: SLOTS }, (_, i) => MOMENTS.filter((_, n) => n % SLOTS === i));
const INTERVAL = 1400;

/** Four photo cards that take turns changing. Still for visitors who ask for reduced motion. */
export default function MomentCards() {
  const [tick, setTick] = useState(0);
  const [playing, setPlaying] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  useEffect(() => {
    if (!playing) return undefined;
    const id = setInterval(() => setTick((t) => t + 1), INTERVAL);
    return () => clearInterval(id);
  }, [playing]);

  return (
    <section className="mx-auto max-w-7xl px-5 py-14 sm:px-8 md:py-20">
      <div className="flex items-end justify-between gap-4">
        <h2 className="max-w-xl font-display text-[32px] leading-tight tracking-tight text-site-moss sm:text-[44px]">Every age. Every way of moving.</h2>
        <button type="button" onClick={() => setPlaying(!playing)} aria-label={playing ? 'Pause photos' : 'Play photos'} className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-site-line text-site-moss">
          {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
        </button>
      </div>
      <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {DECKS.map((deck, slot) => {
          const active = Math.floor((tick + SLOTS - 1 - slot) / SLOTS) % Math.min(PER_SLOT, deck.length);
          return (
            <figure key={slot} className="relative aspect-[3/4] overflow-hidden rounded-2xl bg-site-surface">
              {deck.map((m, i) => (
                <div key={m.src} aria-hidden={i !== active} className={`absolute inset-0 transition-opacity duration-700 motion-reduce:transition-none ${i === active ? 'opacity-100' : 'opacity-0'}`}>
                  <img src={m.src} alt={m.alt} loading="lazy" className="h-full w-full object-cover" />
                  <span className="absolute bottom-3 left-3 rounded-full bg-white/90 px-3 py-1.5 text-[12px] font-semibold text-black">{m.label}</span>
                </div>
              ))}
            </figure>
          );
        })}
      </div>
      <p className="mt-2 text-[11px] text-site-greige">Illustrative images. Not patients.</p>
    </section>
  );
}
