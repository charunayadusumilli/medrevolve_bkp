import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { CARE, IMAGE_NOTE } from '@/lib/consumer/care';
import { TINTS } from '@/lib/consumer/scenes';
import Reveal from '@/components/consumer/scroll/Reveal';
import Marquee from '@/components/consumer/scroll/Marquee';

export default function CareHero() {
  return (
    <section id="programs">
      <div className="relative overflow-hidden bg-site-moss text-site-cream">
        <div className="pointer-events-none absolute -top-40 left-1/2 h-[520px] w-[920px] -translate-x-1/2 rounded-full bg-[#4f7a5a]/40 blur-3xl" />
        <div className="relative mx-auto max-w-7xl px-5 pb-32 pt-14 text-center sm:px-8 md:pb-36 md:pt-24">
          <Reveal>
            <p className="mx-auto inline-flex rounded-full border border-site-cream/25 px-4 py-1.5 text-[12px] font-semibold tracking-wide text-site-cream/85">
              Weight · Longevity · Men · Women · Hair · Skin
            </p>
          </Reveal>
          <Reveal delay={100}>
            <h1 className="mx-auto mt-6 max-w-4xl font-display text-[44px] leading-[1.02] tracking-tight sm:text-[78px]">
              Medical care that <span className="text-[#b9d6ac]">fits</span> your actual life.
            </h1>
          </Reveal>
          <Reveal delay={200}>
            <p className="mx-auto mt-6 max-w-xl text-[16px] leading-relaxed text-site-cream/80">
              Answer a few questions, see a licensed provider online, and only get treatment if it is right for you.
            </p>
          </Reveal>
        </div>
      </div>

      <div className="relative -mt-16 rounded-t-[36px] bg-site-cream px-5 pb-4 pt-6 sm:px-8">
        <div className="mx-auto grid max-w-7xl gap-3 md:grid-cols-2">
          {CARE.map((c, i) => (
            <Reveal key={c.slug} delay={i * 70}>
              <Link to={`/care/${c.slug}`} className="group flex h-28 items-stretch overflow-hidden rounded-2xl sm:h-32" style={{ background: TINTS[c.slug] }}>
                <div className="w-[40%] shrink-0 overflow-hidden">
                  <img src={c.image} alt="" loading={i < 2 ? 'eager' : 'lazy'} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                </div>
                <div className="flex flex-1 items-center justify-between gap-3 bg-white/70 px-5">
                  <div>
                    <p className="font-display text-[22px] leading-tight text-site-moss sm:text-[26px]">{c.label}</p>
                    <p className="mt-0.5 text-[12px] text-site-greige">{c.tile}</p>
                  </div>
                  <ArrowRight className="h-5 w-5 shrink-0 text-site-moss transition-transform duration-300 group-hover:translate-x-1" />
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
        <p className="mx-auto mt-2 max-w-7xl text-[11px] text-site-greige">{IMAGE_NOTE}</p>
        <Marquee />
      </div>
    </section>
  );
}
