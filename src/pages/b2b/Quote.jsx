import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { captureAttribution, getAttribution, trackEvent } from '@/lib/tracking';
import { applyStoreSeo } from '@/lib/storefront/seo';
import { B2B_CONTACT } from '@/lib/partner/offerings';
import { SUPPORT_SERVICES, SUPPORT_NOTE } from '@/lib/partner/telehealthServices';

const input =
  'w-full rounded-lg border border-site-line bg-site-surface px-3.5 py-2.5 text-[14px] text-site-moss outline-none focus:border-site-moss';

export default function Quote() {
  const [params] = useSearchParams();
  const slug = params.get('service') || '';
  const service = SUPPORT_SERVICES.find((s) => s.slug === slug);

  const [form, setForm] = useState({
    business_name: '', contact_name: '', email: '', phone: '', notes: '',
    consent_contact: false, consent_sms: false,
  });
  const [state, setState] = useState('idle');
  const [error, setError] = useState('');

  useEffect(() => {
    captureAttribution();
    applyStoreSeo({
      title: `${service ? service.name : 'Request a quote'} — MedRevolve`,
      description: service ? service.summary : 'Request a quote for telehealth support services.',
      path: slug ? `/quote?service=${slug}` : '/quote',
    });
    trackEvent('page_view', { service_interest: slug || 'quote' });
  }, [slug, service]);

  const set = (key) => (e) =>
    setForm((f) => ({ ...f, [key]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));

  async function submit(e) {
    e.preventDefault();
    setError('');
    if (!form.consent_contact) {
      setError('Please agree to be contacted so we can send your quote.');
      return;
    }
    setState('busy');
    try {
      const res = await base44.functions.invoke('b2bQuoteRequest', {
        ...form,
        service: slug,
        attribution: getAttribution(),
        landing_path: `${window.location.pathname}${window.location.search}`,
        referrer: document.referrer || '',
      });
      if (!res?.data?.ok) throw new Error(res?.data?.error || 'We could not send your request.');
      trackEvent('form_submit', { service_interest: slug || 'quote' });
      setState('done');
    } catch (err) {
      setError(err?.response?.data?.error || err?.message || 'We could not send your request.');
      setState('idle');
    }
  }

  return (
    <section className="bg-site-cream">
      <div className="mx-auto max-w-xl px-5 py-12 sm:px-8 md:py-16">
        <h1 className="font-display text-[30px] leading-tight tracking-tight text-site-moss sm:text-[38px]">
          {service ? service.name : 'Request a quote'}
        </h1>
        {service && <p className="mt-3 text-[14px] leading-relaxed text-site-greige">{service.summary}</p>}

        {state === 'done' ? (
          <div className="mt-8 border border-site-line bg-site-surface p-6">
            <p className="text-[16px] font-semibold text-site-moss">Request received.</p>
            <p className="mt-2 text-[13px] text-site-greige">
              We will email you about your quote. You can also call {B2B_CONTACT.phoneDisplay}.
            </p>
            <Link to="/services" className="mt-4 inline-block text-[13px] font-semibold text-site-moss underline">
              Back to services
            </Link>
          </div>
        ) : (
          <form onSubmit={submit} className="mt-8 space-y-3" noValidate>
            <input className={input} placeholder="Business name *" value={form.business_name} onChange={set('business_name')} />
            <input className={input} placeholder="Your name *" value={form.contact_name} onChange={set('contact_name')} />
            <input className={input} type="email" placeholder="Work email *" value={form.email} onChange={set('email')} />
            <input className={input} type="tel" placeholder="Phone" value={form.phone} onChange={set('phone')} />
            <textarea className={`${input} min-h-[90px]`} placeholder="What do you need? Please do not include patient information." value={form.notes} onChange={set('notes')} />
            <label className="flex gap-2.5 text-[12px] leading-relaxed text-site-greige">
              <input type="checkbox" className="mt-0.5" checked={form.consent_contact} onChange={set('consent_contact')} />
              <span>I agree that MedRevolve may contact me by email and phone about this request. *</span>
            </label>
            <label className="flex gap-2.5 text-[12px] leading-relaxed text-site-greige">
              <input type="checkbox" className="mt-0.5" checked={form.consent_sms} onChange={set('consent_sms')} />
              <span>Text me about this request. Message and data rates may apply. Reply STOP to opt out. Optional.</span>
            </label>
            {error && <p className="text-[12px] font-semibold text-site-rust">{error}</p>}
            <button type="submit" disabled={state === 'busy'} className="w-full rounded-lg bg-site-rust px-5 py-3 text-[14px] font-semibold text-site-cream disabled:opacity-60">
              {state === 'busy' ? 'Sending…' : 'Send request'}
            </button>
          </form>
        )}
        <p className="mt-6 text-[11px] leading-relaxed text-site-greige">
          {SUPPORT_NOTE} <Link to="/Privacy" className="underline">Privacy Policy</Link>
        </p>
      </div>
    </section>
  );
}
