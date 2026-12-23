import React, { useEffect, useState } from 'react';
import { Link, Navigate, useLocation, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { US_STATES } from '@/lib/storefront/catalog';
import { applyStoreSeo } from '@/lib/storefront/seo';
import { findCare, captureAttribution } from '@/lib/consumer/care'; import ConsumerCapture from '@/components/consumer/ConsumerCapture';

const INTEREST = {
  'weight-loss': 'GLP-1 / Weight Loss',
  longevity: 'Longevity',
  'mens-health': "Men's Health / TRT",
  'womens-health': "Women's Health / BHRT",
  hair: 'Hair Health',
  skin: 'Skin Health',
};

const FLAGS = [
  'Thyroid cancer or MEN 2, in me or my family',
  'Pancreatitis, gallbladder, kidney or liver disease',
  'Heart disease, or I take nitrates',
  'Pregnant, trying to be, or breastfeeding',
];

const field = 'mt-1.5 w-full rounded-xl border border-site-line bg-site-surface px-4 py-3 text-[15px] outline-none focus:border-site-moss';
const choice = (on) => `w-full rounded-xl border px-5 py-4 text-left text-[15px] font-medium transition-colors ${on ? 'border-site-moss bg-site-moss text-site-cream' : 'border-site-line bg-site-surface text-site-moss hover:border-site-moss'}`;
const primary = 'mt-8 min-h-[56px] w-full rounded-full bg-site-rust px-6 py-4 text-[15px] font-semibold text-site-cream disabled:opacity-40';

export default function Assessment() {
  const { slug } = useParams();
  const { search } = useLocation();
  const care = findCare(slug);
  const params = new URLSearchParams(search);
  const product = params.get('product') || '';
  const preset = care?.goals.includes(params.get('goal')) ? params.get('goal') : '';
  const steps = slug === 'weight-loss' ? ['goal', 'basics', 'body', 'safety', 'contact'] : ['goal', 'basics', 'safety', 'contact'];
  const [step, setStep] = useState(preset ? 1 : 0);
  const [body, setBody] = useState({ feet: '', inches: '', pounds: '' });
  const [form, setForm] = useState({ goal: preset, adult: '', state: '', flags: [], noFlags: false, full_name: '', email: '', phone: '', consent: false });
  const [status, setStatus] = useState('idle'); const [exitCapture, setExitCapture] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    captureAttribution(search);
    if (care) applyStoreSeo({ title: `${care.label} eligibility check | MedRevolve`, description: care.sub, path: `/assessment/${care.slug}` });
  }, [care, search]);

  useEffect(() => { try { if (step > 0) sessionStorage.setItem('mr_intake_started', '1'); if (step === 0 && sessionStorage.getItem('mr_intake_started') === '1' && !sessionStorage.getItem('mr_exit_capture_shown')) { sessionStorage.setItem('mr_exit_capture_shown', '1'); setExitCapture(true); } } catch (e) {} }, [step]);

  if (!care) return <Navigate to="/" replace />;

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));
  const toggle = (flag) =>
    setForm((f) => ({ ...f, noFlags: false, flags: f.flags.includes(flag) ? f.flags.filter((x) => x !== flag) : [...f.flags, flag] }));

  const current = steps[step];
  const next = () => setStep(step + 1);
  const height = Number(body.feet) * 12 + Number(body.inches || 0);
  const bmi = height >= 48 && height <= 90 && Number(body.pounds) >= 70 ? Math.round((703 * Number(body.pounds)) / (height * height) * 10) / 10 : null;

  const submit = async (event) => {
    event.preventDefault();
    setStatus('saving');
    setError('');
    try {
      // Only contact details and a yes/no review flag are stored. The clinician takes the medical history.
      await base44.entities.CustomerIntake.create({
        full_name: form.full_name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        state: form.state,
        customer_type: 'B2C Patient',
        primary_interest: INTEREST[care.slug],
        status: 'new_lead',
        priority: 'warm',
        preferred_contact_method: 'Email',
        internal_notes: [
          `Eligibility check · ${care.slug}`,
          product && `product: ${product}`,
          form.flags.length ? 'clinician to review safety screen' : 'no safety items ticked',
          'consented to email/phone contact',
          captureAttribution(search),
        ].filter(Boolean).join(' · '),
      });
      setStatus('done');
    } catch (err) {
      setStatus('idle');
      setError(err?.message || 'That did not go through. Please try again.');
    }
  };

  if (status === 'done') {
    return (
      <div className="mx-auto max-w-xl px-5 py-24 text-center sm:px-8">
        <CheckCircle2 className="mx-auto h-10 w-10 text-site-rust" />
        <h1 className="mt-4 font-display text-[36px] text-site-moss">You are on the list</h1>
        <p className="mt-3 text-[15px] leading-relaxed text-site-greige">
          Our team will email you the next step for your clinician visit. Nothing has been charged, and no prescription has been issued.
        </p>
        <Link to="/" className="mt-8 inline-flex rounded-full border border-site-moss px-6 py-3 text-[13px] font-semibold text-site-moss">Back to home</Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl px-5 py-10 sm:px-8 md:py-16">
      <div className="flex items-center gap-3">
        {step > 0 && (
          <button type="button" aria-label="Back" onClick={() => setStep(step - 1)} className="grid h-9 w-9 place-items-center rounded-full border border-site-line">
            <ArrowLeft className="h-4 w-4" />
          </button>
        )}
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-site-line">
          <div className="h-full bg-site-rust transition-all duration-300" style={{ width: `${((step + 1) / steps.length) * 100}%` }} />
        </div>
        <span className="text-[12px] text-site-greige">{step + 1} / {steps.length}</span>
      </div>

      {exitCapture && status !== 'done' && (<div className="mt-8"><ConsumerCapture source="intake-exit" headline="Want us to email you when this opens?" sub="Join the list and we will email you when intake opens. No spam, unsubscribe anytime." /></div>)} {current === 'goal' && (
        <>
          <h1 className="mt-10 font-display text-[32px] leading-tight text-site-moss">What would you like help with?</h1>
          <div className="mt-6 space-y-3">
            {care.goals.map((g) => (
              <button key={g} type="button" className={choice(form.goal === g)} onClick={() => { set('goal', g); next(); }}>{g}</button>
            ))}
          </div>
        </>
      )}

      {current === 'basics' && (
        <>
          <h1 className="mt-10 font-display text-[32px] leading-tight text-site-moss">A couple of basics</h1>
          <p className="mt-6 text-[14px] font-semibold text-site-moss">Are you 18 or older?</p>
          <div className="mt-2 grid grid-cols-2 gap-3">
            {['Yes', 'No'].map((a) => (
              <button key={a} type="button" className={choice(form.adult === a)} onClick={() => set('adult', a)}>{a}</button>
            ))}
          </div>
          {form.adult === 'No' && <p className="mt-3 text-[13px] text-red-700">This service is for adults 18 and over.</p>}
          <label className="mt-6 block text-[14px] font-semibold text-site-moss">
            State you live in
            <select value={form.state} onChange={(e) => set('state', e.target.value)} className={field}>
              <option value="">Select</option>
              {US_STATES.map((s) => <option key={s.code} value={s.code}>{s.name}</option>)}
            </select>
          </label>
          {(form.adult !== 'Yes' || !form.state) && <p className="mt-4 text-[13px] font-medium text-site-greige">Confirm you are 18 or older and choose your state to continue.</p>}
          <button type="button" className={primary} disabled={form.adult !== 'Yes' || !form.state} onClick={next}>Continue</button>
        </>
      )}

      {current === 'body' && (
        <>
          <h1 className="mt-10 font-display text-[32px] leading-tight text-site-moss">Your height and weight</h1>
          <p className="mt-2 text-[13px] text-site-greige">Used to show your BMI on this screen. We do not save or send these numbers.</p>
          <div className="mt-4 grid grid-cols-3 gap-3">
            {[['feet', 'Feet'], ['inches', 'Inches'], ['pounds', 'Pounds']].map(([key, label]) => (
              <label key={key} className="text-[14px] font-semibold text-site-moss">
                {label}
                <input type="number" inputMode="numeric" min="0" value={body[key]} onChange={(e) => setBody((b) => ({ ...b, [key]: e.target.value }))} className={field} />
              </label>
            ))}
          </div>
          {bmi && (
            <p className="mt-5 rounded-xl border border-site-line bg-site-surface p-4 text-[14px] leading-relaxed text-site-moss">
              Your BMI is about <strong>{bmi}</strong>. Weight-management medicines are generally labelled for adults with a BMI of 30 or more, or 27 or more with a weight-related condition. Your clinician decides.
            </p>
          )}
          {!bmi && <p className="mt-4 text-[13px] font-medium text-site-greige">Enter your height and weight to continue.</p>}
          <button type="button" className={primary} disabled={!bmi} onClick={next}>Continue</button>
        </>
      )}

      {current === 'safety' && (
        <>
          <h1 className="mt-10 font-display text-[32px] leading-tight text-site-moss">Do any of these apply?</h1>
          <p className="mt-2 text-[13px] text-site-greige">This helps your clinician prepare. We do not save which ones you tick.</p>
          <div className="mt-6 space-y-3">
            {FLAGS.map((f) => (
              <button key={f} type="button" aria-pressed={form.flags.includes(f)} className={choice(form.flags.includes(f))} onClick={() => toggle(f)}>{f}</button>
            ))}
            <button type="button" aria-pressed={form.noFlags} className={choice(form.noFlags)} onClick={() => setForm((x) => ({ ...x, flags: [], noFlags: true }))}>None of these</button>
          </div>
          {!form.noFlags && !form.flags.length && <p className="mt-4 text-[13px] font-medium text-site-greige">Choose any that apply, or None of these, to continue.</p>}
          <button type="button" className={primary} disabled={!form.noFlags && !form.flags.length} onClick={next}>Continue</button>
        </>
      )}

      {current === 'contact' && (
        <form onSubmit={submit}>
          <h1 className="mt-10 font-display text-[32px] leading-tight text-site-moss">Where should we reach you?</h1>
          {[['full_name', 'Full name', 'text', 'name'], ['email', 'Email', 'email', 'email'], ['phone', 'Phone', 'tel', 'tel']].map(([key, label, type, auto]) => (
            <label key={key} className="mt-4 block text-[14px] font-semibold text-site-moss">
              {label}
              <input required type={type} autoComplete={auto} value={form[key]} onChange={(e) => set(key, e.target.value)} className={field} />
            </label>
          ))}
          <label className="mt-5 flex items-start gap-3 text-[12px] leading-relaxed text-site-greige">
            <input required type="checkbox" checked={form.consent} onChange={(e) => set('consent', e.target.checked)} className="mt-0.5 h-4 w-4" />
            <span>
              I agree to the <Link to="/Terms" className="underline">Terms</Link>, <Link to="/Privacy" className="underline">Privacy Policy</Link> and{' '}
              <Link to="/TelehealthConsent" className="underline">Telehealth Consent</Link>, and to be contacted by email or phone about this request.
            </span>
          </label>
          {error && <p className="mt-4 text-[13px] text-red-700">{error}</p>}
          <button type="submit" className={primary} disabled={status === 'saving'}>{status === 'saving' ? 'Sending…' : 'Submit'}</button>
        </form>
      )}
    </div>
  );
}