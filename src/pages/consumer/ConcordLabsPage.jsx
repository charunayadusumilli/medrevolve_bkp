import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { applyStoreSeo } from '@/lib/storefront/seo';

const PANELS = [
  { slug: 'baseline-lab-panel', name: 'Baseline Lab Panel', markers: 'CMP, CBC, lipid panel', price: '$89', note: 'Routine annual baseline without insurance' },
  { slug: 'thyroid-panel', name: 'Thyroid Panel', markers: 'TSH, free T4, free T3', price: '$79', note: 'Energy, metabolism, and thyroid hormone check' },
  { slug: 'metabolic-health-panel', name: 'Metabolic Health Panel', markers: 'HbA1c, fasting glucose, insulin, ALT, lipids', price: '$99', note: 'Blood sugar and metabolic baseline' },
  { slug: 'micronutrient-panel', name: 'Vitamin & Micronutrient Panel', markers: 'Vitamin B12, folate, ferritin, 25-OH vitamin D', price: '$119', note: 'Common nutrient gaps in one draw' },
  { slug: 'hormone-lab-panel', name: 'Hormone Lab Panel', markers: 'Total testosterone, estradiol, SHBG', price: '$129', note: 'Morning blood draw (before 10:00 AM recommended)' },
];

const FAQS = [
  {
    q: 'Where can I get a self-pay blood test in Concord, NC without insurance?',
    a: 'You can request a cash-pay lab panel online through MedRevolve with transparent upfront pricing ($79 to $129). Once a clinician reviews your request and issues a lab order where eligible in North Carolina, we confirm how and where your sample will be collected before anything is charged.',
  },
  {
    q: 'How much does a baseline blood panel cost out of pocket in Concord?',
    a: 'MedRevolve lists five core cash-pay panels: Thyroid Panel ($79), Baseline Lab Panel ($89), Metabolic Health Panel ($99), Vitamin & Micronutrient Panel ($119), and Hormone Lab Panel ($129). Your exact cash price is confirmed before any charge is processed.',
  },
  {
    q: 'Do I need a doctor visit first to order self-pay labs in North Carolina?',
    a: 'Lab testing is ordered through a licensed clinician review. You start with a short online intake instead of booking an in-person visit first.',
  },
  {
    q: 'How long do lab results take and who reviews them?',
    a: 'Turnaround depends on the panel and the laboratory. Results timing and how to review them with a licensed clinician are confirmed with your order.',
  },
];

const JSON_LD = [
  {
    '@context': 'https://schema.org',
    '@type': 'MedicalBusiness',
    name: 'MedRevolve — Concord & Cabarrus County Self-Pay Lab Testing',
    url: 'https://medrevolve.com/labs/concord-nc',
    telephone: '+1-833-633-7385',
    areaServed: ['Concord, NC', 'Kannapolis, NC', 'Harrisburg, NC', 'Cabarrus County, NC'],
    description: 'Cash-pay blood panels in Concord and Cabarrus County, NC with upfront pricing ($79-$129) and online clinician order review.',
  },
  {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQS.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  },
];

export default function ConcordLabsPage() {
  const [form, setForm] = useState({ full_name: '', email: '', phone: '', panel: 'Baseline Lab Panel ($89)', notes: '' });
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState('');

  useEffect(() => {
    applyStoreSeo({
      title: 'Self-Pay Blood Tests & Lab Panels in Concord, NC ($79–$129) | MedRevolve',
      description: 'Order cash-pay blood work in Concord and Cabarrus County, NC without insurance. Transparent pricing for Baseline ($89), Thyroid ($79), Metabolic ($99), Micronutrient ($119), and Hormone ($129) panels.',
      path: '/labs/concord-nc',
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
        phone: form.phone.trim(),
        customer_type: 'B2C Patient',
        primary_interest: 'General Wellness',
        state: 'NC',
        main_challenge: `Requested panel: ${form.panel}. ${form.notes}`.trim(),
        preferred_contact_method: 'Email',
        status: 'new_lead',
        priority: 'warm',
        internal_notes: 'Local SEO landing page · /labs/concord-nc',
      });
      setStatus('done');
    } catch (err) {
      setStatus('idle');
      setError('Could not submit right now. Please call (833) 633-7385.');
    }
  };

  return (
    <main className="mx-auto max-w-5xl px-5 py-12 sm:px-8 md:py-20">
      <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-site-rust">
        Concord &amp; Cabarrus County, NC · Cash-Pay Labs
      </p>
      <h1 className="mt-3 max-w-3xl font-display text-[36px] leading-[1.08] tracking-tight text-site-moss sm:text-[48px]">
        Self-Pay Blood Tests &amp; Lab Panels in Concord, NC
      </h1>
      <p className="mt-4 max-w-2xl text-[16px] leading-relaxed text-site-greige">
        Transparent cash-pay blood work for Concord, Kannapolis, and Harrisburg residents—no insurance required and no surprise facility bills. Review exact panel markers and cash prices upfront ($79 to $129), submit a short online intake, and confirm your sample collection details before anything is charged.
      </p>

      {/* Direct-Answer GEO/AEO Summary Block */}
      <section className="mt-8 rounded-2xl border border-site-line bg-[#FAF8F4] p-6">
        <h2 className="text-[15px] font-semibold text-site-moss">Quick Answer: Cash-Pay Lab Pricing in Concord, NC</h2>
        <p className="mt-2 text-[14px] leading-relaxed text-site-greige">
          MedRevolve offers five self-pay blood panels in Concord, NC: Thyroid Panel ($79), Baseline Lab Panel ($89), Metabolic Health Panel ($99), Vitamin &amp; Micronutrient Panel ($119), and Hormone Lab Panel ($129). Every request is reviewed by a licensed clinician before an order is issued, and nothing is charged until your cash price and sample collection details are confirmed. Questions? Call <a href="tel:+18336337385" className="font-semibold text-site-moss underline">(833) 633-7385</a>.
        </p>
      </section>

      {/* Panel Table */}
      <section className="mt-12">
        <h2 className="font-display text-[26px] text-site-moss">Available Self-Pay Lab Panels</h2>
        <div className="mt-4 overflow-x-auto rounded-2xl border border-site-line">
          <table className="w-full text-left text-[14px]">
            <thead className="border-b border-site-line bg-[#FAF8F4] font-mono text-[11px] uppercase tracking-wider text-site-greige">
              <tr>
                <th className="px-4 py-3">Panel</th>
                <th className="px-4 py-3">Included Biomarkers</th>
                <th className="px-4 py-3">Cash Price</th>
                <th className="px-4 py-3">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-site-line">
              {PANELS.map((p) => (
                <tr key={p.slug}>
                  <td className="px-4 py-3.5 font-semibold text-site-moss">{p.name}</td>
                  <td className="px-4 py-3.5 text-site-greige">{p.markers}</td>
                  <td className="px-4 py-3.5 font-mono font-semibold text-site-rust">{p.price}</td>
                  <td className="px-4 py-3.5">
                    <Link to={`/product/${p.slug}`} className="font-semibold text-site-moss underline">
                      View panel
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Lead Capture Form */}
      <section className="mt-12 grid gap-8 lg:grid-cols-[1.2fr_1fr]">
        <div>
          <h2 className="font-display text-[26px] text-site-moss">Frequently Asked Questions</h2>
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
          <h2 className="font-display text-[22px] text-site-moss">Request Your Concord Lab Panel</h2>
          <p className="mt-1 text-[13px] text-site-greige">
            No card required today. We confirm your cash price and sample collection details first.
          </p>
          {status === 'done' ? (
            <div className="mt-5 rounded-xl border border-site-line bg-[#FAF8F4] p-4 text-[14px] text-site-moss">
              Request received. Our team will follow up with your cash price, sample collection details and next steps. You can also reach us at (833) 633-7385.
            </div>
          ) : (
            <form onSubmit={submit} className="mt-5 space-y-3.5">
              <input required placeholder="Full name" value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} className="w-full rounded-xl border border-site-line px-3.5 py-2.5 text-[14px]" />
              <input required type="email" placeholder="Email address" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full rounded-xl border border-site-line px-3.5 py-2.5 text-[14px]" />
              <input placeholder="Phone (optional)" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full rounded-xl border border-site-line px-3.5 py-2.5 text-[14px]" />
              <select value={form.panel} onChange={(e) => setForm({ ...form, panel: e.target.value })} className="w-full rounded-xl border border-site-line px-3.5 py-2.5 text-[14px]">
                {PANELS.map((p) => (
                  <option key={p.slug} value={`${p.name} (${p.price})`}>{p.name} ({p.price})</option>
                ))}
              </select>
              <textarea rows={2} placeholder="Timing or questions (optional)" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className="w-full rounded-xl border border-site-line px-3.5 py-2.5 text-[14px]" />
              {error && <p className="text-[12px] text-red-700">{error}</p>}
              <button type="submit" disabled={status === 'saving'} className="w-full rounded-full bg-site-moss px-5 py-3 text-[14px] font-semibold text-white">
                {status === 'saving' ? 'Submitting...' : 'Request Lab Order Review'}
              </button>
            </form>
          )}
        </div>
      </section>

      <footer className="mt-12 border-t border-site-line pt-6 text-[12px] leading-relaxed text-site-greige">
        Informational only; lab testing is not a substitute for emergency or in-person medical care. All lab orders are subject to licensed clinician review and state eligibility. MedRevolve does not sell research-use-only (RUO) products. Support: (833) 633-7385.
      </footer>
    </main>
  );
}
