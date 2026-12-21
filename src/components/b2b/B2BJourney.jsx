import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Check, Loader2, X } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { captureAttribution, getAttribution, trackEvent } from '@/lib/tracking';
import { applyStoreSeo } from '@/lib/storefront/seo';
import {
  AD_SPEND_PER_CHANNEL_USD,
  B2B_CONTACT,
  LAUNCH_OFFER,
  MARKETING_CHANNELS,
  PRICE_NOTE,
  SERVICE_CATALOG,
  SERVICE_PRICING_USD,
  STRIPE_DISCLOSURE,
} from '@/lib/partner/offerings';
import { SUPPORT_SERVICES } from '@/lib/partner/telehealthServices';
import RuoAuditFields from '@/components/b2b/RuoAuditFields';
import { normalizeWebsiteUrl, RUO_INCOMPLETE_ERROR, RUO_WEBSITE_PROMISE } from '@/lib/partner/website';

const input = 'w-full min-h-[48px] rounded-lg border border-site-line bg-site-surface px-3.5 py-2.5 text-[16px] sm:text-[14px] text-site-moss outline-none focus:border-site-moss';
const label = 'block text-[12px] font-semibold text-site-moss';
const primaryBtn = 'inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-lg bg-site-rust px-5 py-3 text-[15px] font-semibold text-site-cream transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50';
const secondaryBtn = 'inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-lg border border-site-moss px-5 py-3 text-[15px] font-semibold text-site-moss disabled:cursor-not-allowed disabled:opacity-50';
const STORAGE_KEY = 'mr_b2b_journey_v2';
const isKnownService = (slug) =>
  Boolean(slug && (SERVICE_CATALOG.some((s) => s.slug === slug) || SUPPORT_SERVICES.some((s) => s.slug === slug)));
const MARKETING_SLUGS = ['marketing-engine', 'marketing-integration'];
const SUPPORT_MARKETING_SLUGS = ['social-setup', 'content-calendar', 'lead-follow-up'];
const money = (n) => `$${Number(n || 0).toLocaleString('en-US')}`;

const STAGES = [
  ['idea', 'Idea stage, nothing formed yet'],
  ['entity_formed', 'Entity formed, no platform yet'],
  ['live_no_rx', 'Selling, but no provider or pharmacy setup'],
  ['live_scaling', 'Live and scaling'],
];

function DecisionButtons({ value, onChange, addLabel = 'Add', skipLabel = 'Skip' }) {
  return (
    <div className="grid grid-cols-2 gap-2">
      <button type="button" aria-pressed={value === 'selected'} onClick={() => onChange('selected')} className={`inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-lg border px-3 text-[14px] font-semibold ${value === 'selected' ? 'border-site-moss bg-site-moss text-site-cream' : 'border-site-line text-site-moss'}`}>
        <Check className="h-4 w-4" /> {addLabel}
      </button>
      <button type="button" aria-pressed={value === 'skipped'} onClick={() => onChange('skipped')} className={`inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-lg border px-3 text-[14px] font-semibold ${value === 'skipped' ? 'border-site-rust bg-site-rust text-site-cream' : 'border-site-line text-site-greige'}`}>
        <X className="h-4 w-4" /> {skipLabel}
      </button>
    </div>
  );
}

export default function B2BJourney({ defaultService = '', heading }) {
  const [params] = useSearchParams();
  const paramService = params.get('service') || '';
  const canceled = params.get('canceled') === '1';
  const [step, setStep] = useState('intake');
  const initialSlug = isKnownService(paramService) ? paramService : isKnownService(defaultService) ? defaultService : '';
  const [originSlug, setOriginSlug] = useState(initialSlug);
  // Only the service the visitor came for is pre-included. Nothing else is.
  const [originDecision, setOriginDecision] = useState(initialSlug ? 'selected' : '');
  const [decisions, setDecisions] = useState({});
  const [channelDecisions, setChannelDecisions] = useState({});
  const [channelsDone, setChannelsDone] = useState(false);
  const [leadId, setLeadId] = useState('');
  const [saveState, setSaveState] = useState('idle');
  const [packageChoice, setPackageChoice] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    business_name: '', contact_name: '', email: '', phone: '', website: '', website_url: '', stage: '',
    business_model: '', heard_from: '', why_now: '', preferred_channel: '', notes: '',
    ruo_marketing_current: '', ruo_payment_processors: '', ruo_pricing_url: '',
    ruo_pricing_file_uri: '', ruo_pricing_file_name: '', ruo_other_details: '',
    consent_contact: false, consent_sms: false,
  });
  const restored = useRef(false);
  const savedSignature = useRef('');

  const originCatalog = SERVICE_CATALOG.find((s) => s.slug === originSlug);
  const originSupport = SUPPORT_SERVICES.find((s) => s.slug === originSlug);
  const origin = originCatalog || (originSupport ? { ...originSupport, price: 'Quoted after intake', ballpark: 'Quoted after intake', included: [originSupport.includes] } : null);
  const isMarketingOrigin = MARKETING_SLUGS.includes(originSlug) || SUPPORT_MARKETING_SLUGS.includes(originSlug);
  // Only the thirteen priced services can be added one by one. Quote-only work and
  // the optional package are never pre-included and never part of the total.
  const otherServices = useMemo(
    () => SERVICE_CATALOG.filter((s) => !s.quoteOnly && s.slug !== 'full-platform-bundle' && s.slug !== originSlug),
    [originSlug]
  );
  const selectedSlugs = useMemo(() => {
    const list = [];
    if (originDecision === 'selected') list.push(originSlug);
    otherServices.forEach((s) => { if (decisions[s.slug] === 'selected') list.push(s.slug); });
    return list;
  }, [originDecision, originSlug, otherServices, decisions]);
  const skippedSlugs = useMemo(() => {
    const list = [];
    if (originDecision === 'skipped') list.push(originSlug);
    otherServices.forEach((s) => { if (decisions[s.slug] === 'skipped') list.push(s.slug); });
    return list;
  }, [originDecision, originSlug, otherServices, decisions]);
  // RUO Safeguard Audit needs the website URL we will scan and crawl, captured
  // before the lead is saved. Every other service leaves the field unused.
  const ruoSelected = selectedSlugs.includes('ruo-safeguard-audit');
  const websiteCheck = normalizeWebsiteUrl(form.website_url);
  const pricingCheck = normalizeWebsiteUrl(form.ruo_pricing_url);
  const ruoPricingOk = Boolean(form.ruo_pricing_file_uri) || (form.ruo_pricing_url.trim() ? pricingCheck.ok : false);
  const ruoNeedsDetails = ruoSelected && (
    !websiteCheck.ok ||
    !form.ruo_marketing_current.trim() ||
    !form.ruo_payment_processors.trim() ||
    !ruoPricingOk
  );
  const ruoSummary = ruoSelected
    ? ` RUO Safeguard Audit intake: website ${websiteCheck.ok ? websiteCheck.value : 'missing'}; marketing "${form.ruo_marketing_current.trim() || 'missing'}"; payment processors "${form.ruo_payment_processors.trim() || 'missing'}"; pricing list ${form.ruo_pricing_file_name ? `attached (${form.ruo_pricing_file_name})` : pricingCheck.ok ? pricingCheck.value : 'missing'}; other details "${form.ruo_other_details.trim() || 'none'}".`
    : '';
  const marketingSelected = selectedSlugs.some((s) => MARKETING_SLUGS.includes(s) || SUPPORT_MARKETING_SLUGS.includes(s));
  const selectedChannels = MARKETING_CHANNELS.filter((c) => channelDecisions[c.slug] === 'selected');
  const skippedChannels = MARKETING_CHANNELS.filter((c) => channelDecisions[c.slug] === 'skipped');
  const adSpendTotal = marketingSelected ? selectedChannels.length * AD_SPEND_PER_CHANNEL_USD : 0;
  const setupTotal = selectedSlugs.reduce((sum, slug) => sum + (SERVICE_PRICING_USD[slug]?.setup || 0), 0);
  const monthlyTotal = selectedSlugs.reduce((sum, slug) => sum + (SERVICE_PRICING_USD[slug]?.monthly || 0), 0);
  const othersDecided = otherServices.filter((s) => decisions[s.slug]).length;
  const channelsDecided = MARKETING_CHANNELS.filter((c) => channelDecisions[c.slug]).length;
  const stepNumber = { intake: 1, origin: 2, channels: 3, others: marketingSelected || isMarketingOrigin ? 4 : 3, summary: 5, next: 6, done: 6 }[step];

  useEffect(() => {
    captureAttribution();
    applyStoreSeo({ title: `${origin?.name || 'Your'} quote — intake first | MedRevolve`, description: 'Complete intake first, quote the service you came for, then add or skip every other service and marketing channel individually.', path: window.location.pathname });
    trackEvent('page_view', { service_interest: originSlug });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (restored.current) return;
    restored.current = true;
    try {
      const saved = JSON.parse(window.sessionStorage.getItem(STORAGE_KEY) || 'null');
      if (saved && (!paramService || saved.originSlug === paramService || canceled)) {
        setForm((f) => ({ ...f, ...saved.form }));
        const savedSlug = saved.originSlug || paramService || defaultService;
        setOriginSlug(isKnownService(savedSlug) ? savedSlug : '');
        setOriginDecision(isKnownService(savedSlug) ? saved.originDecision || 'selected' : '');
        setDecisions(saved.decisions || {});
        setChannelDecisions(saved.channelDecisions || {});
        setChannelsDone(Boolean(saved.channelsDone));
        setLeadId(saved.leadId || '');
        if (saved.leadId) setSaveState('saved');
        setPackageChoice(saved.packageChoice || '');
        if (saved.step && saved.step !== 'intake' && isKnownService(saved.originSlug || paramService || defaultService)) setStep(saved.step);
      }
    } catch { /* private mode */ }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    try { window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ form, originSlug, originDecision, decisions, channelDecisions, channelsDone, leadId, packageChoice, step })); } catch { /* ignore */ }
  }, [form, originSlug, originDecision, decisions, channelDecisions, channelsDone, leadId, packageChoice, step]);

  useEffect(() => { window.scrollTo({ top: 0, behavior: 'smooth' }); }, [step]);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));
  const setField = (key, value) => setForm((f) => ({ ...f, [key]: value }));
  const nameFor = (slug) => SERVICE_CATALOG.find((s) => s.slug === slug)?.name || SUPPORT_SERVICES.find((s) => s.slug === slug)?.name || slug;

  function payload(extra = {}) {
    return {
      ...form,
      website_url: websiteCheck.ok ? websiteCheck.value : undefined,
      ruo_marketing_current: form.ruo_marketing_current.trim() || undefined,
      ruo_payment_processors: form.ruo_payment_processors.trim() || undefined,
      ruo_pricing_url: pricingCheck.ok ? pricingCheck.value : undefined,
      ruo_pricing_file_uri: form.ruo_pricing_file_uri || undefined,
      ruo_pricing_file_name: form.ruo_pricing_file_name || undefined,
      ruo_other_details: form.ruo_other_details.trim() || undefined,
      service: originSlug,
      source_service: originSlug,
      services_selected: selectedSlugs,
      services_skipped: skippedSlugs,
      services_interested: selectedSlugs,
      marketing_channels_selected: marketingSelected ? selectedChannels.map((c) => c.slug) : [],
      marketing_channels_skipped: marketingSelected ? skippedChannels.map((c) => c.slug) : MARKETING_CHANNELS.map((c) => c.slug),
      ad_spend_per_channel_usd: AD_SPEND_PER_CHANNEL_USD,
      ad_spend_total_usd: adSpendTotal,
      service_setup_total_usd: setupTotal,
      service_monthly_total_usd: monthlyTotal,
      intake_complete: true,
      package_choice: packageChoice || 'undecided',
      quote_summary: `Origin: ${nameFor(originSlug)} (${originDecision || 'undecided'}). Selected: ${selectedSlugs.map(nameFor).join(', ') || 'none'}. Skipped: ${skippedSlugs.map(nameFor).join(', ') || 'none'}. Marketing channels selected: ${selectedChannels.map((c) => c.name).join(', ') || 'none'}; skipped: ${skippedChannels.map((c) => c.name).join(', ') || 'none'}. Service setup ${money(setupTotal)}, monthly service ${money(monthlyTotal)}, ad spend separate ${money(adSpendTotal)} (${selectedChannels.length} x ${money(AD_SPEND_PER_CHANNEL_USD)}).${ruoSummary}`,
      attribution: getAttribution(),
      landing_path: `${window.location.pathname}${window.location.search}`,
      referrer: document.referrer || '',
      lead_id: leadId || undefined,
      ...extra,
    };
  }

  async function saveLead(extra = {}) {
    const body = payload(extra);
    const signature = JSON.stringify([body.services_selected, body.services_skipped, body.marketing_channels_selected, body.marketing_channels_skipped, body.package_choice, body.email, body.website_url, body.ruo_marketing_current, body.ruo_payment_processors, body.ruo_pricing_url, body.ruo_pricing_file_uri, body.ruo_other_details]);
    if (leadId && savedSignature.current === signature && !extra.package_choice) { setSaveState('saved'); return leadId; }
    setSaveState('saving');
    const res = await base44.functions.invoke('b2bQuoteRequest', body);
    if (!res?.data?.ok) throw new Error(res?.data?.error || 'We could not save your lead.');
    const id = res.data.lead_id || leadId;
    setLeadId(id);
    savedSignature.current = signature;
    setSaveState('saved');
    trackEvent('lead', { service_interest: originSlug, why: form.why_now });
    return id;
  }

  useEffect(() => {
    if (step !== 'summary') return;
    if (ruoNeedsDetails) { setSaveState('idle'); return; }
    saveLead().catch((err) => { setSaveState('error'); setError(err?.response?.data?.error || err?.message || 'We could not save your lead. Please retry.'); });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, ruoNeedsDetails]);

  function submitIntake(e) {
    e.preventDefault();
    setError('');
    if (!originSlug) return setError('Choose the service you came for so we can quote that one first.');
    if (!form.business_name.trim() || !form.contact_name.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) return setError('Business name, your name and a valid work email are required.');
    if (!form.stage || !form.business_model || !form.heard_from || !form.why_now || !form.preferred_channel) return setError('Please complete every intake question, including source, why and preferred channel.');
    if (['phone_call', 'text'].includes(form.preferred_channel) && !form.phone.trim()) return setError('Add a phone number for your preferred contact channel.');
    if (originSlug === 'ruo-safeguard-audit' && originDecision !== 'skipped' && (!normalizeWebsiteUrl(form.website_url).ok || !form.ruo_marketing_current.trim() || !form.ruo_payment_processors.trim() || !(form.ruo_pricing_file_uri || (form.ruo_pricing_url.trim() && normalizeWebsiteUrl(form.ruo_pricing_url).ok)))) return setError(RUO_INCOMPLETE_ERROR);
    if (!form.consent_contact) return setError('Please agree to be contacted so we can send your quote.');
    trackEvent('form_submit', { service_interest: originSlug, why: form.why_now });
    setStep('origin');
  }

  async function choosePackage(choice) {
    setError(''); setBusy(true); setPackageChoice(choice);
    try { await saveLead({ package_choice: choice }); if (choice === 'quote_only') setStep('done'); }
    catch (err) { setError(err?.response?.data?.error || err?.message || 'We could not save that choice.'); }
    setBusy(false);
  }

  async function payIndividual() {
    setError(''); setBusy(true);
    try {
      const id = await saveLead({ package_choice: 'individual' });
      setPackageChoice('individual');
      const res = await base44.functions.invoke('b2bServiceCheckout', payload({ package_choice: 'individual', lead_id: id }));
      const url = res?.data?.url;
      if (!url) throw new Error(res?.data?.error || 'Checkout could not start.');
      trackEvent('checkout_start', { service_interest: originSlug });
      window.location.assign(url);
    } catch (err) {
      setError(err?.response?.data?.error || err?.message || 'Checkout could not start. Your lead and quote summary are saved.');
      setBusy(false);
    }
  }

  async function payBundle() {
    setError(''); setBusy(true);
    try {
      const id = await saveLead({ package_choice: 'bundle_4999' });
      setPackageChoice('bundle_4999');
      const res = await base44.functions.invoke('b2bLaunchCheckout', payload({ package_choice: 'bundle_4999', lead_id: id }));
      const url = res?.data?.url;
      if (!url) throw new Error(res?.data?.error || 'Checkout could not start.');
      trackEvent('checkout_start', { service_interest: originSlug });
      window.location.assign(url);
    } catch (err) {
      setError(err?.response?.data?.error || err?.message || 'Checkout could not start. Your lead and package summary are saved.');
      setBusy(false);
    }
  }

  const summaryRows = [
    ['Service setup / one-time fees selected', money(setupTotal)],
    ['Monthly service fees selected', monthlyTotal ? `${money(monthlyTotal)} / month` : money(0)],
    [`Ad spend, separate from service fees (${selectedChannels.length} selected channel${selectedChannels.length === 1 ? '' : 's'} x ${money(AD_SPEND_PER_CHANNEL_USD)})`, money(adSpendTotal)],
    ['Individual services to initiate (setup + ad-spend allocation)', money(setupTotal + adSpendTotal)],
    ['Optional full-platform package instead', `${LAUNCH_OFFER.price} one-time`],
  ];

  return (
    <section className="bg-site-cream">
      <div className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-8 md:py-14">
        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-site-rust">Step {stepNumber} of 6 · Intake first · Payment optional</p>
        <h1 className="mt-3 font-display text-[30px] leading-tight tracking-tight text-site-moss sm:text-[42px]">{heading || (step === 'intake' ? 'Start with intake. No payment yet.' : origin?.name || 'Your quote')}</h1>
        <div className="mt-4 h-2 overflow-hidden rounded-full bg-site-line" aria-label={`Step ${stepNumber} of 6`}><div className="h-full bg-site-rust transition-all" style={{ width: `${(stepNumber / 6) * 100}%` }} /></div>
        <p className="mt-3 text-[13px] leading-relaxed text-site-greige">Cash-pay, insurance, or hybrid — every model is welcome. Your model never blocks your quote. Marketing is our main service, broken down channel by channel after intake.</p>
        {canceled && step !== 'intake' && <p className="mt-4 rounded-lg border border-site-line bg-site-surface px-3 py-2 text-[13px] text-site-greige">Checkout was canceled. Your intake, selections and saved lead are still here.</p>}
        {error && <p role="alert" className="mt-4 rounded-lg border border-site-rust bg-site-surface px-3 py-2 text-[13px] font-semibold text-site-rust">{error}</p>}

        {step === 'intake' && originSlug !== 'ruo-safeguard-audit' && (
          <div className="mt-6 flex flex-col gap-3 rounded-xl border border-site-rust/45 bg-site-surface p-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[13px] leading-relaxed text-site-greige">{RUO_WEBSITE_PROMISE}</p>
            <button
              type="button"
              onClick={() => { setOriginSlug('ruo-safeguard-audit'); setOriginDecision('selected'); setDecisions({}); setChannelDecisions({}); setChannelsDone(false); }}
              className="shrink-0 rounded-full bg-site-moss px-5 py-2.5 text-[12.5px] font-semibold text-site-cream"
            >
              Start RUO audit — enter your website
            </button>
          </div>
        )}

        {step === 'intake' && (
          <form onSubmit={submitIntake} className="mt-7 space-y-4" noValidate>
            <div><label className={label} htmlFor="origin-service">Which service did you come for? *</label>
              <select id="origin-service" className={input} value={originSlug} onChange={(e) => { setOriginSlug(e.target.value); setOriginDecision(e.target.value ? 'selected' : ''); setDecisions({}); setChannelDecisions({}); setChannelsDone(false); }}>
                <option value="">Choose the service you came for</option>
                <optgroup label="Priced services">
                  {SERVICE_CATALOG.filter((s) => !s.quoteOnly && s.slug !== 'full-platform-bundle').map((s) => <option key={s.slug} value={s.slug}>{s.name} — {s.price}</option>)}
                </optgroup>
                <optgroup label="Quoted after intake">
                  {SUPPORT_SERVICES.map((s) => <option key={s.slug} value={s.slug}>{s.name}</option>)}
                </optgroup>
                <optgroup label="Optional">
                  <option value="full-platform-bundle">Whole-platform package — $4,999 (optional)</option>
                </optgroup>
              </select><p className="mt-1 text-[12px] text-site-greige">We quote only this service first, and only this one is included to start. Every other service is optional and chosen one by one afterwards.</p></div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div><label className={label}>Business name *</label><input className={input} autoComplete="organization" value={form.business_name} onChange={set('business_name')} /></div>
              <div><label className={label}>Your name *</label><input className={input} autoComplete="name" value={form.contact_name} onChange={set('contact_name')} /></div>
              <div><label className={label}>Work email *</label><input className={input} type="email" autoComplete="email" value={form.email} onChange={set('email')} /></div>
              <div><label className={label}>Phone</label><input className={input} type="tel" autoComplete="tel" value={form.phone} onChange={set('phone')} /></div>
            </div>
            <div><label className={label}>Current website (optional)</label><input className={input} inputMode="url" value={form.website} onChange={set('website')} /></div>
            {originSlug === 'ruo-safeguard-audit' && (
              <RuoAuditFields form={form} setField={setField} showErrors={false} />
            )}
            <div><label className={label}>Where is your business today? *</label><select className={input} value={form.stage} onChange={set('stage')}><option value="">Choose one</option>{STAGES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></div>
            <div><label className={label}>Business model *</label><select className={input} value={form.business_model} onChange={set('business_model')}><option value="">Choose one — none of these blocks you</option><option value="cash_pay">Cash-pay</option><option value="insurance">Insurance</option><option value="hybrid">Hybrid cash-pay + insurance</option><option value="not_sure">Not sure yet</option></select></div>
            <div className="grid gap-3 sm:grid-cols-3">
              <div><label className={label}>How did you hear about us? (source) *</label><select className={input} value={form.heard_from} onChange={set('heard_from')}><option value="">Choose source</option>{[['google','Google'],['meta','Meta / Facebook / Instagram'],['tiktok','TikTok'],['threads','Threads'],['x','X'],['email','Email'],['sms','Text / SMS'],['referral','Referral'],['event','Event'],['other','Other']].map(([v,l]) => <option key={v} value={v}>{l}</option>)}</select></div>
              <div><label className={label}>Why are you looking now? (why) *</label><select className={input} value={form.why_now} onChange={set('why_now')}><option value="">Choose why</option>{[['launch_new','Launch a new business'],['grow_existing','Grow an existing business'],['add_marketing','Add marketing / more patients'],['add_service','Add a service'],['replace_provider','Replace a provider or vendor'],['payments','Fix payments'],['compliance','Compliance help'],['other','Other']].map(([v,l]) => <option key={v} value={v}>{l}</option>)}</select></div>
              <div><label className={label}>Preferred contact channel *</label><select className={input} value={form.preferred_channel} onChange={set('preferred_channel')}><option value="">Choose channel</option><option value="email">Email</option><option value="phone_call">Phone call</option><option value="text">Text</option><option value="video_call">Video call</option></select></div>
            </div>
            <div><label className={label}>Anything we should know? (optional, no patient information)</label><textarea className={`${input} min-h-[90px]`} value={form.notes} onChange={set('notes')} /></div>
            <label className="flex min-h-[48px] gap-2.5 text-[13px] leading-relaxed text-site-greige"><input type="checkbox" className="mt-1 h-5 w-5 shrink-0" checked={form.consent_contact} onChange={set('consent_contact')} /><span>I agree that MedRevolve may contact me about my quote by my preferred channel, email and phone. *</span></label>
            <label className="flex min-h-[48px] gap-2.5 text-[13px] leading-relaxed text-site-greige"><input type="checkbox" className="mt-1 h-5 w-5 shrink-0" checked={form.consent_sms} onChange={set('consent_sms')} /><span>Text me updates. Message and data rates may apply. Reply STOP to opt out. Optional.</span></label>
            <button className={primaryBtn} type="submit">Complete intake — quote {origin?.name || 'my service'} first</button>
            <p className="text-[12px] text-site-greige">No payment is taken or required to complete intake and see your first quote.</p>
          </form>
        )}

        {step === 'origin' && (
          <div className="mt-7 border border-site-line bg-site-surface p-5 sm:p-7">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-site-rust">Your first quote — only the service you came for</p>
            <h2 className="mt-2 text-[24px] font-semibold text-site-moss">{origin.name}</h2>
            <p className="mt-2 text-[14px] leading-relaxed text-site-greige">{origin.summary}</p>
            <p className="mt-4 text-[22px] font-semibold text-site-moss">{origin.price}</p>
            <p className="text-[12px] text-site-greige">{origin.ballpark}</p>
            {isMarketingOrigin && <p className="mt-3 rounded-lg bg-site-cream p-3 text-[13px] leading-relaxed text-site-greige">That is the <strong className="text-site-moss">marketing service fee</strong>. Next you choose each channel individually. Ad spend is <strong className="text-site-moss">{money(AD_SPEND_PER_CHANNEL_USD)} per selected channel</strong>, kept separate from the service fee.</p>}
            <ul className="mt-4 space-y-2">{(origin.included || []).map((item) => <li key={item} className="flex gap-2 text-[13px] text-site-greige"><Check className="mt-0.5 h-4 w-4 shrink-0 text-site-rust" />{item}</li>)}</ul>
            <div className="mt-6"><DecisionButtons value={originDecision} onChange={setOriginDecision} addLabel="Include this" skipLabel="Skip this" /></div>
            <button type="button" disabled={!originDecision} className={`${primaryBtn} mt-4`} onClick={() => setStep(isMarketingOrigin && originDecision === 'selected' ? 'channels' : 'others')}>{isMarketingOrigin && originDecision === 'selected' ? 'Choose marketing channels' : 'Optional: review other services'}</button>
            <button type="button" className="mt-3 min-h-[48px] w-full text-[13px] font-semibold text-site-moss underline" onClick={() => setStep('intake')}>Back to intake</button>
          </div>
        )}

        {step === 'channels' && (
          <div className="mt-7">
            <h2 className="text-[24px] font-semibold text-site-moss">Marketing channels — add or skip each one</h2>
            <p className="mt-2 text-[14px] leading-relaxed text-site-greige">Every channel must be accounted for individually. Each selected channel adds a <strong>{money(AD_SPEND_PER_CHANNEL_USD)} ad-spend budget</strong>, separate from the marketing service fee. Skipped channels add $0 ad spend.</p>
            <p className="mt-3 font-mono text-[12px] font-semibold text-site-rust">{channelsDecided} of {MARKETING_CHANNELS.length} channels decided · Ad spend so far {money(selectedChannels.length * AD_SPEND_PER_CHANNEL_USD)}</p>
            <div className="mt-5 space-y-3">
              {MARKETING_CHANNELS.map((channel) => (
                <article key={channel.slug} className="border border-site-line bg-site-surface p-4 sm:p-5">
                  <div className="flex items-start justify-between gap-3"><div><h3 className="text-[17px] font-semibold text-site-moss">{channel.name}</h3><p className="mt-1 text-[13px] leading-relaxed text-site-greige">{channel.summary}</p></div><p className="shrink-0 text-right font-mono text-[12px] font-semibold text-site-rust">+{money(AD_SPEND_PER_CHANNEL_USD)}<span className="block font-sans font-normal text-site-greige">ad spend</span></p></div>
                  <div className="mt-4"><DecisionButtons value={channelDecisions[channel.slug] || ''} onChange={(v) => setChannelDecisions((d) => ({ ...d, [channel.slug]: v }))} addLabel={`Add ${channel.name}`} skipLabel={`Skip ${channel.name}`} /></div>
                </article>
              ))}
            </div>
            <button type="button" disabled={channelsDecided !== MARKETING_CHANNELS.length} className={`${primaryBtn} mt-5`} onClick={() => { if (ruoNeedsDetails) return setError(RUO_INCOMPLETE_ERROR); setError(''); setChannelsDone(true); setStep(isMarketingOrigin ? 'others' : 'summary'); }}>{channelsDecided === MARKETING_CHANNELS.length ? (isMarketingOrigin ? 'Continue to other services' : 'See package summary') : `Decide ${MARKETING_CHANNELS.length - channelsDecided} more channel${MARKETING_CHANNELS.length - channelsDecided === 1 ? '' : 's'}`}</button>
          </div>
        )}

        {step === 'others' && (
          <div className="mt-7">
            <h2 className="text-[24px] font-semibold text-site-moss">Optional other services — add or skip each one</h2>
            <p className="mt-2 text-[14px] leading-relaxed text-site-greige">Nothing is added for you. Every remaining service is accounted for individually before your package summary.</p>
            <p className="mt-3 font-mono text-[12px] font-semibold text-site-rust">{othersDecided} of {otherServices.length} services decided</p>
            <div className="mt-5 space-y-3">
              {otherServices.map((service) => (
                <article key={service.slug} className="border border-site-line bg-site-surface p-4 sm:p-5">
                  <div className="flex items-start justify-between gap-3"><div><h3 className="text-[17px] font-semibold text-site-moss">{service.name}{MARKETING_SLUGS.includes(service.slug) ? ' · main service' : ''}</h3><p className="mt-1 text-[13px] leading-relaxed text-site-greige">{service.summary}</p>{MARKETING_SLUGS.includes(service.slug) && <p className="mt-1 text-[12px] text-site-greige">If added, you then choose Meta, Google, TikTok, Threads, X, email, SMS, SEO and creative individually, at {money(AD_SPEND_PER_CHANNEL_USD)} ad spend per selected channel, separate from this service fee.</p>}</div><p className="shrink-0 text-right text-[13px] font-semibold text-site-moss">{service.price}</p></div>
                  <div className="mt-4"><DecisionButtons value={decisions[service.slug] || ''} onChange={(v) => setDecisions((d) => ({ ...d, [service.slug]: v }))} /></div>
                  {service.slug === 'ruo-safeguard-audit' && decisions[service.slug] === 'selected' && (
                    <div className="mt-3">
                      <RuoAuditFields form={form} setField={setField} showErrors={false} />
                    </div>
                  )}
                </article>
              ))}
            </div>
            <button type="button" disabled={othersDecided !== otherServices.length} className={`${primaryBtn} mt-5`} onClick={() => { if (ruoNeedsDetails) return setError(RUO_INCOMPLETE_ERROR); setError(''); setStep(marketingSelected && !channelsDone ? 'channels' : 'summary'); }}>{othersDecided === otherServices.length ? (marketingSelected && !channelsDone ? 'Choose marketing channels' : 'See package summary') : `Decide ${otherServices.length - othersDecided} more service${otherServices.length - othersDecided === 1 ? '' : 's'}`}</button>
          </div>
        )}

        {step === 'summary' && (
          <div className="mt-7 border border-site-line bg-site-surface p-5 sm:p-7">
            <h2 className="text-[24px] font-semibold text-site-moss">Your package summary</h2>
            <p className="mt-2 text-[13px] text-site-greige">{saveState === 'saved' ? 'Lead saved with your intake, source, why, channel and every selection below. Payment is still optional.' : saveState === 'saving' ? 'Saving your lead…' : 'Your lead could not be saved yet — retry before payment.'}</p>
            {ruoNeedsDetails && (
              <div className="mt-4">
                <RuoAuditFields form={form} setField={setField} showErrors />
              </div>
            )}
            <h3 className="mt-6 text-[13px] font-semibold uppercase tracking-wide text-site-moss">Selected services</h3>
            {selectedSlugs.length ? <ul className="mt-2 divide-y divide-site-line">{selectedSlugs.map((slug) => <li key={slug} className="flex justify-between gap-3 py-2.5 text-[14px]"><span>{nameFor(slug)}{slug === originSlug ? ' (came for this)' : ''}</span><span className="shrink-0 font-semibold">{SERVICE_CATALOG.find((s) => s.slug === slug)?.price || 'Quoted per client'}</span></li>)}</ul> : <p className="mt-2 text-[14px] text-site-greige">No services selected.</p>}
            <h3 className="mt-6 text-[13px] font-semibold uppercase tracking-wide text-site-moss">Skipped services</h3>
            <p className="mt-2 text-[13px] leading-relaxed text-site-greige">{skippedSlugs.map(nameFor).join(' · ') || 'None'}</p>
            <h3 className="mt-6 text-[13px] font-semibold uppercase tracking-wide text-site-moss">Marketing channels</h3>
            {marketingSelected ? <><p className="mt-2 text-[13px] text-site-greige">Selected: {selectedChannels.map((c) => `${c.name} (${money(AD_SPEND_PER_CHANNEL_USD)} ad spend)`).join(' · ') || 'none'}</p><p className="mt-1 text-[13px] text-site-greige">Skipped: {skippedChannels.map((c) => c.name).join(' · ') || 'none'}</p></> : <p className="mt-2 text-[13px] text-site-greige">Marketing skipped, so Meta, Google, TikTok, Threads, X, email, SMS, SEO and creative are all skipped with $0 ad spend.</p>}
            {ruoSelected && (
              <div className="mt-4 rounded-lg border border-site-line bg-site-cream p-3 text-[13px] leading-relaxed text-site-greige">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-site-rust">RUO Safeguard Audit intake</p>
                <p className="mt-1">Website to audit: <span className="font-semibold text-site-moss">{websiteCheck.ok ? websiteCheck.value : 'missing'}</span></p>
                <p>Marketing in use: <span className="font-semibold text-site-moss">{form.ruo_marketing_current.trim() || 'missing'}</span></p>
                <p>Payment processors: <span className="font-semibold text-site-moss">{form.ruo_payment_processors.trim() || 'missing'}</span></p>
                <p>Pricing list: <span className="font-semibold text-site-moss">{form.ruo_pricing_file_name || (pricingCheck.ok ? pricingCheck.value : 'missing')}</span></p>
                {form.ruo_other_details.trim() && (
                  <p>Other details: <span className="font-semibold text-site-moss">{form.ruo_other_details.trim()}</span></p>
                )}
                <p className="mt-1 text-[12px]">{RUO_WEBSITE_PROMISE}</p>
              </div>
            )}
            <div className="mt-6 divide-y divide-site-line border-y border-site-line">
              {summaryRows.map(([labelText, value], i) => <div key={labelText} className={`flex justify-between gap-4 py-3 text-[14px] ${i >= 3 ? 'font-semibold text-site-moss' : 'text-site-greige'}`}><span>{labelText}</span><span className="shrink-0 text-right">{value}</span></div>)}
            </div>
            <p className="mt-3 text-[12px] leading-relaxed text-site-greige">Ad spend is a separate budget for the ad platforms and is not part of MedRevolve service fees. Monthly service fees and any quoted-per-client items are confirmed in your written proposal. {PRICE_NOTE}</p>
            {saveState === 'error' && <button type="button" className={`${secondaryBtn} mt-4`} onClick={() => { setError(''); saveLead().catch((e) => setError(e.message)); }}>Retry saving lead</button>}
            <button type="button" disabled={saveState !== 'saved'} className={`${primaryBtn} mt-5`} onClick={() => setStep('next')}>{saveState === 'saved' ? 'Choose how to proceed (payment optional)' : 'Saving lead…'}</button>
            <button type="button" className="mt-3 min-h-[48px] w-full text-[13px] font-semibold text-site-moss underline" onClick={() => setStep('others')}>Change service selections</button>
          </div>
        )}

        {step === 'next' && (
          <div className="mt-7 space-y-4">
            <h2 className="text-[24px] font-semibold text-site-moss">Optional next step</h2>
            <p className="text-[14px] leading-relaxed text-site-greige">Your intake and package summary are saved. Confirm only the individual services you selected, take the optional {LAUNCH_OFFER.price} package instead, or pay nothing now.</p>
            <div className="border border-site-line bg-site-surface p-5">
              <h3 className="text-[18px] font-semibold text-site-moss">My selected individual services</h3>
              <p className="mt-1 text-[13px] text-site-greige">Setup {money(setupTotal)}{monthlyTotal ? ` + ${money(monthlyTotal)}/month service fees` : ''}. Ad spend {money(adSpendTotal)} is separate and is not charged here. Payment is optional: confirm for a written quote, pay the selected setup fees securely after intake, or pay nothing now.</p>
              <div className="mt-4 space-y-3">
                {selectedSlugs.map((slug) => (
                  <div key={slug} className="border-t border-site-line pt-3">
                    <p className="text-[14px] font-semibold text-site-moss">{nameFor(slug)} — {SERVICE_CATALOG.find((s) => s.slug === slug)?.price || 'Quoted after intake'}</p>
                    <p className="mt-1 text-[13px] text-site-greige">Included in your saved quote at the catalog price above.</p>
                  </div>
                ))}
                {marketingSelected && <p className="text-[13px] text-site-greige">Selected channels: {selectedChannels.map((c) => c.name).join(', ') || 'none'}. Their {money(adSpendTotal)} ad-spend budget is separate from the service fees above.</p>}
                {setupTotal > 0 && <button type="button" disabled={busy || !selectedSlugs.length} className={`${primaryBtn} mt-3`} onClick={payIndividual}>{busy && <Loader2 className="h-4 w-4 animate-spin" />} Pay {money(setupTotal)} securely</button>}
                <p className="text-[12px] text-site-greige">No account needed. Payment uses the email on your saved intake and opens Stripe's secure checkout.</p>
                <p className="text-[11px] leading-relaxed text-site-greige">{STRIPE_DISCLOSURE} By paying you agree to our <Link to="/Terms" className="underline">Terms</Link>, <Link to="/RefundPolicy" className="underline">Refund Policy</Link> and <Link to="/Privacy" className="underline">Privacy Policy</Link>.</p>
              </div>
            </div>
            <div className="border border-site-line bg-site-surface p-5">
              <h3 className="text-[18px] font-semibold text-site-moss">Optional whole-platform package — {LAUNCH_OFFER.price} one-time</h3>
              <p className="mt-1 text-[13px] text-site-greige">Optional and never required. Ongoing terms are set out in your proposal and are not charged at this checkout. Ad spend remains separate.</p>
              <button type="button" disabled={busy} className={`${primaryBtn} mt-4`} onClick={payBundle}>{busy && <Loader2 className="h-4 w-4 animate-spin" />} Pay {LAUNCH_OFFER.price} securely</button>
              <p className="mt-2 text-[12px] text-site-greige">No account needed. Payment uses the email on your saved intake and opens Stripe's secure checkout.</p>
              <p className="mt-3 text-[11px] leading-relaxed text-site-greige">{STRIPE_DISCLOSURE} By paying you agree to our <Link to="/Terms" className="underline">Terms</Link>, <Link to="/RefundPolicy" className="underline">Refund Policy</Link> and <Link to="/Privacy" className="underline">Privacy Policy</Link>.</p>
            </div>
            <button type="button" disabled={busy} className={secondaryBtn} onClick={() => choosePackage('quote_only')}>Pay nothing now — send my quote</button>
            <p className="text-[12px] text-site-greige">Questions? Call {B2B_CONTACT.phoneDisplay} or email {B2B_CONTACT.email}.</p>
          </div>
        )}

        {step === 'done' && (
          <div className="mt-7 border border-site-line bg-site-surface p-6">
            <h2 className="text-[24px] font-semibold text-site-moss">Request received. Nothing was charged.</h2>
            <p className="mt-2 text-[14px] leading-relaxed text-site-greige">Your intake, source, why, preferred channel, selected and skipped services, marketing channels and package summary are saved. We will contact you by your preferred channel.</p>
            <Link to="/services" className="mt-5 inline-flex min-h-[48px] items-center text-[14px] font-semibold text-site-moss underline">Back to services</Link>
          </div>
        )}
      </div>
    </section>
  );
}