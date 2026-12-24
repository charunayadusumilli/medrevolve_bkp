import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { applyStoreSeo } from '@/lib/storefront/seo';

const FAQS = [
  {
    q: 'Where can I start menopause or perimenopause care in Fayetteville, NC with clear cash pricing?',
    a: 'MedRevolve provides transparent cash-pay Hormone ($129) and Thyroid ($79) lab panels for Fayetteville and Cumberland County women, plus priority online intake for North Carolina-licensed clinician consultations as telehealth menopause care expands.',
  },
  {
    q: 'Is online menopause care available near Fort Bragg?',
    a: 'Yes—residents across Fayetteville, Hope Mills, Spring Lake, and the Fort Bragg area can submit an online intake and request baseline lab panels from home without commuting to Raleigh or Charlotte.',
  },
  {
    q: 'Will I be charged before a clinician reviews my request?',
    a: 'No. Your cash price and clinician availability are confirmed before any payment is processed.',
  },
];

const JSON_LD = [
  {
    '@context': 'https://schema.org',
    '@type': 'MedicalBusiness',
    name: 'MedRevolve — Fayetteville, NC Menopause & Perimenopause Care',
    url: 'https://medrevolve.com/menopause/fayetteville-nc',
    telephone: '+1-833-633-7385',
    areaServed: ['Fayetteville, NC', 'Hope Mills, NC', 'Spring Lake, NC', 'Cumberland County, NC'],
    description: 'Transparent cash-pay hormone labs and online menopause care intake for women in Fayetteville and Cumberland County, NC.',
  },
  {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQS.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  },
];

export default function FayettevilleMenopausePage() {
  const [form, setForm] = useState({ full_name: '', email: '', phone: '', interest: 'Hormone Lab Panel ($129) + Clinician Review', notes: '' });
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState('');

  useEffect(() => {
    applyStoreSeo({
      title: 'Menopause & Perimenopause Care and Hormone Labs in Fayetteville, NC | MedRevolve',
      description: 'Cash-pay hormone ($129) and thyroid ($79) lab panels plus online menopause care intake for women in Fayetteville, Hope Mills, and the Fort Bragg area.',
      path: '/menopause/fayetteville-nc',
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
        primary_interest: "Women's Health / BHRT",
        state: 'NC',
        main_challenge: `${form.interest}. ${form.notes}`.trim(),
        preferred_contact_method: 'Email',
        status: 'new_lead',
        priority: 'warm',
        internal_notes: 'Local SEO landing page · /menopause/fayetteville-nc',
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
        Fayetteville &amp; Cumberland County, NC · Women’s Health
      </p>
      <h1 className="mt-3 max-w-3xl font-display text-[36px] leading-[1.08] tracking-tight text-site-moss sm:text-[48px]">
        Menopause &amp; Perimenopause Care in Fayetteville, NC
      </h1>
      <p className="mt-4 max-w-2xl text-[16px] leading-relaxed text-site-greige">
        Straightforward cash-pay hormone labs and online care intake for women across Fayetteville, Hope Mills, Spring Lake, and the Fort Bragg area.
      </p>

      <section className="mt-8 rounded-2xl border border-site-line bg-[#FAF8F4] p-6">
        <h2 className="text-[15px] font-semibold text-site-moss">Direct Answer: Cash-Pay Menopause Labs &amp; Care in Fayetteville</h2>
        <p className="mt-2 text-[14px] leading-relaxed text-site-greige">
          Start with a cash-pay <strong>Hormone Lab Panel ($129)</strong> or <strong>Thyroid Panel ($79)</strong> and join our North Carolina women’s health intake queue—no hidden clinic membership required and nothing billed prior to confirmation. Call <a href="tel:+18336337385" className="font-semibold text-site-moss underline">(833) 633-7385</a>.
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
            Looking for standalone hormone or metabolic blood panels? <Link to="/labs/fayetteville-nc" className="font-semibold text-site-moss underline">See Fayetteville Self-Pay Labs →</Link>
          </p>
        </div>

        <div className="rounded-2xl border border-site-line bg-white p-6">
          <h2 className="font-display text-[22px] text-site-moss">Request Fayetteville Care &amp; Lab Options</h2>
          <p className="mt-1 text-[13px] text-site-greige">No payment required today.</p>
          {status === 'done' ? (
            <div className="mt-5 rounded-xl border border-site-line bg-[#FAF8F4] p-4 text-[14px] text-site-moss">
              Received. We will follow up with your Fayetteville lab and clinician care options. Support: (833) 633-7385.
            </div>
          ) : (
            <form onSubmit={submit} className="mt-5 space-y-3.5">
              <input required placeholder="Full name" value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} className="w-full rounded-xl border border-site-line px-3.5 py-2.5 text-[14px]" />
              <input required type="email" placeholder="Email address" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full rounded-xl border border-site-line px-3.5 py-2.5 text-[14px]" />
              <input placeholder="Phone (optional)" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full rounded-xl border border-site-line px-3.5 py-2.5 text-[14px]" />
              <select value={form.interest} onChange={(e) => setForm({ ...form, interest: e.target.value })} className="w-full rounded-xl border border-site-line px-3.5 py-2.5 text-[14px]">
                <option>Hormone Lab Panel ($129) + Clinician Review</option>
                <option>Thyroid + Baseline Labs</option>
                <option>Priority Menopause Telehealth Waitlist (NC)</option>
              </select>
              <textarea rows={2} placeholder="Questions or timing preference (optional)" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className="w-full rounded-xl border border-site-line px-3.5 py-2.5 text-[14px]" />
              {error && <p className="text-[12px] text-red-700">{error}</p>}
              <button type="submit" disabled={status === 'saving'} className="w-full rounded-full bg-site-moss px-5 py-3 text-[14px] font-semibold text-white">
                {status === 'saving' ? 'Submitting...' : 'Request Care & Lab Options'}
              </button>
            </form>
          )}
        </div>
      </section>

      <footer className="mt-12 border-t border-site-line pt-6 text-[12px] leading-relaxed text-site-greige">
        Informational only; no clinical outcome or prescription is guaranteed. Hormone therapy requires an individualized evaluation by a North Carolina-licensed clinician. Support: (833) 633-7385.
      </footer>
    </main>
  );
}
