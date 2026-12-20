import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { captureAttribution, getAttribution, trackEvent, withTracking } from '@/lib/tracking';
import { applyStoreSeo } from '@/lib/storefront/seo';
import { B2B_CONTACT } from '@/lib/partner/offerings';

const input =
  'w-full rounded-lg border border-site-line bg-site-surface px-3.5 py-2.5 text-[16px] sm:text-[14px] text-site-moss outline-none focus:border-site-moss';

const SECTIONS = [
  {
    title: '1. Your business',
    fields: [
      ['legal_name', 'Legal business name *'],
      ['dba', 'Brand or DBA name'],
      ['entity_type', 'Entity type', ['LLC', 'C corporation', 'S corporation', 'Partnership', 'Sole proprietor', 'Not formed yet']],
      ['formation_state', 'State of formation'],
      ['in_business_since', 'In business since (month and year)'],
      ['website', 'Website that will take payments'],
    ],
  },
  {
    title: '2. What you sell',
    fields: [
      ['business_model', 'Business model', ['Software or services to businesses', 'Telehealth visits', 'Telehealth with prescriptions', 'Med spa or clinic', 'Pharmacy', 'Supplements or wellness retail', 'Other']],
      ['what_you_sell', 'Describe what the customer pays for'],
      ['billing_model', 'How you bill', ['One-time', 'Monthly subscription', 'Both']],
    ],
  },
  {
    title: '3. Volume and history',
    fields: [
      ['monthly_volume', 'Expected monthly card volume', ['Under $10k', '$10k to $40k', '$40k to $100k', '$100k to $500k', 'Over $500k']],
      ['average_ticket', 'Average sale amount'],
      ['highest_ticket', 'Largest sale amount'],
      ['processing_history', 'Card processing history', ['None yet', 'Under 6 months', '6 to 24 months', 'Over 2 years']],
      ['current_processor', 'Current or past processor'],
      ['chargeback_rate', 'Chargeback rate, if known'],
      ['ever_terminated', 'Has a processor ever closed your account?', ['No', 'Yes', 'Not sure']],
    ],
  },
  {
    title: '4. Healthcare setup',
    fields: [
      ['licenses', 'Licenses and certifications (for example LegitScript status)'],
      ['provider_partner', 'Provider group, if any'],
      ['pharmacy_partner', 'Pharmacy, if any'],
    ],
  },
  {
    title: '5. Contact',
    fields: [
      ['contact_name', 'Your name *'],
      ['email', 'Work email *'],
      ['phone', 'Phone'],
    ],
  },
];

const NEEDS = ['Merchant account', 'Payment gateway', 'Subscription billing', 'Backup processor', 'ACH or bank payments', 'Business bank account'];

const DOCS = [
  'Formation documents and IRS EIN letter',
  'Government ID for each owner of 25% or more',
  'Voided check or bank letter',
  'Last 3 months of business bank statements (personal if the account is new)',
  'Last 3 to 6 months of processing statements, if you have them',
  'Live website with prices, terms, privacy, refund and contact pages',
  'Healthcare licenses, provider and pharmacy agreements, certifications',
];

export default function PaymentIntake() {
  const [form, setForm] = useState({});
  const [needDecisions, setNeedDecisions] = useState({});
  const [consent, setConsent] = useState({ contact: false, share: false });
  const [state, setState] = useState('idle');
  const [error, setError] = useState('');

  useEffect(() => {
    captureAttribution();
    applyStoreSeo({
      title: 'Payment processing and merchant account intake — MedRevolve',
      description: 'Tell us about your business and we will review processor, gateway and banking options. Approval is decided by the processor and bank.',
      path: '/payment-intake',
    });
    trackEvent('page_view', { service_interest: 'payment-intake' });
  }, []);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));
  const needs = NEEDS.filter((n) => needDecisions[n] === 'selected'); const needsSkipped = NEEDS.filter((n) => needDecisions[n] === 'skipped');

  async function submit(e) {
    e.preventDefault();
    setError('');
    if (NEEDS.some((n) => !needDecisions[n])) { setError('Please add or skip each payment/banking need individually.'); return; } if (!form.heard_from || !form.why_now || !form.preferred_channel || !form.payer_model) { setError('Please complete source, why, preferred channel and payer model.'); return; } setState('busy');
    try {
      const res = await base44.functions.invoke('b2bPaymentIntake', {
        ...form,
        services_needed: needs, services_skipped: needsSkipped,
        consent_contact: consent.contact,
        consent_share: consent.share,
        attribution: getAttribution(),
      });
      if (!res?.data?.ok) throw new Error(res?.data?.error || 'We could not send the form.');
      trackEvent('form_submit', { service_interest: 'payment-intake' });
      setState('done');
    } catch (err) {
      setError(err?.response?.data?.error || err?.message || 'We could not send the form.');
      setState('idle');
    }
  }

  return (
    <section className="bg-site-cream">
      <div className="mx-auto max-w-3xl px-5 py-12 sm:px-8 md:py-16">
        <h1 className="font-display text-[30px] leading-tight tracking-tight text-site-moss sm:text-[40px]">
          Payment processing and merchant account intake
        </h1>
        <p className="mt-3 text-[14px] leading-relaxed text-site-greige">
          Business facts only. Do not enter Social Security, tax ID, bank or card numbers. You give those directly to
          the processor or bank in their own secure application.
        </p>

        {state === 'done' ? (
          <div className="mt-8 border border-site-line bg-site-surface p-6">
            <p className="text-[16px] font-semibold text-site-moss">Intake received.</p>
            <p className="mt-2 text-[13px] text-site-greige">We will contact you by your preferred channel. Next steps, in order:</p><div className="mt-4 grid gap-2"><Link className="inline-flex min-h-[52px] items-center justify-center rounded-lg bg-site-rust px-4 text-[14px] font-semibold text-site-cream" to={withTracking('/quote?service=payment-integration')}>Quote payment integration first</Link><Link className="inline-flex min-h-[52px] items-center justify-center rounded-lg border border-site-moss px-4 text-[14px] font-semibold text-site-moss" to={withTracking('/quote?service=readiness-audit')}>Quote the $500 readiness audit</Link><a className="inline-flex min-h-[52px] items-center justify-center rounded-lg border border-site-line px-4 text-[14px] font-semibold text-site-moss" href={`tel:${B2B_CONTACT.phoneTel}`}>Call {B2B_CONTACT.phoneDisplay}</a></div><p className="hidden"></p>
          </div>
        ) : (
          <form onSubmit={submit} className="mt-8 space-y-8" noValidate>
            {SECTIONS.map((section) => (
              <fieldset key={section.title}>
                <legend className="text-[16px] font-semibold text-site-moss">{section.title}</legend>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  {section.fields.map(([key, label, options]) => (
                    <label key={key} className="block text-[12px] text-site-greige">
                      {label}
                      {options ? (
                        <select className={`${input} mt-1`} value={form[key] || ''} onChange={set(key)}>
                          <option value="">Choose</option>
                          {options.map((o) => <option key={o} value={o}>{o}</option>)}
                        </select>
                      ) : (
                        <input className={`${input} mt-1`} value={form[key] || ''} onChange={set(key)} />
                      )}
                    </label>
                  ))}
                </div>
              </fieldset>
            ))}

            <div>
              <p className="text-[16px] font-semibold text-site-moss">6. What you need - add or skip each one</p>
              <p className="mt-1 text-[12px] text-site-greige">Cash-pay, insurance and hybrid businesses are all welcome; your model never blocks this intake.</p>
              <div className="mt-3 grid gap-3 sm:grid-cols-3">
                <label className="block text-[12px] text-site-greige">How did you hear about us? (source) *<select className={`${input} mt-1`} value={form.heard_from || ''} onChange={set('heard_from')}><option value="">Choose source</option>{['Google','Meta','TikTok','Threads','X','Email','Text / SMS','Referral / partner','Event','Other'].map((o) => <option key={o}>{o}</option>)}</select></label>
                <label className="block text-[12px] text-site-greige">Why now? (why) *<select className={`${input} mt-1`} value={form.why_now || ''} onChange={set('why_now')}><option value="">Choose why</option>{['New business','Processor closed / at risk','Add subscriptions','Lower fees','Add ACH / bank payments','Need a business bank account','Other'].map((o) => <option key={o}>{o}</option>)}</select></label>
                <label className="block text-[12px] text-site-greige">Preferred contact channel *<select className={`${input} mt-1`} value={form.preferred_channel || ''} onChange={set('preferred_channel')}><option value="">Choose channel</option><option value="email">Email</option><option value="phone_call">Phone call</option><option value="text">Text</option><option value="video_call">Video call</option></select></label>
              </div>
              <label className="mt-3 block text-[12px] text-site-greige">Payer model *<select className={`${input} mt-1`} value={form.payer_model || ''} onChange={set('payer_model')}><option value="">Choose one - none blocks you</option><option value="cash_pay">Cash-pay</option><option value="insurance">Insurance</option><option value="hybrid">Hybrid</option><option value="not_sure">Not sure yet</option></select></label>
              <div className="mt-4 space-y-2">
                {NEEDS.map((n) => (
                  <div key={n} className="flex flex-col gap-2 border border-site-line bg-site-surface p-3 sm:flex-row sm:items-center sm:justify-between">
                    <span className="text-[14px] font-semibold text-site-moss">{n}</span>
                    <span className="grid grid-cols-2 gap-2">
                      <button type="button" aria-pressed={needDecisions[n] === 'selected'} onClick={() => setNeedDecisions((d) => ({ ...d, [n]: 'selected' }))} className={`min-h-[48px] rounded-lg border px-4 text-[13px] font-semibold ${needDecisions[n] === 'selected' ? 'border-site-moss bg-site-moss text-site-cream' : 'border-site-line text-site-moss'}`}>Add</button>
                      <button type="button" aria-pressed={needDecisions[n] === 'skipped'} onClick={() => setNeedDecisions((d) => ({ ...d, [n]: 'skipped' }))} className={`min-h-[48px] rounded-lg border px-4 text-[13px] font-semibold ${needDecisions[n] === 'skipped' ? 'border-site-rust bg-site-rust text-site-cream' : 'border-site-line text-site-greige'}`}>Skip</button>
                    </span>
                  </div>
                ))}
              </div>
              <p className="mt-2 font-mono text-[12px] font-semibold text-site-rust">{Object.keys(needDecisions).length} of {NEEDS.length} needs decided</p>
            </div>

            <div className="border border-site-line bg-site-surface p-5">
              <p className="text-[13px] font-semibold text-site-moss">Have these ready for the processor application</p>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-[12px] text-site-greige">
                {DOCS.map((d) => <li key={d}>{d}</li>)}
              </ul>
            </div>

            <div className="space-y-2">
              <label className="flex gap-2.5 text-[12px] text-site-greige">
                <input type="checkbox" checked={consent.contact} onChange={(e) => setConsent((c) => ({ ...c, contact: e.target.checked }))} />
                <span>MedRevolve may contact me about this intake. *</span>
              </label>
              <label className="flex gap-2.5 text-[12px] text-site-greige">
                <input type="checkbox" checked={consent.share} onChange={(e) => setConsent((c) => ({ ...c, share: e.target.checked }))} />
                <span>MedRevolve may share this business summary with payment processors and banks to review my options. MedRevolve may be paid a referral fee. *</span>
              </label>
            </div>

            {error && <p className="text-[12px] font-semibold text-site-rust">{error}</p>}
            <button type="submit" disabled={state === 'busy'} className="w-full rounded-lg bg-site-rust px-5 py-3 text-[14px] font-semibold text-site-cream disabled:opacity-60">
              {state === 'busy' ? 'Sending…' : 'Send intake'}
            </button>
            <p className="text-[11px] leading-relaxed text-site-greige">
              MedRevolve is not a bank or payment processor. Approval, rates, limits and reserves are decided by the
              processor and bank. <Link to="/Privacy" className="underline">Privacy Policy</Link>
            </p>
          </form>
        )}
      </div>
    </section>
  );
}
