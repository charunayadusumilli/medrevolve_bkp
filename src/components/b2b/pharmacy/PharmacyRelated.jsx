import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

const RELATED = [
  { name: 'Provider / PC setup', price: '$1,299', to: '/services/provider-setup' },
  { name: 'Payments', price: '$599', to: '/services/payment-integration' },
  {
    name: 'LegitScript readiness',
    price: '$799 + fees',
    to: '/services/legitscript-buildout',
    note: 'Preparation and application support. Approval is not guaranteed.',
  },
];

const AUDIENCE = [
  'Operators with a prescription line that has to route to a licensed pharmacy.',
  'Clinics standing up a PC that needs its own merchant account and its own order state.',
  'Med spas adding prescription services where a clinician and pharmacy are already signed.',
  'Pharmacies that want to be the fulfillment partner for an operator brand.',
];

export default function PharmacyRelated() {
  return (
    <section className="border-y border-site-line bg-site-surface">
      <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 md:py-20">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.1fr]">
          <div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-site-rust">
              Who it is for
            </p>
            <h2 className="mt-3 font-display text-[28px] leading-tight tracking-tight text-site-moss sm:text-[34px]">
              Operators who need fulfillment to work before launch.
            </h2>
            <ul className="mt-5 space-y-3">
              {AUDIENCE.map((item) => (
                <li key={item} className="flex gap-2.5 text-[13px] leading-relaxed text-site-greige">
                  <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-site-rust" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-site-greige">
              Related modules
            </p>
            <div className="mt-3 space-y-2">
              {RELATED.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className="flex items-start justify-between gap-4 border border-site-line bg-site-cream px-4 py-4 transition-colors hover:border-site-moss"
                >
                  <span>
                    <span className="block text-[14px] font-semibold text-site-moss">{item.name}</span>
                    {item.note && <span className="mt-1 block text-[11.5px] leading-relaxed text-site-greige">{item.note}</span>}
                  </span>
                  <span className="flex shrink-0 items-center gap-2 font-mono text-[12px] text-site-rust">
                    {item.price} <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </Link>
              ))}
            </div>

            <div className="mt-4 border border-site-line bg-site-cream px-4 py-4">
              <p className="text-[13px] leading-relaxed text-site-greige">
                Optional whole-platform package, $4,999 one-time. It is offered only after intake, never preselected
                and never required.{' '}
                <Link to="/quote" className="font-semibold text-site-moss underline underline-offset-4">
                  Start intake to discuss it
                </Link>
                .
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}