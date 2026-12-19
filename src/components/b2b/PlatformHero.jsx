import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { base44 } from '@/api/base44Client';

const MODULES = [
  'Storefront & domain',
  'Payments & processing',
  'Compliance scanning',
  'Provider network',
  'Pharmacy & supply',
  'Inventory',
  'Product catalog',
  'Marketing & CRM',
  'LLC formation',
  'Analytics',
];

export default function PlatformHero() {
  return (
    <section className="bg-site-moss text-site-cream">
      <div className="mx-auto max-w-7xl px-5 pb-14 pt-12 sm:px-8 md:pb-20 md:pt-20">
        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-site-rust">
          Telehealth infrastructure · B2B
        </p>

        <h1 className="mt-4 max-w-4xl font-display text-[36px] leading-[1.06] tracking-tight sm:text-[56px]">
          Launch your telehealth business. We plug in everything.
        </h1>

        <p className="mt-5 max-w-2xl text-[15px] leading-relaxed text-site-cream/70">
          Company setup, your branded storefront, licensed providers, pharmacy fulfillment, payments,
          compliance, marketing and customer support, plus a portal for your sales, products and customers.
          Take one task or the whole build.
        </p>

        <ul className="mt-8 flex flex-wrap gap-2">
          {MODULES.map((module) => (
            <li
              key={module}
              className="rounded-full border border-site-cream/25 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.1em] text-site-cream/75"
            >
              {module}
            </li>
          ))}
        </ul>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => base44.auth.redirectToLogin('/portal/clinic')}
            className="inline-flex items-center gap-2 rounded-lg bg-site-rust px-6 py-3.5 text-[14px] font-semibold text-site-cream transition-opacity hover:opacity-90"
          >
            Create your account <ArrowRight className="h-4 w-4" />
          </button>
          <Link
            to="/services"
            className="inline-flex items-center gap-2 rounded-lg border border-site-cream/30 px-6 py-3.5 text-[14px] font-semibold text-site-cream transition-colors hover:bg-site-cream/10"
          >
            See the platform modules
          </Link>
          <Link
            to="/audit"
            className="inline-flex items-center gap-2 rounded-lg px-4 py-3.5 text-[13.5px] font-semibold text-site-cream/75 underline underline-offset-4"
          >
            Platform readiness audit
          </Link>
        </div>
        <p className="mt-4 text-[11.5px] text-site-cream/50">
          Account first. Pricing, launch timing and the states you can serve are confirmed in your written quote.
        </p>

        <p className="mt-8 max-w-3xl text-[11px] leading-relaxed text-site-cream/45">
          Clinical care is delivered by independent licensed providers and prescriptions are filled by licensed
          pharmacies. Availability and states covered are confirmed in your written quote.
        </p>
      </div>
    </section>
  );
}