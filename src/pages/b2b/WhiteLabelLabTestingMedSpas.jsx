import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { applyStoreSeo } from '@/lib/storefront/seo';

const INCLUDED = [
  'Lab partner integration and branded digital order workflow under your med spa domain',
  'Five core cash-pay panels ready to configure (Baseline, Thyroid, Metabolic, Micronutrient, Hormone)',
  'Automated results routing into the patient and provider record',
  'Claim-safe intake, consent templates, and non-diagnostic disclosure language',
  'Flat fair-market-value (FMV) pricing—no percentage split of your clinical or lab revenue',
];

const FAQS = [
  {
    q: 'How can a med spa offer cash-pay lab testing under its own brand?',
    a: 'With MedRevolve’s white-label Labs module ($699 one-time setup), your med spa connects a compliant lab ordering and results-routing workflow directly to your branded storefront. Your clients stay on your domain while licensed clinician review and lab fulfillment run on the backend.',
  },
  {
    q: 'Does MedRevolve take a percentage of my med spa’s lab or medical revenue?',
    a: 'No. MedRevolve charges fixed, fair-market-value (FMV) flat setup and platform fees—never a percentage of clinical collections or per-prescription kickbacks. The standalone Labs module is listed at $699 one-time, and the optional full white-label platform package is $4,999 one-time.',
  },
  {
    q: 'Can we launch cash-pay lab panels before turning on prescription weight or hormone programs?',
    a: 'Yes. Many aesthetics practices start with branded Baseline, Thyroid, Metabolic, Micronutrient, and Hormone lab panels to build recurring client relationships and clinical data before scoping prescription telehealth workflows.',
  },
  {
    q: 'What compliance guardrails are required for med spa lab testing?',
    a: 'Clinician ordering authority varies by state, and marketing copy must avoid unsupported medical efficacy claims. MedRevolve provides structured intake and disclosure templates; each clinic confirms final scope with its own medical director and healthcare counsel.',
  },
];

const JSON_LD = [
  {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: 'White-Label Lab Testing Program for Med Spas',
    provider: { '@type': 'Organization', name: 'MedRevolve Corporation', url: 'https://medrevolveb2b.com', telephone: '+1-833-633-7385' },
    offers: { '@type': 'Offer', price: '699', priceCurrency: 'USD', description: 'Standalone Labs module setup (flat FMV fee; optional full platform $4,999)' },
    description: 'Turnkey white-label cash-pay blood panel ordering and results routing for med spas and wellness clinics.',
  },
  {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQS.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  },
];

export default function WhiteLabelLabTestingMedSpas() {
  const [form, setForm] = useState({ full_name: '', email: '', clinic: '', state: 'NC', notes: '' });
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState('');

  useEffect(() => {
    applyStoreSeo({
      title: 'White-Label Lab Testing for Med Spas ($699 Setup) | MedRevolve B2B',
      description: 'Add branded cash-pay blood panels (Baseline, Thyroid, Metabolic, Micronutrient, Hormone) to your med spa under your own brand. Fixed flat FMV pricing starting at $699—no revenue splits.',
      path: '/white-label-lab-testing-med-spas',
      jsonLd: JSON_LD,
    });
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    setStatus('saving');
    setError('');
    try {
      await base44.entities.CustomerIntake.create({
        full_name: form.full_name.trim(),
        email: form.email.trim(),
        customer_type: 'B2B Merchant',
        primary_interest: 'White Label Telehealth',
        state: form.state,
        main_challenge: `Clinic: ${form.clinic}. ${form.notes}`.trim(),
        preferred_contact_method: 'Email',
        status: 'new_lead',
        priority: 'hot',
        internal_notes: 'B2B SEO landing page · /white-label-lab-testing-med-spas',
      });
      setStatus('done');
    } catch (err) {
      setStatus('idle');
      setError('Submission failed. Call (833) 633-7385 to scope your lab module.');
    }
  };

  return (
    <main className="mx-auto max-w-5xl px-5 py-12 sm:px-8 md:py-20">
      <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-site-rust">
        MedRevolve B2B · Fixed FMV Infrastructure
      </p>
      <h1 className="mt-3 max-w-3xl font-display text-[36px] leading-[1.08] tracking-tight text-site-moss sm:text-[48px]">
        White-Label Lab Testing for Med Spas &amp; Wellness Clinics
      </h1>
      <p className="mt-4 max-w-2xl text-[16px] leading-relaxed text-site-greige">
        Launch branded cash-pay blood panels under your med spa’s own domain without building lab integrations from scratch. Fixed, fair-market-value setup ($699 for the Labs module) with zero percentage split of your clinical revenue.
      </p>

      <section className="mt-8 rounded-2xl border border-site-line bg-[#FAF8F4] p-6">
        <h2 className="text-[15px] font-semibold text-site-moss">Direct Answer: What It Costs &amp; How It Works</h2>
        <p className="mt-2 text-[14px] leading-relaxed text-site-greige">
          MedRevolve’s standalone <strong>Labs module is $699 one-time</strong> (or included in the optional $4,999 full white-label telehealth platform). We configure your lab partner connection, branded panel pages, clinician order routing, and results delivery. Ongoing support or marketing retainers are optional and always structured as fixed flat monthly fees. Call <a href="tel:+18336337385" className="font-semibold text-site-moss underline">(833) 633-7385</a>.
        </p>
      </section>

      <section className="mt-12 grid gap-8 lg:grid-cols-[1.25fr_1fr]">
        <div>
          <h2 className="font-display text-[26px] text-site-moss">What’s Included in the $699 Labs Module</h2>
          <ul className="mt-4 divide-y divide-site-line border-y border-site-line">
            {INCLUDED.map((item) => (
              <li key={item} className="flex gap-3 py-3.5 text-[14px] text-site-greige">
                <span className="font-mono text-site-rust">•</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <h2 className="mt-10 font-display text-[26px] text-site-moss">Operator FAQ</h2>
          <div className="mt-4 divide-y divide-site-line border-y border-site-line">
            {FAQS.map((f) => (
              <div key={f.q} className="py-4">
                <h3 className="text-[15px] font-semibold text-site-moss">{f.q}</h3>
                <p className="mt-1.5 text-[14px] leading-relaxed text-site-greige">{f.a}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-site-line bg-white p-6">
          <h2 className="font-display text-[22px] text-site-moss">Scope Your Branded Lab Program</h2>
          <p className="mt-1 text-[13px] text-site-greige">
            No card required. Get a written scope and timeline for your med spa.
          </p>
          {status === 'done' ? (
            <div className="mt-5 rounded-xl border border-site-line bg-[#FAF8F4] p-4 text-[14px] text-site-moss">
              Intake received. We will send your white-label Labs module scope within 1 business day. Direct line: (833) 633-7385.
            </div>
          ) : (
            <form onSubmit={submit} className="mt-5 space-y-3.5">
              <input required placeholder="Your name & title" value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} className="w-full rounded-xl border border-site-line px-3.5 py-2.5 text-[14px]" />
              <input required type="email" placeholder="Work email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full rounded-xl border border-site-line px-3.5 py-2.5 text-[14px]" />
              <input required placeholder="Med spa / clinic name" value={form.clinic} onChange={(e) => setForm({ ...form, clinic: e.target.value })} className="w-full rounded-xl border border-site-line px-3.5 py-2.5 text-[14px]" />
              <input placeholder="Primary state(s)" value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} className="w-full rounded-xl border border-site-line px-3.5 py-2.5 text-[14px]" />
              <textarea rows={3} placeholder="Current services (e.g., aesthetics, IV therapy, weight care) and goals" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className="w-full rounded-xl border border-site-line px-3.5 py-2.5 text-[14px]" />
              {error && <p className="text-[12px] text-red-700">{error}</p>}
              <button type="submit" disabled={status === 'saving'} className="w-full rounded-full bg-site-moss px-5 py-3 text-[14px] font-semibold text-white">
                {status === 'saving' ? 'Sending...' : 'Request Labs Module Quote'}
              </button>
            </form>
          )}
          <div className="mt-5 border-t border-site-line pt-4 text-[12px] text-site-greige">
            Also exploring merchant compliance? <Link to="/telehealth-payment-legitscript-readiness" className="font-semibold text-site-moss underline">See Payment &amp; LegitScript Readiness →</Link>
          </div>
        </div>
      </section>

      <footer className="mt-12 border-t border-site-line pt-6 text-[12px] leading-relaxed text-site-greige">
        MedRevolve Corporation provides technology and operational infrastructure under fixed flat-fee agreements. Clinical decisions, prescribing, and state licensing remain the responsibility of licensed healthcare professionals. Research-use-only (RUO) products are strictly excluded. Support: (833) 633-7385.
      </footer>
    </main>
  );
}
