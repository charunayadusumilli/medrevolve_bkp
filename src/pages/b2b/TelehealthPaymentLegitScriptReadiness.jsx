import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { applyStoreSeo } from '@/lib/storefront/seo';

const CHECKLIST = [
  { title: 'Domain & Policy Architecture', detail: 'Audit Privacy, Terms, HIPAA Notice, Refund/Cancellation Policy, Telehealth Consent, and Medical Disclaimers against processor and LegitScript review criteria.' },
  { title: 'Checkout & Subscription Rail Separation', detail: 'Verify non-Rx commerce items are cleanly separated from clinician-gated intake flows so no payment is captured prior to required review.' },
  { title: 'Pharmacy & Provider Verification Packet', detail: 'Organize active pharmacy licenses, provider state-licensure matrices, and medical director documentation for merchant underwriting and LegitScript case review.' },
  { title: 'Claim-Safe Copy & RUO Safeguard Check', detail: 'Remove unsupported efficacy claims, unapproved peptide/RUO references, and ad-policy triggers that cause payment holds or reserves.' },
];

const FAQS = [
  {
    q: 'Why do telehealth and med spa payment processors freeze merchant accounts?',
    a: 'Processors commonly hold or terminate accounts when a site lacks required refund/telehealth disclosures, mixes regulated prescription or unapproved items into a standard retail checkout, or operates without LegitScript certification in categories where acquirers and card networks require it.',
  },
  {
    q: 'How much does MedRevolve’s LegitScript & Payment Readiness service cost?',
    a: 'MedRevolve’s LegitScript Readiness buildout is priced at $799 plus third-party application fees billed at cost. We also offer a Website and Processing Readiness Audit scoped and quoted after intake. All fees are fixed flat FMV rates.',
  },
  {
    q: 'Does a readiness review guarantee LegitScript certification or merchant approval?',
    a: 'No. Certification is decided solely by LegitScript and merchant underwriting is decided solely by the acquiring bank or processor. MedRevolve prepares your site architecture, disclosures, and documentation packet so you submit a clean application.',
  },
  {
    q: 'Do I need a separate LegitScript fee for every domain I launch?',
    a: 'LegitScript evaluates each merchant domain separately, so launching multiple separate domains can multiply third-party certification fees. We help operators consolidate local and service landing pages onto a single compliant domain whenever possible.',
  },
];

const JSON_LD = [
  {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: 'Telehealth Payment Processing & LegitScript Readiness Review',
    provider: { '@type': 'Organization', name: 'MedRevolve Corporation', url: 'https://medrevolveb2b.com', telephone: '+1-833-633-7385' },
    offers: { '@type': 'Offer', price: '799', priceCurrency: 'USD', description: 'LegitScript Readiness buildout ($799 + third-party fees at cost); Website & Processing Readiness Audit quoted after intake' },
    description: 'Operator-focused website, checkout, policy, and documentation readiness review for telehealth merchant underwriting and LegitScript applications.',
  },
  {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQS.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  },
];

export default function TelehealthPaymentLegitScriptReadiness() {
  const [form, setForm] = useState({ full_name: '', email: '', domain: '', stage: 'Pre-launch / Preparing application', notes: '' });
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState('');

  useEffect(() => {
    applyStoreSeo({
      title: 'Telehealth Payment Processing & LegitScript Readiness Audit ($799) | MedRevolve',
      description: 'Prepare your telehealth or med spa website for high-risk merchant underwriting and LegitScript review. Policy audit, checkout rail separation, and written remediation checklist.',
      path: '/telehealth-payment-legitscript-readiness',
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
        primary_interest: 'Launch B2B Platform',
        state: 'US',
        main_challenge: `Domain: ${form.domain} | Stage: ${form.stage} | ${form.notes}`.trim(),
        preferred_contact_method: 'Email',
        status: 'new_lead',
        priority: 'hot',
        internal_notes: 'B2B SEO landing page · /telehealth-payment-legitscript-readiness',
      });
      setStatus('done');
    } catch (err) {
      setStatus('idle');
      setError('Could not submit. Call (833) 633-7385.');
    }
  };

  return (
    <main className="mx-auto max-w-5xl px-5 py-12 sm:px-8 md:py-20">
      <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-site-rust">
        MedRevolve B2B · Built on /audit
      </p>
      <h1 className="mt-3 max-w-3xl font-display text-[36px] leading-[1.08] tracking-tight text-site-moss sm:text-[48px]">
        Telehealth Payment Processing &amp; LegitScript Readiness
      </h1>
      <p className="mt-4 max-w-2xl text-[16px] leading-relaxed text-site-greige">
        Get your med spa or telehealth storefront underwriter-ready before you submit to a high-risk processor or LegitScript. Written remediation checklist, policy and checkout review, and application preparation—at a fixed flat fee.
      </p>

      <section className="mt-8 rounded-2xl border border-site-line bg-[#FAF8F4] p-6">
        <h2 className="text-[15px] font-semibold text-site-moss">Direct Answer: Readiness Scope &amp; Pricing</h2>
        <p className="mt-2 text-[14px] leading-relaxed text-site-greige">
          MedRevolve’s <strong>LegitScript Readiness buildout is $799 plus third-party fees billed at cost</strong>, and our standalone <Link to="/audit" className="font-semibold text-site-moss underline">Website &amp; Processing Readiness Audit</Link> is scoped and quoted after intake. Every deliverable is a fixed-fee operational review—never a guarantee of third-party approval. Call <a href="tel:+18336337385" className="font-semibold text-site-moss underline">(833) 633-7385</a>.
        </p>
      </section>

      <section className="mt-12 grid gap-8 lg:grid-cols-[1.25fr_1fr]">
        <div>
          <h2 className="font-display text-[26px] text-site-moss">4-Part Readiness Checklist</h2>
          <div className="mt-4 space-y-4">
            {CHECKLIST.map((c, idx) => (
              <div key={c.title} className="rounded-xl border border-site-line p-4">
                <p className="font-mono text-[11px] uppercase tracking-wider text-site-rust">Step 0{idx + 1}</p>
                <h3 className="mt-1 text-[15px] font-semibold text-site-moss">{c.title}</h3>
                <p className="mt-1 text-[14px] leading-relaxed text-site-greige">{c.detail}</p>
              </div>
            ))}
          </div>

          <h2 className="mt-10 font-display text-[26px] text-site-moss">Frequently Asked Questions</h2>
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
          <h2 className="font-display text-[22px] text-site-moss">Request Your Readiness Review</h2>
          <p className="mt-1 text-[13px] text-site-greige">
            Share your domain and current processor status for a written scope.
          </p>
          {status === 'done' ? (
            <div className="mt-5 rounded-xl border border-site-line bg-[#FAF8F4] p-4 text-[14px] text-site-moss">
              Received. We will review your domain and reply with a fixed-fee readiness scope. Direct line: (833) 633-7385.
            </div>
          ) : (
            <form onSubmit={submit} className="mt-5 space-y-3.5">
              <input required placeholder="Full name" value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} className="w-full rounded-xl border border-site-line px-3.5 py-2.5 text-[14px]" />
              <input required type="email" placeholder="Work email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full rounded-xl border border-site-line px-3.5 py-2.5 text-[14px]" />
              <input required placeholder="Website domain (e.g., yourclinic.com)" value={form.domain} onChange={(e) => setForm({ ...form, domain: e.target.value })} className="w-full rounded-xl border border-site-line px-3.5 py-2.5 text-[14px]" />
              <select value={form.stage} onChange={(e) => setForm({ ...form, stage: e.target.value })} className="w-full rounded-xl border border-site-line px-3.5 py-2.5 text-[14px]">
                <option>Pre-launch / Preparing application</option>
                <option>Processor requested LegitScript or remediation</option>
                <option>Account frozen or reserve applied</option>
                <option>Adding telehealth to an existing med spa</option>
              </select>
              <textarea rows={3} placeholder="Tell us your target services and timeline" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className="w-full rounded-xl border border-site-line px-3.5 py-2.5 text-[14px]" />
              {error && <p className="text-[12px] text-red-700">{error}</p>}
              <button type="submit" disabled={status === 'saving'} className="w-full rounded-full bg-site-moss px-5 py-3 text-[14px] font-semibold text-white">
                {status === 'saving' ? 'Submitting...' : 'Request Readiness Quote'}
              </button>
            </form>
          )}
        </div>
      </section>

      <footer className="mt-12 border-t border-site-line pt-6 text-[12px] leading-relaxed text-site-greige">
        Readiness review only; MedRevolve Corporation is not a law firm, bank, or certification body and does not guarantee approval by LegitScript or any payment processor. Research-use-only (RUO) businesses are not supported. Support: (833) 633-7385.
      </footer>
    </main>
  );
}
