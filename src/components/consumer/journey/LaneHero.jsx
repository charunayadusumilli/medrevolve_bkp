import React from 'react';
import { ArrowRight } from 'lucide-react';

const FEATURED = ['weight-loss', 'longevity', 'mens-health'];

function Rings({ slug }) {
  const accent = slug === 'longevity' ? '#d8c49a' : slug === 'mens-health' ? '#9db8b0' : '#b7c9a8';
  return (
    <div aria-hidden="true" className="pointer-events-none absolute -right-32 top-1/2 h-[560px] w-[560px] -translate-y-1/2 opacity-70 sm:-right-16 lg:right-[4%]">
      <div className="lane-breathe absolute inset-[18%] rounded-full blur-3xl" style={{ background: accent + '33' }} />
      <svg viewBox="0 0 560 560" className="lane-orbit absolute inset-0 h-full w-full">
        <circle cx="280" cy="280" r="258" fill="none" stroke={accent} strokeOpacity="0.28" />
        <circle cx="280" cy="280" r="196" fill="none" stroke={accent} strokeOpacity="0.4" strokeDasharray="2 10" />
        <circle cx="280" cy="22" r="5" fill={accent} />
        <circle cx="476" cy="280" r="3.5" fill="#f3efe4" fillOpacity="0.8" />
      </svg>
      <svg viewBox="0 0 560 560" className="lane-orbit-rev absolute inset-0 h-full w-full">
        <circle cx="280" cy="280" r="132" fill="none" stroke="#f3efe4" strokeOpacity="0.35" />
        <circle cx="280" cy="280" r="72" fill="none" stroke={accent} strokeOpacity="0.55" />
        <circle cx="412" cy="280" r="4" fill={accent} />
        <circle cx="280" cy="352" r="2.5" fill="#f3efe4" fillOpacity="0.7" />
      </svg>
      <div className="absolute left-1/2 top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full" style={{ background: accent }} />
    </div>
  );
}

export default function LaneHero({ lane }) {
  const featured = FEATURED.includes(lane.slug);
  const start = (e) => {
    const target = document.getElementById('start');
    if (!target) return;
    e.preventDefault();
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    window.history.replaceState(null, '', '#start');
    window.setTimeout(() => { const el = target.querySelector('[data-intake-focus]'); if (el) el.focus({ preventScroll: true }); }, reduce ? 50 : 650);
  };
  return (
    <section className={'relative overflow-hidden bg-site-moss text-site-cream ' + (featured ? 'flex min-h-[92svh] items-center' : '')}>
      <div aria-hidden="true" className="pointer-events-none absolute -left-40 -top-40 h-[480px] w-[480px] rounded-full bg-site-rust/15 blur-3xl" />
      <Rings slug={lane.slug} />
      <div className="relative z-10 mx-auto w-full max-w-7xl px-5 py-20 sm:px-8 md:py-24">
        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.24em] text-site-cream/60">{lane.kicker}</p>
        <h1 className="mt-6 max-w-3xl font-display text-[44px] font-light leading-[0.98] tracking-tight sm:text-[72px] lg:text-[88px]">{lane.headline}</h1>
        <p className="mt-7 max-w-xl text-[16px] font-light leading-relaxed text-site-cream/75">{lane.sub}</p>
        <div className="mt-10 flex flex-wrap items-center gap-4">
          <a href="#start" onClick={start} className="inline-flex min-h-[56px] items-center gap-3 rounded-full bg-site-cream px-7 py-3 text-[15px] font-semibold text-site-moss shadow-xl transition-transform hover:scale-[1.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-site-rust focus-visible:ring-offset-2 focus-visible:ring-offset-site-moss active:scale-[0.99]">
            Start the 3-minute check <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </a>
          <span className="text-[12px] font-light text-site-cream/55">Sign up, complete your assessment.<br className="sm:hidden" /> Nothing charged before a clinician approves.</span>
        </div>
        <p className="mt-6 text-[11.5px] text-site-cream/45">A prescription is not guaranteed · No insurance required · US residents 18+</p>
        {!featured && (
          <ol className="mt-12 grid grid-cols-2 gap-x-6 border-t border-site-cream/15 sm:grid-cols-3 lg:grid-cols-6">
            {lane.chapters.map((c) => (
              <li key={c.key} className="border-b border-site-cream/15 py-4 sm:border-b-0 sm:py-5">
                <span className="font-mono text-[10px] font-semibold tracking-[0.18em] text-site-rust">{c.num}</span>
                <p className="mt-1.5 text-[12px] font-light leading-snug text-site-cream/75">{c.title}</p>
              </li>
            ))}
          </ol>
        )}
      </div>
    </section>
  );
}
