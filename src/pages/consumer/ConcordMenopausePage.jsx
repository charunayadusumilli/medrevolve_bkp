import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { applyStoreSeo } from '@/lib/storefront/seo';

const FAQS = [
  {
    q: 'Can I start menopause and perimenopause lab work in Concord, NC without waiting months for a specialist?',
    a: 'Yes. Through MedRevolve, Concord and Cabarrus County residents can request a cash-pay Hormone Lab Panel ($129) or Thyroid Panel ($79) and join priority intake for licensed North Carolina clinician consultations as women’s hormone care opens.',
  },
  {
    q: 'What labs are commonly checked for perimenopause and menopause symptoms?',
    a: 'Clinicians often evaluate thyroid markers (TSH, free T4, free T3), baseline metabolic health (CMP, CBC, lipids, HbA1c), key micronutrients (ferritin, B12, vitamin D), and hormone levels (estradiol, testosterone, SHBG) alongside your symptom history.',
  },
  {
    q: 'Does MedRevolve currently prescribe hormone replacement therapy online in Concord?',
    a: 'Prescription hormone therapy is subject to active North Carolina prescriber availability and an individualized clinician evaluation. Today you can request baseline hormone and thyroid lab panels and register for clinician care notifications—nothing is charged before review.',
  },
];

const JSON_LD = [
  {
    '@context': 'https://schema.org',
    '@type': 'MedicalBusiness',
    name: 'MedRevolve — Concord, NC Menopause & Hormone Care',
    url: 'https://medrevolve.com/menopause/concord-nc',
    telephone: '+1-833-633-7385',
    areaServed: ['Concord, NC', 'Kannapolis, NC', 'Harrisburg, NC', 'Cabarrus County, NC'],
    description: 'Cash-pay hormone and thyroid lab panels and online menopause care intake for women in Concord and Cabarrus County, NC.',
  },
  {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQS.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  },
];

export default function ConcordMenopausePage() {
  const [form, setForm] = useState({ full_name: '', email: '', phone: '', interest: 'Hormone Lab Panel ($129) + Clinician Review', notes: '' });
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState('');

  useEffect(() => {
    applyStoreSeo({
      title: 'Menopause & Perimenopause Care and Hormone Labs in Concord, NC | MedRevolve',
      description: 'Cash-pay hormone ($129) and thyroid ($79) lab panels plus online menopause care intake for women in Concord and Cabarrus County, NC.',
      path: '/menopause/concord-nc',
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
        internal_notes: 'Local SEO landing page · /menopause/concord-nc',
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
        Concord &amp; Cabarrus County, NC · Women’s Health
      </p>
      <h1 className="mt-3 max-w-3xl font-display text-[36px] leading-[1.08] tracking-tight text-site-moss sm:text-[48px]">
        Menopause &amp; Perimenopause Care in Concord, NC
      </h1>
      <p className="mt-4 max-w-2xl text-[16px] leading-relaxed text-site-greige">
        Clear answers and transparent cash-pay hormone labs for women in Concord, Kannapolis, and Harrisburg—without waiting months for a specialist referral.
      </p>

      <section className="mt-8 rounded-2xl border border-site-line bg-[#FAF8F4] p-6">
        <h2 className="text-[15px] font-semibold text-site-moss">Direct Answer: Starting Menopause Care in Concord, NC</h2>
        <p className="mt-2 text-[14px] leading-relaxed text-site-greige">
          Most women start with objective baseline data—our <strong>Hormone Lab Panel ($129)</strong> and <strong>Thyroid Panel ($79)</strong>—followed by a licensed North Carolina clinician review as telehealth care slots open. No card is charged before your price and clinician availability are confirmed. Support: <a href="tel:+18336337385" className="font-semibold text-site-moss underline">(833) 633-7385</a>.
        </p>
      </section>

      <section className="mt-12 grid gap-8 lg:grid-cols-[1.2fr_1fr]">
        <div>
          <h2 className="font-display text-[26px] text-site-moss">Common Starting Panels</h2>
          <ul className="mt-4 divide-y divide-site-line border-y border-site-line text-[14px] text-site-greige">
            <li className="py-3.5"><strong className="text-site-moss">Hormone Lab Panel ($129):</strong> Estradiol, total testosterone, and SHBG.</li>
            <li className="py-3.5"><strong className="text-site-moss">Thyroid Panel ($79):</strong> TSH, free T4, and free T3—often overlaps with fatigue and temperature changes.</li>
            <li className="py-3.5"><strong className="text-site-moss">Vitamin &amp; Micronutrient Panel ($119):</strong> Ferritin, B12, folate, and 25-OH vitamin D.</li>
          </ul>
          <p className="mt-4 text-[13px] text-site-greige">
            Want to compare all five Concord cash-pay panels? <Link to="/labs/concord-nc" className="font-semibold text-site-moss underline">See Concord Self-Pay Labs →</Link>
          </p>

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
          <h2 className="font-display text-[22px] text-site-moss">Start Your Concord Women’s Health Request</h2>
          <p className="mt-1 text-[13px] text-site-greige">No payment required to request lab options or clinician care updates.</p>
          {status === 'done' ? (
            <div className="mt-5 rounded-xl border border-site-line bg-[#FAF8F4] p-4 text-[14px] text-site-moss">
              Thank you—your request is recorded. Our team will reach out with Concord lab and clinician care options. Questions? Call (833) 633-7385.
            </div>
          ) : (
            <form onSubmit={submit} className="mt-5 space-y-3.5">
              <input required placeholder="Full name" value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} className="w-full rounded-xl border border-site-line px-3.5 py-2.5 text-[14px]" />
              <input required type="email" placeholder="Email address" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full rounded-xl border border-site-line px-3.5 py-2.5 text-[14px]" />
              <input placeholder="Phone (optional)" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full rounded-xl border border-site-line px-3.5 py-2.5 text-[14px]" />
              <select value={form.interest} onChange={(e) => setForm({ ...form, interest: e.target.value })} className="w-full rounded-xl border border-site-line px-3.5 py-2.5 text-[14px]">
                <option>Hormone Lab Panel ($129) + Clinician Review</option>
                <option>Thyroid + Micronutrient Baseline Labs</option>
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
        Educational content only; no outcome or treatment is guaranteed. Any prescription or hormone therapy requires an individualized evaluation by a North Carolina-licensed clinician. Support: (833) 633-7385.
      </footer>
    </main>
  );
}
