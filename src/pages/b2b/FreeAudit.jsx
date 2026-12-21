import React, { useEffect, useMemo, useState } from 'react';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { base44 } from '@/api/base44Client';
import { applyStoreSeo } from '@/lib/storefront/seo';
import SocialRow from '@/components/site/SocialRow';
import { B2B_CONTACT } from '@/lib/partner/offerings';

const SERVICES = [
  ['payments', 'Payments', 599, 'Payment processing setup and processor readiness.'],
  ['website', 'Website', 1499, 'Clinic website build or rebuild.'],
  ['portal', 'Portal / CRM', 999, 'Patient portal and CRM workflow.'],
  ['contact', 'Contact center', 699, 'Phone, text and follow-up operations.'],
  ['marketing', 'Marketing', 799, 'Marketing engine, plus $100 per selected channel.'],
  ['compliance', 'Compliance', 999, 'Policies, disclosures and compliance buildout.'],
  ['provider', 'Provider setup', 1299, 'Provider network setup and coverage planning.'],
  ['pharmacy', 'Pharmacy', 799, 'Pharmacy integration and fulfillment routing.'],
  ['labs', 'Labs', 699, 'Lab ordering and results routing.'],
  ['training', 'Training', 499, 'Team training and launch readiness.'],
  ['llc', 'LLC formation', 699, 'LLC formation support, plus state filing fees.'],
];
const CHANNELS = [['meta', 'Meta'], ['google', 'Google'], ['tiktok', 'TikTok'], ['threads', 'Threads'], ['x', 'X'], ['email', 'Email'], ['sms', 'SMS'], ['seo', 'SEO'], ['creative', 'Creative']];
const LICENSE_TYPES = [['physician', 'Physician'], ['nurse_practitioner', 'Nurse practitioner'], ['physician_assistant', 'Physician assistant'], ['pharmacy', 'Pharmacy'], ['lab', 'Lab'], ['telehealth', 'Telehealth'], ['business', 'Business'], ['other', 'Other'], ['none_yet', 'None yet'], ['not_sure', 'Not sure']];
const inputCls = 'mt-1.5 w-full rounded-lg border border-site-line bg-white px-3.5 py-3 text-[14px] text-site-moss outline-none focus:border-site-rust';
const labelCls = 'block text-[13px] font-semibold text-site-moss';
const money = (n) => '$' + Number(n || 0).toLocaleString('en-US');

function Field({ label, required, children, hint }) {
  return (<label className={labelCls}>{label}{required ? ' *' : ''}{children}{hint ? <span className="mt-1 block text-[11px] font-normal leading-relaxed text-site-greige">{hint}</span> : null}</label>);
}
function TextInput(props) { return <input {...props} className={inputCls} />; }
function Select({ value, onChange, options, required }) {
  return (<select required={required} value={value} onChange={onChange} className={inputCls}><option value="">Select…</option>{options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>);
}
function Section({ title, children, note }) {
  return (<section className="border border-site-line bg-site-surface p-5 sm:p-7"><h2 className="font-display text-[24px] leading-tight text-site-moss">{title}</h2>{note ? <p className="mt-2 text-[13px] leading-relaxed text-site-greige">{note}</p> : null}<div className="mt-5 grid gap-4 sm:grid-cols-2">{children}</div></section>);
}
function Decision({ value, onChange, name }) {
  return (<div className="mt-3 flex gap-2" role="group" aria-label={'Include or skip ' + name}>{[['include', 'Include'], ['skip', 'Skip']].map(([v, l]) => (<button key={v} type="button" aria-pressed={value === v} onClick={() => onChange(v)} className={'min-h-[44px] flex-1 rounded-lg border px-4 py-2.5 text-[13px] font-semibold transition-colors ' + (value === v ? 'border-site-rust bg-site-rust text-site-cream' : 'border-site-line bg-white text-site-moss hover:border-site-rust')}>{l}</button>))}</div>);
}

function CardStep({ leadId, clientSecret, mode, onDone, onBack }) {
  const stripe = useStripe();
  const elements = useElements();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function submit(e) {
    e.preventDefault();
    if (!stripe || !elements) return;
    setBusy(true); setError('');
    try {
      const card = elements.getElement(CardElement);
      const result = await stripe.confirmCardPayment(clientSecret, { payment_method: { card } });
      if (result.error) throw new Error(result.error.message || 'The card could not be validated. No charge was made.');
      const intent = result.paymentIntent;
      if (!intent || intent.status !== 'requires_capture') throw new Error('The card could not be validated. No charge was made.');
      const res = await base44.functions.invoke('freeAuditIntake', { action: 'complete', lead_id: leadId, payment_intent_id: intent.id });
      if (!res?.data?.ok) throw new Error(res?.data?.error || 'Validation finished but confirmation failed. The $1 hold will never be captured; call 833-MED-REV5.');
      onDone();
    } catch (err) {
      setError(err?.response?.data?.error || err?.message || 'The card could not be validated. No charge was made.');
      setBusy(false);
    }
  }
  return (
    <form onSubmit={submit} className="border border-site-line bg-site-surface p-5 sm:p-7">
      <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-site-rust">Final step · card validation{mode === 'test' ? ' · test mode' : ''}</p>
      <h2 className="mt-3 font-display text-[28px] leading-tight text-site-moss">$1 authorization hold — not a charge</h2>
      <p className="mt-3 text-[14px] leading-relaxed text-site-greige">Stripe places a temporary <strong>$1 authorization hold</strong> to validate your card. It is a manual-capture hold: we never capture it, and it is <strong>cancelled immediately</strong> after validation, so the $1 is released by your bank. Your audit is $0. No service is paid for and nothing is owed without a signed contract.</p>
      {mode === 'test' ? <p className="mt-3 border-l-2 border-site-rust pl-3 text-[13px] text-site-greige">Test mode is on: use a Stripe test card. No real card is charged or held.</p> : null}
      <div className="mt-5 rounded-lg border border-site-line bg-white px-4 py-4"><CardElement options={{ hidePostalCode: false, style: { base: { fontSize: '16px', color: '#22302a' } } }} /></div>
      {error ? <p role="alert" className="mt-4 border-l-2 border-red-600 pl-3 text-[13px] leading-relaxed text-red-700">{error}</p> : null}
      <button type="submit" disabled={!stripe || busy} className="mt-5 w-full rounded-lg bg-site-rust px-6 py-4 text-[15px] font-semibold text-site-cream transition-opacity hover:opacity-90 disabled:opacity-50">{busy ? 'Validating and cancelling the hold…' : 'Validate card with $1 hold — $0 audit'}</button>
      <button type="button" onClick={onBack} disabled={busy} className="mt-3 text-[13px] font-semibold text-site-moss underline underline-offset-4">Back to intake</button>
      <p className="mt-4 text-[11px] leading-relaxed text-site-greige">Card details go directly to Stripe and are never stored by MedRevolve Corporation. A pending $1 authorization may appear briefly on your statement before the cancellation releases it.</p>
    </form>
  );
}

export default function FreeAudit() {
  const [form, setForm] = useState({ business_name: '', contact_name: '', email: '', phone: '', website: '', business_type: '', state: '', entity_status: '', llc_formation_interest: '', formation_state: '', ein_status: '', ownership_structure: '', payment_processor: '', monthly_volume_range: '', processing_fees: '', customer_count_range: '', average_ticket_range: '', current_tools: '', goals: '', timeline: '', company_website_confirm: '' });
  const [licenseTypes, setLicenseTypes] = useState([]);
  const [decisions, setDecisions] = useState({});
  const [channels, setChannels] = useState([]);
  const [optional, setOptional] = useState('');
  const [consentContact, setConsentContact] = useState(false);
  const [consentHold, setConsentHold] = useState(false);
  const [upload, setUpload] = useState({ file_uri: '', file_name: '' });
  const [uploading, setUploading] = useState(false);
  const [phase, setPhase] = useState('form');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [config, setConfig] = useState(null);
  const [card, setCard] = useState(null);

  useEffect(() => {
    applyStoreSeo({ title: 'Free clinic audit — $999 value, $0 until January 1, 2027 | MedRevolve Corporation', description: 'Free clinic audit intake for operators: entity and LLC formation status, payments and customers, and services to include or skip. $999 value, $0 until January 1, 2027. Call 833-MED-REV5.', path: '/free-audit' });
    base44.functions.invoke('freeAuditIntake', { action: 'config' }).then((res) => setConfig(res?.data || null)).catch(() => setConfig(null));
  }, []);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const toggle = (list, setList, v) => setList(list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);
  const included = SERVICES.filter(([slug]) => decisions[slug] === 'include');
  const total = useMemo(() => included.reduce((s, [, , price]) => s + price, 0) + (decisions.marketing === 'include' ? channels.length * 100 : 0) + (optional === 'include' ? 4999 : 0), [decisions, channels, optional]);
  const decidedCount = SERVICES.filter(([slug]) => decisions[slug]).length;

  async function onUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) { setError('Upload must be 10 MB or smaller. Redact account, EIN, license and card numbers first.'); return; }
    setUploading(true); setError('');
    try {
      const res = await base44.integrations.Core.UploadPrivateFile({ file });
      if (!res?.file_uri) throw new Error('no file uri');
      setUpload({ file_uri: res.file_uri, file_name: file.name });
    } catch { setError('The redacted upload failed. You can continue without it or try again.'); }
    setUploading(false);
  }

  async function submit(e) {
    e.preventDefault();
    setError('');
    if (decidedCount !== SERVICES.length) return setError('Please choose Include or Skip for every service (' + decidedCount + ' of ' + SERVICES.length + ' decided).');
    if (!optional) return setError('Please choose Include or Skip for the optional $4,999 whole-platform package.');
    if (decisions.marketing === 'include' && channels.length === 0) return setError('Choose at least one marketing channel ($100 per channel), or skip Marketing.');
    if (!consentContact) return setError('Please agree to be contacted about your audit.');
    if (!consentHold) return setError('Please agree to the $1 authorization hold (not a charge) so we can validate your card.');
    setBusy(true);
    try {
      const intake = { ...form, license_types: licenseTypes, services_included: SERVICES.filter(([s]) => decisions[s] === 'include').map(([s]) => s), services_skipped: SERVICES.filter(([s]) => decisions[s] === 'skip').map(([s]) => s), marketing_channels: decisions.marketing === 'include' ? channels : [], optional_package_decision: optional, redacted_upload_file_uri: upload.file_uri, redacted_upload_file_name: upload.file_name, consent_contact: consentContact, consent_authorization_hold: consentHold };
      const res = await base44.functions.invoke('freeAuditIntake', { action: 'start', lead_id: card?.leadId || undefined, intake });
      const data = res?.data;
      if (!data?.client_secret || !data?.publishable_key) throw new Error(data?.error || 'Card validation could not start. No charge was made.');
      setCard({ leadId: data.lead_id, clientSecret: data.client_secret, mode: data.mode, stripePromise: loadStripe(data.publishable_key) });
      setPhase('card');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setError(err?.response?.data?.error || err?.message || 'Intake could not be saved. No charge was made.');
    }
    setBusy(false);
  }

  return (
    <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8 md:py-16">
      <div className="grid gap-10 lg:grid-cols-[1fr_1.5fr]">
        <div>
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-site-rust">MedRevolve Corporation · Clinic operators</p>
          <h1 className="mt-3 font-display text-[38px] leading-[1.05] tracking-tight text-site-moss sm:text-[52px]">Free clinic audit</h1>
          <p className="mt-4 text-[18px] leading-relaxed text-site-greige"><s>$999</s> <strong className="text-site-rust">$0 until New Year</strong> — January 1, 2027.</p>
          <p className="mt-4 text-[14px] leading-relaxed text-site-greige">Tell us where your clinic stands: entity and LLC formation, ownership and license types, payments and customers, and the services you would include or skip. We review it and come back with an audit report and next steps.</p>
          <ul className="mt-6 space-y-3 border-y border-site-line py-5 text-[14px] leading-relaxed text-site-greige">
            <li><strong className="text-site-moss">Status only, never numbers.</strong> Do not enter an EIN, license, account or card number in this form.</li>
            <li><strong className="text-site-moss">$1 hold, not a charge.</strong> A manual-capture authorization validates your card, then auto-cancels immediately.</li>
            <li><strong className="text-site-moss">Nothing paid without a contract.</strong> Included-service prices are estimates for your audit, not a checkout.</li>
          </ul>
          <p className="mt-5 text-[14px] text-site-greige">Prefer to talk? Call <a className="font-semibold text-site-moss underline underline-offset-4" href={'tel:' + B2B_CONTACT.phoneTel}>{B2B_CONTACT.phoneDisplay}</a></p>
          <div className="mt-4"><SocialRow /></div>
          {config?.mode === 'test' ? <p className="mt-5 border-l-2 border-site-rust pl-3 text-[13px] text-site-greige">Stripe test mode is currently on for this page. No real card is charged or held.</p> : null}
          {config && config.offer_active === false ? <p className="mt-5 border-l-2 border-red-600 pl-3 text-[13px] text-red-700">The free audit offer ended January 1, 2027. Call {B2B_CONTACT.phoneDisplay} for current audit pricing.</p> : null}
          <p className="mt-6 text-[11px] leading-relaxed text-site-greige">MedRevolve Corporation is a management services organization (MSO) providing non-clinical infrastructure and administrative services. It does not provide medical care. Clinical services are delivered by independently licensed providers, and pharmacy fulfillment by state-licensed partners, subject to signed agreements, licensing and confirmed state coverage. This audit does not guarantee approval by any processor, pharmacy, payer or regulator.</p>
        </div>

        <div>
          {phase === 'done' ? (
            <section className="border border-site-line bg-site-surface p-6 sm:p-8">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-site-rust">Intake received</p>
              <h2 className="mt-3 font-display text-[30px] leading-tight text-site-moss">Your free audit is in the queue.</h2>
              <p className="mt-3 text-[14px] leading-relaxed text-site-greige">Your card was validated, the $1 authorization hold was cancelled, and no charge was made. A confirmation email is on its way. We will review your intake and contact you about your audit report. No service is paid for and nothing is owed without a signed contract.</p>
              <p className="mt-4 text-[14px] text-site-greige">Questions? Call <a className="font-semibold text-site-moss underline underline-offset-4" href={'tel:' + B2B_CONTACT.phoneTel}>{B2B_CONTACT.phoneDisplay}</a></p>
            </section>
          ) : phase === 'card' && card ? (
            <Elements stripe={card.stripePromise}><CardStep leadId={card.leadId} clientSecret={card.clientSecret} mode={card.mode} onDone={() => setPhase('done')} onBack={() => setPhase('form')} /></Elements>
          ) : (
            <form onSubmit={submit} className="space-y-6">
              <Section title="Your business" note="Who we are auditing and how to reach you.">
                <Field label="Business / clinic name" required><TextInput required value={form.business_name} onChange={set('business_name')} autoComplete="organization" /></Field>
                <Field label="Your name" required><TextInput required value={form.contact_name} onChange={set('contact_name')} autoComplete="name" /></Field>
                <Field label="Work email" required><TextInput required type="email" value={form.email} onChange={set('email')} autoComplete="email" /></Field>
                <Field label="Phone" required><TextInput required type="tel" value={form.phone} onChange={set('phone')} autoComplete="tel" /></Field>
                <Field label="Website"><TextInput value={form.website} onChange={set('website')} placeholder="https://yourclinic.com" /></Field>
                <Field label="Business type" required><TextInput required value={form.business_type} onChange={set('business_type')} placeholder="Med spa, telehealth clinic, pharmacy…" /></Field>
                <Field label="Primary state" required><TextInput required value={form.state} onChange={set('state')} placeholder="FL" /></Field>
                <Field label="Timeline"><TextInput value={form.timeline} onChange={set('timeline')} placeholder="Launch in 60 days, already live…" /></Field>
              </Section>

              <Section title="Entity, LLC formation and licenses" note="Status and type only. Never enter an EIN or license number.">
                <Field label="Entity status" required><Select required value={form.entity_status} onChange={set('entity_status')} options={[['llc_formed', 'LLC formed'], ['other_entity_formed', 'Other entity formed'], ['formation_in_progress', 'Formation in progress'], ['not_formed_need_llc', 'Not formed — need an LLC'], ['not_sure', 'Not sure']]} /></Field>
                <Field label="EIN status (status only)" required><Select required value={form.ein_status} onChange={set('ein_status')} options={[['have_ein', 'Have an EIN'], ['applied_pending', 'Applied / pending'], ['need_ein', 'Need an EIN'], ['not_sure', 'Not sure']]} /></Field>
                <Field label="Want LLC formation help?"><Select value={form.llc_formation_interest} onChange={set('llc_formation_interest')} options={[['yes', 'Yes'], ['no', 'No'], ['not_sure', 'Not sure']]} /></Field>
                <Field label="Formation state"><TextInput value={form.formation_state} onChange={set('formation_state')} placeholder="State where the LLC is / will be formed" /></Field>
                <Field label="Ownership structure (type only)" required><Select required value={form.ownership_structure} onChange={set('ownership_structure')} options={[['sole_owner', 'Sole owner'], ['partners', 'Partners'], ['physician_owned', 'Physician-owned'], ['mso_structure', 'MSO structure'], ['investor_backed', 'Investor-backed'], ['other', 'Other'], ['not_sure', 'Not sure']]} /></Field>
                <div className="sm:col-span-2"><span className={labelCls}>License types held or planned (type only)</span><div className="mt-2 flex flex-wrap gap-2">{LICENSE_TYPES.map(([v, l]) => (<button key={v} type="button" aria-pressed={licenseTypes.includes(v)} onClick={() => toggle(licenseTypes, setLicenseTypes, v)} className={'rounded-full border px-3.5 py-2 text-[12px] font-semibold ' + (licenseTypes.includes(v) ? 'border-site-rust bg-site-rust text-site-cream' : 'border-site-line bg-white text-site-moss')}>{l}</button>))}</div></div>
              </Section>

              <Section title="Payments and customers" note="Ranges and summaries only — no account numbers, and redact anything you upload.">
                <Field label="Current payment processor" required><TextInput required value={form.payment_processor} onChange={set('payment_processor')} placeholder="Stripe, Square, none yet…" /></Field>
                <Field label="Monthly processing volume" required><Select required value={form.monthly_volume_range} onChange={set('monthly_volume_range')} options={[['pre_revenue', 'Pre-revenue'], ['under_10k', 'Under $10k'], ['10k_50k', '$10k–$50k'], ['50k_250k', '$50k–$250k'], ['250k_1m', '$250k–$1M'], ['over_1m', 'Over $1M'], ['not_sure', 'Not sure']]} /></Field>
                <Field label="Processing fees (summary)"><TextInput value={form.processing_fees} onChange={set('processing_fees')} placeholder="e.g. about 2.9% + 30¢, plus monthly fee" /></Field>
                <Field label="Customers / patients to date" required><Select required value={form.customer_count_range} onChange={set('customer_count_range')} options={[['none_yet', 'None yet'], ['under_100', 'Under 100'], ['100_1000', '100–1,000'], ['1000_10000', '1,000–10,000'], ['over_10000', 'Over 10,000'], ['not_sure', 'Not sure']]} /></Field>
                <Field label="Average ticket" required><Select required value={form.average_ticket_range} onChange={set('average_ticket_range')} options={[['under_50', 'Under $50'], ['50_150', '$50–$150'], ['150_500', '$150–$500'], ['500_1500', '$500–$1,500'], ['over_1500', 'Over $1,500'], ['not_sure', 'Not sure']]} /></Field>
                <Field label="Current tools"><TextInput value={form.current_tools} onChange={set('current_tools')} placeholder="Website, CRM, EHR, scheduling, marketing tools" /></Field>
                <div className="sm:col-span-2"><span className={labelCls}>Optional redacted upload</span><p className="mt-1 text-[12px] leading-relaxed text-site-greige">A redacted processor statement or checkout screenshot helps the audit. Black out account, EIN, license and card numbers first. Stored privately; never emailed.</p><input type="file" accept=".pdf,.png,.jpg,.jpeg" onChange={onUpload} className="mt-2 block w-full text-[13px] text-site-greige" />{uploading ? <p className="mt-2 text-[12px] text-site-greige">Uploading privately…</p> : null}{upload.file_name ? <p className="mt-2 text-[12px] font-semibold text-site-moss">Uploaded: {upload.file_name} <button type="button" className="ml-2 underline" onClick={() => setUpload({ file_uri: '', file_name: '' })}>Remove</button></p> : null}</div>
              </Section>

              <section className="border border-site-line bg-site-surface p-5 sm:p-7">
                <h2 className="font-display text-[24px] leading-tight text-site-moss">Services — Include or Skip each one</h2>
                <p className="mt-2 text-[13px] leading-relaxed text-site-greige">Nothing is pre-selected and nothing is charged here. Your choices scope the audit and a written proposal; no service is paid for without a signed contract. {decidedCount} of {SERVICES.length} decided.</p>
                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  {SERVICES.map(([slug, name, price, blurb]) => (
                    <div key={slug} className="border border-site-line bg-white p-4">
                      <div className="flex items-baseline justify-between gap-3"><h3 className="text-[15px] font-semibold text-site-moss">{name}</h3><span className="shrink-0 font-mono text-[13px] font-semibold text-site-rust">{money(price)}{slug === 'marketing' ? ' + $100/channel' : ''}</span></div>
                      <p className="mt-1 text-[12px] leading-relaxed text-site-greige">{blurb}</p>
                      <Decision name={name} value={decisions[slug] || ''} onChange={(v) => setDecisions((d) => ({ ...d, [slug]: v }))} />
                      {slug === 'marketing' && decisions.marketing === 'include' ? (<div className="mt-3"><p className="text-[12px] font-semibold text-site-moss">Channels (+$100 each)</p><div className="mt-2 flex flex-wrap gap-2">{CHANNELS.map(([v, l]) => (<button key={v} type="button" aria-pressed={channels.includes(v)} onClick={() => toggle(channels, setChannels, v)} className={'rounded-full border px-3 py-1.5 text-[12px] font-semibold ' + (channels.includes(v) ? 'border-site-rust bg-site-rust text-site-cream' : 'border-site-line bg-white text-site-moss')}>{l}</button>))}</div></div>) : null}
                    </div>
                  ))}
                  <div className="border border-site-rust bg-white p-4">
                    <div className="flex items-baseline justify-between gap-3"><h3 className="text-[15px] font-semibold text-site-moss">Whole-platform package (optional)</h3><span className="shrink-0 font-mono text-[13px] font-semibold text-site-rust">$4,999</span></div>
                    <p className="mt-1 text-[12px] leading-relaxed text-site-greige">Every platform service in one optional engagement. Never required, never pre-selected.</p>
                    <Decision name="Whole-platform package" value={optional} onChange={setOptional} />
                  </div>
                </div>
                <p className="mt-5 border-t border-site-line pt-4 text-[14px] text-site-greige">Included-services estimate: <strong className="text-site-moss">{money(total)}</strong> · Audit: <s>$999</s> <strong className="text-site-rust">$0</strong> until January 1, 2027. Estimate only — nothing is owed without a signed contract.</p>
              </section>

              <Section title="Goals" note="What a good audit outcome looks like for you. No patient information, please.">
                <div className="sm:col-span-2"><Field label="Your goals" required><textarea required rows={4} value={form.goals} onChange={set('goals')} className={inputCls} placeholder="Launch, fix processing, add providers, grow customers…" /></Field></div>
              </Section>

              <div className="space-y-3 border border-site-line bg-site-surface p-5 sm:p-7">
                <label className="flex gap-3 text-[13px] leading-relaxed text-site-greige"><input type="checkbox" checked={consentContact} onChange={(e) => setConsentContact(e.target.checked)} className="mt-0.5 h-4 w-4 shrink-0" /> Contact me about my free audit by email and phone.</label>
                <label className="flex gap-3 text-[13px] leading-relaxed text-site-greige"><input type="checkbox" checked={consentHold} onChange={(e) => setConsentHold(e.target.checked)} className="mt-0.5 h-4 w-4 shrink-0" /> I agree to a <strong>$1 authorization hold (not a charge)</strong> to validate my card. It is manual-capture, never captured, and auto-cancels immediately after validation. My audit is $0 and no service is paid for without a signed contract.</label>
                <input type="text" value={form.company_website_confirm} onChange={set('company_website_confirm')} className="hidden" tabIndex={-1} autoComplete="off" aria-hidden="true" />
                {error ? <p role="alert" className="border-l-2 border-red-600 pl-3 text-[13px] leading-relaxed text-red-700">{error}</p> : null}
                <button type="submit" disabled={busy || uploading} className="w-full rounded-lg bg-site-rust px-6 py-4 text-[15px] font-semibold text-site-cream transition-opacity hover:opacity-90 disabled:opacity-50">{busy ? 'Saving intake…' : 'Continue to $1 card validation — audit $0'}</button>
                <p className="text-[11px] leading-relaxed text-site-greige">Prices in USD, excluding taxes and third-party/state fees where noted. MedRevolve Corporation is an MSO; clinical services are delivered by independently licensed providers and pharmacy fulfillment by state-licensed partners.</p>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
