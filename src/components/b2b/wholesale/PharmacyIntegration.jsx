import React from 'react';

// What pharmacies get when they plug into MedRevolve. Contract pricing is set per agreement,
// so no figures are shown here until terms are agreed.

const WAYS = [
  {
    title: 'Order portal',
    status: 'Available now',
    body: 'Receive, confirm and track MedRevolve orders in this portal, with lot and COA on every line.',
  },
  {
    title: 'API and webhooks',
    status: 'Set up during onboarding',
    body: 'Order and status events sent to your system, with keys issued per pharmacy. Your onboarding specialist shares the specification.',
  },
  {
    title: 'Prescription routing',
    status: 'By agreement',
    body: 'Fill prescriptions from MedRevolve telehealth merchants in the states you are licensed for, under a fulfillment agreement and BAA.',
  },
];

const MODELS = [
  { name: 'Wholesale pricing', body: 'A set discount on the MedRevolve catalog.' },
  { name: 'Per prescription', body: 'A fixed fee for each prescription you fill.' },
  { name: 'Hybrid', body: 'A mix of both, agreed per product line.' },
];

const NEEDS = [
  'Active pharmacy license for each state you will dispense in',
  'Organization NPI',
  '503A or 503B status, if you compound',
  'A signed business associate agreement before any patient data is shared',
  'Shipping coverage and typical turnaround',
];

export default function PharmacyIntegration() {
  return (
    <div className="space-y-10">
      <section>
        <h2 className="text-[18px] font-semibold">How your pharmacy connects</h2>
        <div className="mt-4 grid gap-px border border-ruo-line bg-ruo-line sm:grid-cols-3">
          {WAYS.map((w) => (
            <div key={w.title} className="bg-ruo-surface p-5">
              <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-ruo-accent">{w.status}</p>
              <h3 className="mt-2 text-[15px] font-semibold">{w.title}</h3>
              <p className="mt-2 text-[12px] leading-relaxed text-ruo-muted">{w.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="grid gap-8 lg:grid-cols-2">
        <div>
          <h2 className="text-[18px] font-semibold">Contract models</h2>
          <ul className="mt-4 space-y-3">
            {MODELS.map((m) => (
              <li key={m.name} className="border-l-2 border-ruo-accent pl-3 text-[13px]">
                <span className="font-semibold">{m.name}:</span> <span className="text-ruo-muted">{m.body}</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-[12px] text-ruo-muted">
            Your MR Personal Onboarding Specialist sends terms for your pharmacy after a short call.
          </p>
        </div>
        <div className="border border-ruo-line bg-ruo-surface p-5">
          <h2 className="text-[15px] font-semibold">What we need from you</h2>
          <ul className="mt-3 space-y-2 text-[12px] leading-relaxed">
            {NEEDS.map((n) => <li key={n}>{n}</li>)}
          </ul>
        </div>
      </section>
    </div>
  );
}
