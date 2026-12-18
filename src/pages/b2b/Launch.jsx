import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Check, Loader2 } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { captureAttribution, getAttribution, trackEvent } from '@/lib/tracking';
import { applyStoreSeo } from '@/lib/storefront/seo';
import BookDemoLink from '@/components/BookDemoLink';
import {
  LAUNCH_OFFER,
  launchOfferActive,
  SERVICE_CATALOG,
  STRIPE_DISCLOSURE,
  PRICE_NOTE,
  B2B_CONTACT,
} from '@/lib/partner/offerings';

const INCLUDED = [
  'Entity formation and setup',
  'Your branded storefront and domain',
  'Provider network and patient intake',
  'Pharmacy integration and order routing',
  'Payment integration on your own checkout',
  'Product catalog build and import',
  'Marketing integration: channels, tracking, lifecycle flows',
  'Your business portal: sales, products and customers in one view',
];

const STAGES = [
  { value: 'idea', label: 'Idea stage, nothing formed yet' },
  { value: 'entity_formed', label: 'Entity formed, no platform yet' },
  { value: 'live_no_rx', label: 'Selling, but no provider or pharmacy setup' },
  { value: 'live_scaling', label: 'Live and scaling' },
];

const input =
  'w-full rounded-lg border border-site-line bg-site-surface px-3.5 py-2.5 text-[14px] text-site-moss outline-none focus:border-site-moss';

export default function Launch() {
  const [params] = useSearchParams();
  const sourceService = params.get('service') || '';
  const canceled = params.get('canceled') === '1';
  const active = launchOfferActive();

  const [form, setForm] = useState({
    business_name: '',
    contact_name: '',
    email: '',
    phone: '',
    website: '',
    stage: '',
    notes: '',
    consent_contact: false,
    consent_sms: false,
  });
  const [services, setServices] = useState(() =>
    sourceService && sourceService !== 'full-platform-bundle' ? [sourceService] : []
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [me, setMe] = useState(null);
  const [authReady, setAuthReady] = useState(false);

  const pickable = useMemo(
    () => SERVICE_CATALOG.filter((s) => s.slug !== 'full-platform-bundle'),
    []
  );

  useEffect(() => {
    captureAttribution();
    applyStoreSeo({
      title: 'Launch offer: every platform feature for $4,999 — MedRevolve',
      description: `${LAUNCH_OFFER.headline} ${LAUNCH_OFFER.support}`,
      path: '/launch',
    });
    trackEvent('page_view', { service_interest: sourceService || 'launch' });
  }, [sourceService]);

  // Account first: no checkout without a signed-in business account.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const ok = await base44.auth.isAuthenticated();
        if (ok) {
          const user = await base44.auth.me();
          if (!cancelled && user) {
            setMe(user);
            setForm((f) => ({
              ...f,
              email: f.email || user.email || '',
              contact_name: f.contact_name || user.full_name || '',
            }));
          }
        }
      } catch {
        if (!cancelled) setMe(null);
      }
      if (!cancelled) setAuthReady(true);
    })();
    return () => { cancelled = true; };
  }, []);

  const set = (key) => (e) =>
    setForm((f) => ({ ...f, [key]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));

  const toggle = (slug) =>
    setServices((list) => (list.includes(slug) ? list.filter((s) => s !== slug) : [...list, slug]));

  async function submit(e) {
    e.preventDefault();
    setError('');
    if (!form.consent_contact) {
      setError('Please agree to be contacted so we can schedule your onboarding.');
      return;
    }
    setBusy(true);
    trackEvent('checkout_start', { service_interest: sourceService || 'launch' });
    try {
      const res = await base44.functions.invoke('b2bLaunchCheckout', {
        ...form,
        services_interested: services,
        source_service: sourceService,
        attribution: getAttribution(),
        landing_path: `${window.location.pathname}${window.location.search}`,
        referrer: document.referrer || '',
      });
      const url = res?.data?.url;
      if (!url) throw new Error(res?.data?.error || 'Checkout could not start.');
      window.location.assign(url);
    } catch (err) {
      setError(err?.response?.data?.error || err?.message || 'Checkout could not start. Please try again.');
      setBusy(false);
    }
  }

  return (
    <>
      <section className="border-b border-site-line bg-site-moss text-site-cream">
        <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8 md:py-16">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-site-rust">
            {LAUNCH_OFFER.label}
          </p>
          <h1 className="mt-3 max-w-3xl font-display text-[34px] leading-[1.08] tracking-tight sm:text-[48px]">
            {LAUNCH_OFFER.headline}
          </h1>
          <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-site-cream/70">
            Your own telehealth business, built end to end: entity, providers, pharmacy, payments, storefront,
            marketing and a portal where you see your sales, products and customers.
          </p>
          <p className="mt-6 inline-flex border border-site-cream/25 px-4 py-2 font-mono text-[11px] tracking-wide text-site-cream/80">
            {LAUNCH_OFFER.price} one-time setup · {LAUNCH_OFFER.support}
          </p>
        </div>
      </section>

      <section className="bg-site-cream">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-12 sm:px-8 md:py-16 lg:grid-cols-[1fr_1.15fr] lg:gap-14">
          <div>
            <h2 className="font-display text-[26px] leading-tight tracking-tight text-site-moss sm:text-[32px]">
              Everything included
            </h2>
            <ul className="mt-6 space-y-3">
              {INCLUDED.map((item) => (
                <li key={item} className="flex gap-3 text-[14px] leading-relaxed text-site-greige">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-site-rust" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <p className="mt-8 max-w-md border-l-2 border-site-line pl-4 text-[12px] leading-relaxed text-site-greige">
              Ongoing terms are set out in your proposal. They are agreed separately and are not charged at this
              checkout.
              Provider services are delivered by independent licensed clinicians and prescriptions are filled by
              licensed pharmacies. MedRevolve does not guarantee approval by any processor, pharmacy or regulator.
            </p>
            <p className="mt-6 text-[12px] text-site-greige">
              Want just one piece?{' '}
              <Link to="/services" className="font-semibold text-site-moss underline underline-offset-4">
                See every service and price
              </Link>
            </p>
          </div>

          <div className="border border-site-line bg-site-surface p-5 sm:p-7">
            {!active ? (
              <div>
                <h2 className="text-[20px] font-semibold text-site-moss">This offer has ended</h2>
                <p className="mt-2 text-[14px] text-site-greige">
                  Call {B2B_CONTACT.phoneDisplay} or email {B2B_CONTACT.email} for current pricing.
                </p>
              </div>
            ) : !authReady ? (
              <p className="py-10 text-center text-[13px] text-site-greige">Checking your account…</p>
            ) : !me ? (
              <div>
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-site-rust">Step 1 of 2</p>
                <h2 className="mt-2 text-[20px] font-semibold text-site-moss">Create your account</h2>
                <p className="mt-2 text-[13px] leading-relaxed text-site-greige">
                  Your launch is set up under your own business account — entity, portal, payouts and
                  support all attach to it. Create the account or sign in, then you come straight back
                  here to complete the $4,999 setup.
                </p>
                <button
                  type="button"
                  onClick={() => base44.auth.redirectToLogin(window.location.href)}
                  className="mt-5 inline-flex w-full items-center justify-center rounded-lg bg-site-rust px-5 py-3 text-[14px] font-semibold text-site-cream transition-opacity hover:opacity-90"
                >
                  Create account or sign in
                </button>
                <p className="mt-4 text-[12px] leading-relaxed text-site-greige">
                  Prefer to talk it through first?{' '}
                  <BookDemoLink className="font-semibold text-site-moss underline underline-offset-4">
                    Book a 20-minute call
                  </BookDemoLink>
                  .
                </p>
              </div>
            ) : (
              <form onSubmit={submit} className="space-y-4" noValidate>
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-site-rust">Step 2 of 2</p>
                <h2 className="text-[20px] font-semibold text-site-moss">Claim your launch</h2>
                <p className="text-[12px] text-site-greige">Signed in as {me.email}</p>
                {canceled && (
                  <p className="rounded-lg border border-site-line bg-site-cream px-3 py-2 text-[12px] text-site-greige">
                    Checkout was canceled. Your details are saved; you can try again below.
                  </p>
                )}
                <div className="grid gap-3 sm:grid-cols-2">
                  <input className={input} placeholder="Business name *" required value={form.business_name} onChange={set('business_name')} />
                  <input className={input} placeholder="Your name *" required value={form.contact_name} onChange={set('contact_name')} />
                  <input className={input} type="email" placeholder="Work email *" required value={form.email} onChange={set('email')} />
                  <input className={input} type="tel" placeholder="Phone" value={form.phone} onChange={set('phone')} />
                </div>
                <input className={input} placeholder="Current website (optional)" value={form.website} onChange={set('website')} />
                <select className={input} value={form.stage} onChange={set('stage')}>
                  <option value="">Where is your business today?</option>
                  {STAGES.map((s) => (
                    <option key={s.value} value={s.value}>{s.label}</option>
                  ))}
                </select>

                <div>
                  <p className="text-[12px] font-semibold text-site-moss">Which parts matter most to you?</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {pickable.map((s) => (
                      <button
                        type="button"
                        key={s.slug}
                        onClick={() => toggle(s.slug)}
                        className={`rounded-full border px-3 py-1.5 text-[11px] font-semibold transition-colors ${
                          services.includes(s.slug)
                            ? 'border-site-moss bg-site-moss text-site-cream'
                            : 'border-site-line text-site-greige hover:border-site-moss'
                        }`}
                      >
                        {s.name}
                      </button>
                    ))}
                  </div>
                </div>

                <textarea className={`${input} min-h-[80px]`} placeholder="Anything we should know? (optional)" value={form.notes} onChange={set('notes')} />

                <label className="flex gap-2.5 text-[12px] leading-relaxed text-site-greige">
                  <input type="checkbox" className="mt-0.5" checked={form.consent_contact} onChange={set('consent_contact')} />
                  <span>I agree that MedRevolve may contact me by email and phone about my launch. *</span>
                </label>
                <label className="flex gap-2.5 text-[12px] leading-relaxed text-site-greige">
                  <input type="checkbox" className="mt-0.5" checked={form.consent_sms} onChange={set('consent_sms')} />
                  <span>
                    Text me onboarding updates. Message and data rates may apply. Reply STOP to opt out. Optional.
                  </span>
                </label>

                {error && <p className="text-[12px] font-semibold text-site-rust">{error}</p>}

                <button
                  type="submit"
                  disabled={busy}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-site-rust px-5 py-3 text-[14px] font-semibold text-site-cream transition-opacity hover:opacity-90 disabled:opacity-60"
                >
                  {busy && <Loader2 className="h-4 w-4 animate-spin" />}
                  Continue to secure checkout · $4,999
                </button>
                <p className="text-[10px] leading-relaxed text-site-greige">
                  {STRIPE_DISCLOSURE} By continuing you agree to our{' '}
                  <Link to="/Terms" className="underline">Terms</Link>,{' '}
                  <Link to="/RefundPolicy" className="underline">Refund Policy</Link> and{' '}
                  <Link to="/Privacy" className="underline">Privacy Policy</Link>.
                </p>
              </form>
            )}
          </div>
        </div>
        <p className="mx-auto max-w-7xl px-5 pb-12 text-[11px] leading-relaxed text-site-greige sm:px-8">{PRICE_NOTE}</p>
      </section>
    </>
  );
}