import React from 'react';
import { CreditCard, Receipt, ClipboardCheck } from 'lucide-react';

const CARDS = [
  {
    icon: CreditCard,
    title: 'Own MID per clinic / PC',
    body: 'Each clinic or PC runs on its own merchant account under its own entity. Patient payments are never pooled under MedRevolve.',
  },
  {
    icon: Receipt,
    title: 'Fixed FMV fee',
    body: 'A fixed fair-market-value fee for the work, never a percentage of medical revenue and never a share of what a clinic bills.',
  },
  {
    icon: ClipboardCheck,
    title: 'Intake before payment',
    body: 'Intake comes first and no card is required for a quote. Payment is offered only after a written scope is agreed.',
  },
];

export default function PharmacyFees() {
  return (
    <section className="border-y border-site-line bg-site-surface">
      <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 md:py-20">
        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-site-rust">
          Payments and fees
        </p>
        <h2 className="mt-3 max-w-2xl font-display text-[30px] leading-tight tracking-tight text-site-moss sm:text-[40px]">
          Your clinic’s money stays with your clinic.
        </h2>

        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {CARDS.map((card) => {
            const Icon = card.icon;
            return (
              <div key={card.title} className="border border-site-line bg-site-cream p-6">
                <Icon className="h-5 w-5 text-site-rust" />
                <h3 className="mt-4 text-[15px] font-semibold leading-snug text-site-moss">{card.title}</h3>
                <p className="mt-2 text-[13px] leading-relaxed text-site-greige">{card.body}</p>
              </div>
            );
          })}
        </div>

        <p className="mt-5 text-[11px] text-site-greige">Merchant account approval is decided by the processor.</p>
      </div>
    </section>
  );
}