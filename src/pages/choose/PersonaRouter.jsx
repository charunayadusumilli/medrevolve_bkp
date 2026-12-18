import React, { useEffect } from 'react';
import { Link, Navigate, useSearchParams } from 'react-router-dom';
import PersonaPicker from '@/components/personas/PersonaPicker';
import CircleArrow from '@/components/consumer/film/CircleArrow';
import { MOTTO, findPersona, PERSONAS } from '@/lib/personas';
import { audienceWorld } from '@/lib/consumer/worlds';
import { applyStoreSeo } from '@/lib/storefront/seo';

/** Entry router: the first screen asks who is here, then sends them somewhere real. */
export default function PersonaRouter() {
  const [params] = useSearchParams();
  const intent = findPersona(params.get('as') || params.get('persona') || '');

  useEffect(() => {
    applyStoreSeo({
      title: 'Start here | MedRevolve',
      description: MOTTO,
      path: '/choose',
    });
  }, []);

  if (intent) return <Navigate to={intent.to} replace />;

  return (
    <>
      <section className="relative overflow-hidden bg-site-moss text-site-cream">
        <div aria-hidden="true" className="pointer-events-none absolute -right-40 -top-32 h-[520px] w-[520px] rounded-full bg-site-rust/15 blur-3xl" />
        <div className="relative mx-auto max-w-7xl px-5 pb-14 pt-20 sm:px-8 md:pb-20 md:pt-28">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.24em] text-site-cream/55">MedRevolve Corporation</p>
          <h1 className="mt-6 max-w-3xl font-display text-[42px] font-light leading-[0.98] tracking-tight sm:text-[72px] lg:text-[86px]">
            {MOTTO}
          </h1>
          <div className="mt-10 grid gap-6 border-t border-site-cream/20 pt-7 sm:grid-cols-[1.5fr_auto] sm:items-end">
            <p className="max-w-xl text-[15px] font-light leading-relaxed text-site-cream/70">
              Patients are treated by licensed clinicians. Clinics run on our infrastructure. Vendors and pharmacies
              fulfil. Everyone else can ask a question and get a real answer.
            </p>
            <div className="flex items-center gap-5">
              <a href="#doors" className="text-[13px] font-semibold text-site-cream underline decoration-site-cream/40 underline-offset-4">
                Pick your door
              </a>
              <CircleArrow href="#doors" label="Pick your door" tone="cream" size={60} />
            </div>
          </div>

          {/* Who arrived: the first screen reads the visitor back to themselves. */}
          <ul className="mt-10 grid gap-x-8 border-t border-site-cream/20 pt-6 sm:grid-cols-2 lg:grid-cols-3">
            {PERSONAS.map((p, i) => {
              const world = audienceWorld(p.id);
              return (
                <li key={p.id} className="border-b border-site-cream/10 py-3">
                  <Link to={p.to} className="group flex items-baseline gap-3">
                    <span className="font-mono text-[9.5px] font-semibold tracking-[0.18em] text-site-cream/40">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <span>
                      <span className="block text-[12.5px] font-semibold text-site-cream">{p.label}</span>
                      <span className="mt-0.5 block text-[11.5px] leading-relaxed text-site-cream/60">{world.truth}</span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <div id="doors">
        <PersonaPicker />
      </div>

      <section className="border-b border-site-line bg-site-cream">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-10 sm:px-8">
          <p className="max-w-lg text-[13px] leading-relaxed text-site-greige">
            Not sure which door? Ask a question. It is routed to a queue by topic and someone answers from there.
          </p>
          <Link to="/ask" className="border-b border-site-moss pb-0.5 text-[13px] font-semibold text-site-moss">
            Ask anything
          </Link>
        </div>
      </section>
    </>
  );
}