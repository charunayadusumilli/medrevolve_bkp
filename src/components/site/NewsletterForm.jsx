import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { captureAttribution, trackConversion } from '@/lib/tracking';

const INTERESTS = [
  { value: 'consumer_general', label: 'General care notes' },
  { value: 'consumer_weight_loss', label: 'Weight care' },
  { value: 'consumer_mens_health', label: "Men's health" },
  { value: 'consumer_womens_health', label: "Women's health" },
  { value: 'consumer_longevity', label: 'Longevity' },
  { value: 'consumer_skincare', label: 'Skin care' },
];

/**
 * Audience capture: email and/or text subscribe with separate, unchecked
 * consent for each channel. Saves to the MarketingContact CRM via the
 * audienceSubscribe function (dedupe/resume + UTM attribution server-side).
 */
export default function NewsletterForm({ captureForm = 'footer_newsletter' }) {
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [segment, setSegment] = useState('consumer_general');
  const [emailConsent, setEmailConsent] = useState(false);
  const [smsConsent, setSmsConsent] = useState(false);
  const [website, setWebsite] = useState(''); // honeypot
  const [state, setState] = useState('idle');
  const [message, setMessage] = useState('');

  // Resume first-touch UTM attribution as soon as the form is on screen.
  useEffect(() => { captureAttribution(); }, []);

  const fail = (text) => { setState('error'); setMessage(text); };

  const submit = async (e) => {
    e.preventDefault();
    const cleanEmail = email.trim().toLowerCase();
    const cleanPhone = phone.trim();
    if (cleanEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) return fail('Enter a valid email address.');
    if (cleanEmail && !emailConsent) return fail('Check the email consent box, or remove your email address.');
    if (cleanPhone && !smsConsent) return fail('Check the text-message consent box, or remove your phone number.');
    if (!cleanEmail && !cleanPhone) return fail('Add an email or mobile number to subscribe.');

    setState('saving');
    setMessage('');
    try {
      const { data } = await base44.functions.invoke('audienceSubscribe', {
        email: cleanEmail,
        phone: cleanPhone,
        segment,
        email_consent: emailConsent,
        sms_consent: smsConsent,
        capture_form: captureForm,
        website,
        attribution: captureAttribution(),
      });
      if (data?.error) return fail(data.error);
      trackConversion('subscribe', { segment_interest: segment, service_interest: captureForm });
      setState('done');
      setMessage(data?.status === 'updated'
        ? "You're already on the list — we've updated your subscription."
        : "You're on the list. Welcome to MedRevolve.");
      setEmail(''); setPhone(''); setEmailConsent(false); setSmsConsent(false);
    } catch (err) {
      fail(err?.response?.data?.error || err?.data?.error || "That didn't save. Try again.");
    }
  };

  const inputClass = 'h-10 w-full rounded-lg border border-site-line bg-site-surface px-3 text-[13px] outline-none focus:border-site-moss';

  return (
    <form onSubmit={submit} className="w-full max-w-sm" noValidate>
      <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-site-greige">
        Care notes, once a month
      </p>
      <div className="mt-2 space-y-2">
        <label className="sr-only" htmlFor={`${captureForm}-email`}>Email address</label>
        <input id={`${captureForm}-email`} type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@email.com" className={inputClass} />
        <label className="sr-only" htmlFor={`${captureForm}-phone`}>Mobile number (optional, for texts)</label>
        <input id={`${captureForm}-phone`} type="tel" autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Mobile number for texts (optional)" className={inputClass} />
        <label className="sr-only" htmlFor={`${captureForm}-interest`}>I'm interested in</label>
        <select id={`${captureForm}-interest`} value={segment} onChange={(e) => setSegment(e.target.value)} className={inputClass}>
          {INTERESTS.map((i) => <option key={i.value} value={i.value}>{i.label}</option>)}
        </select>
        {/* Honeypot — hidden from people, catches bots */}
        <input type="text" value={website} onChange={(e) => setWebsite(e.target.value)} tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
      </div>

      <label className="mt-3 flex items-start gap-2 text-[12px] leading-relaxed text-site-greige">
        <input type="checkbox" checked={emailConsent} onChange={(e) => setEmailConsent(e.target.checked)} className="mt-0.5" />
        <span>Email me MedRevolve care notes and new treatment announcements. I can unsubscribe at any time.</span>
      </label>
      <label className="mt-2 flex items-start gap-2 text-[12px] leading-relaxed text-site-greige">
        <input type="checkbox" checked={smsConsent} onChange={(e) => setSmsConsent(e.target.checked)} className="mt-0.5" />
        <span>
          Text me MedRevolve offers and updates at the mobile number above. Consent is not a condition of
          purchase. Message frequency varies. Message &amp; data rates may apply. Reply STOP to unsubscribe,
          HELP for help. See our <Link to="/Privacy" className="underline">Privacy Policy</Link> and{' '}
          <Link to="/Terms" className="underline">Terms</Link>.
        </span>
      </label>

      <button type="submit" disabled={state === 'saving'} className="mt-3 h-10 w-full rounded-lg bg-site-moss px-4 text-[12px] font-semibold text-site-cream transition-opacity duration-200 hover:opacity-90 disabled:opacity-50">
        {state === 'saving' ? 'Saving…' : 'Subscribe'}
      </button>
      {state === 'done' && <p role="status" className="mt-2 text-[12px] text-site-moss">{message}</p>}
      {state === 'error' && <p role="alert" className="mt-2 text-[12px] text-site-rust">{message}</p>}
    </form>
  );
}
