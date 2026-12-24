import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { applyStoreSeo } from '@/lib/storefront/seo';

const FAQS = [
  {
    q: 'Where can I get a self-pay testosterone or hormone blood test in Fayetteville, NC?',
    a: 'MedRevolve lets Fayetteville and Cumberland County residents request a cash-pay Hormone Lab Panel ($129 — total testosterone, estradiol, and SHBG) online without insurance or an upfront office visit. A licensed clinician reviews your request, and we confirm your cash price and sample collection details before any charge.',
  },
  {
    q: 'What time of day should I have a testosterone blood test drawn?',
    a: 'Testosterone levels follow a daily rhythm and typically peak in the morning. For the most consistent reading, clinicians generally recommend completing your blood draw before 10:00 AM after a normal night of sleep.',
  },
  {
    q: 'What other self-pay blood panels are available in Fayetteville?',
    a: 'Alongside the Hormone Lab Panel ($129), you can request our Thyroid Panel ($79), Baseline Lab Panel ($89), Metabolic Health Panel ($99), or Vitamin & Micronutrient Panel ($119).',
  },
];

const JSON_LD = [
  {
    '@context': 'https://schema.org',
    '@type': 'MedicalBusiness',
    name: 'MedRevolve — Fayetteville, NC Self-Pay Hormone & Blood Lab Testing',
    url: 'https://medrevolve.com/labs/fayetteville-nc',
    telephone: '+1-833-633-7385',
    areaServed: ['Fayetteville, NC', 'Fort Bragg area, NC', 'Hope Mills, NC', 'Cumberland County, NC'],
    description: 'Cash-pay testosterone and hormone lab panels ($129) and baseline blood tests ($79-$119) in Fayetteville and Cumberland County, NC.',
  },
  {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQS.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  },
];

export default function FayettevilleLabsPage() {
  const [form, setForm] = useState({ full_name: '', email: '', phone: '', panel: 'Hormone Lab Panel ($129)', notes: '' });
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState('');

  useEffect(() => {
    applyStoreSeo({
      title: 'Self-Pay Testosterone & Hormone Blood Tests in Fayetteville, NC ($129) | MedRevolve',
      description: 'Order a cash-pay Hormone Lab Panel ($129 — testosterone, estradiol, SHBG) or baseline blood work ($79–$119) in Fayetteville and Cumberland County, NC without insurance.',
      path: '/labs/fayetteville-nc',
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
        primary_interest: "General Wellness",
        state: 'NC',
        main_challenge: `Requested panel: ${form.panel}. ${form.notes}`.trim(),
        preferred_contact_method: 'Email',
        status: 'new_lead',
        priority: 'warm',
        internal_notes: 'Local SEO landing page · /labs/fayetteville-nc',
      });
      setStatus('done');
    } catch (err) {
      setStatus('idle');
      setError('Could not submit. Please call (833) 633-7385.');
    }
  };

  return (
    <main className="mx-auto max-w-5xl px-5 py-12 sm:px-8 md:py-20">
      <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-site-rust">
        Fayetteville &amp; Cumberland County, NC · Cash-Pay Hormone Labs
      </p>
      <h1 className="mt-3 max-w-3xl font-display text-[36px] leading-[1.08] tracking-tight text-site-moss sm:text-[48px]">
        Self-Pay Testosterone &amp; Hormone Blood Tests in Fayetteville, NC
      </h1>
      <p className="mt-4 max-w-2xl text-[16px] leading-relaxed text-site-greige">
        Get clear, cash-pay hormone and metabolic lab panels in Fayetteville, Hope Mills, and the Fort Bragg area—no insurance gatekeeping and transparent pricing before you pay.
      </p>

      <section className="mt-8 rounded-2xl border border-site-line bg-[#FAF8F4] p-6">
        <h2 className="text-[15px] font-semibold text-site-moss">Direct Answer: Hormone Lab Panel Pricing in Fayetteville</h2>
        <p className="mt-2 text-[14px] leading-relaxed text-site-greige">
          MedRevolve’s <strong>Hormone Lab Panel is $129 cash-pay</strong> (total testosterone, estradiol, and SHBG; morning draw before 10:00 AM recommended). Additional panels start at $79 (Thyroid $79, Baseline $89, Metabolic $99, Micronutrient $119). Questions? Call <a href="tel:+18336337385" className="font-semibold text-site-moss underline">(833) 633-7385</a>.
        </p>
      </section>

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
          <p className="mt-5 text-[13px] text-site-greige">
            Looking for women’s hormone &amp; menopause care in Fayetteville? <Link to="/menopause/fayetteville-nc" className="font-semibold text-site-moss underline">Visit Fayetteville Menopause Care →</Link>
          </p>
        </div>

        <div className="rounded-2xl border border-site-line bg-white p-6">
          <h2 className="font-display text-[22px] text-site-moss">Request Your Fayetteville Lab Panel</h2>
          <p className="mt-1 text-[13px] text-site-greige">No card required today. Cash price and sample collection details confirmed before billing.</p>
          {status === 'done' ? (
            <div className="mt-5 rounded-xl border border-site-line bg-[#FAF8F4] p-4 text-[14px] text-site-moss">
              Request received. We will email your cash price, sample collection details and clinician review steps. Support: (833) 633-7385.
            </div>
          ) : (
            <form onSubmit={submit} className="mt-5 space-y-3.5">
              <input required placeholder="Full name" value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} className="w-full rounded-xl border border-site-line px-3.5 py-2.5 text-[14px]" />
              <input required type="email" placeholder="Email address" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full rounded-xl border border-site-line px-3.5 py-2.5 text-[14px]" />
              <input placeholder="Phone (optional)" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full rounded-xl border border-site-line px-3.5 py-2.5 text-[14px]" />
              <select value={form.panel} onChange={(e) => setForm({ ...form, panel: e.target.value })} className="w-full rounded-xl border border-site-line px-3.5 py-2.5 text-[14px]">
                <option>Hormone Lab Panel ($129)</option>
                <option>Metabolic Health Panel ($99)</option>
                <option>Baseline Lab Panel ($89)</option>
                <option>Thyroid Panel ($79)</option>
                <option>Vitamin &amp; Micronutrient Panel ($119)</option>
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
        Informational only; lab orders require clinician review and state eligibility. No prescription or therapy is implied or guaranteed. MedRevolve does not sell RUO products. Support: (833) 633-7385.
      </footer>
    </main>
  );
}
