import React, { useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, ShieldCheck, Lock, Stethoscope } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { US_STATES } from '@/lib/storefront/catalog';
import { applyStoreSeo } from '@/lib/storefront/seo';
import { captureAttribution, COMPOUNDED_NOTE } from '@/lib/consumer/care';
import { PROGRAMS, JOURNEY, COMPOUNDS_AVAILABLE, screenFor, ageFrom, triage } from '@/lib/consumer/intake';

const field = 'mt-1.5 w-full rounded-xl border border-site-line bg-site-surface px-4 py-3 text-[15px] outline-none focus:border-site-moss';
const card = (on) => `group flex w-full items-start gap-4 rounded-2xl border px-5 py-4 text-left transition-all duration-200 ${on ? 'border-site-moss bg-site-moss text-site-cream shadow-lg -translate-y-0.5' : 'border-site-line bg-site-surface text-site-moss hover:-translate-y-0.5 hover:border-site-moss hover:shadow-md'}`;
const primary = 'mt-8 w-full rounded-full bg-site-rust px-6 py-4 text-[15px] font-semibold text-site-cream transition-opacity disabled:opacity-40';

const CSS = `
@keyframes ci-in { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }
@keyframes ci-tick { from { opacity: 0; transform: translateX(-8px); } to { opacity: 1; transform: none; } }
@keyframes ci-pulse { 0%,100% { transform: scale(1); opacity: .9; } 50% { transform: scale(1.08); opacity: 1; } }
.ci-in { animation: ci-in .45s cubic-bezier(.2,.7,.2,1) both; }
.ci-tick { animation: ci-tick .4s ease both; }
.ci-pulse { animation: ci-pulse 1.4s ease-in-out infinite; }
@media (prefers-reduced-motion: reduce) { .ci-in, .ci-tick, .ci-pulse { animation: none; } }
`;

const BUILD_LINES = ['Reading your answers', 'Checking your age', 'Deciding whether a clinician visit is needed'];

export default function ClinicalIntake() {
  const { search } = useLocation();
  const first = new URLSearchParams(search).get('program');
  const [step, setStep] = useState(0);
  const [programs, setPrograms] = useState(PROGRAMS.some((p) => p.id === first) ? [first] : []);
  const [goals, setGoals] = useState([]);
  const [journey, setJourney] = useState('');
  const [basics, setBasics] = useState({ state: '', sex: '', mm: '', dd: '', yyyy: '' });
  const [ticked, setTicked] = useState([]);
  const [none, setNone] = useState(false);
  const [building, setBuilding] = useState(false);
  const [line, setLine] = useState(0);
  const [contact, setContact] = useState({ full_name: '', email: '', phone: '', consent: false });
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState('');

  useEffect(() => {
    captureAttribution(search);
    applyStoreSeo({ title: 'Start your online intake | MedRevolve', description: 'Answer a few questions. A US-licensed clinician decides what is appropriate. Nothing is charged to start.', path: '/intake' });
  }, [search]);

  const age = ageFrom(basics.mm, basics.dd, basics.yyyy);
  const chosen = useMemo(() => PROGRAMS.filter((p) => programs.includes(p.id)), [programs]);
  const goalList = useMemo(() => [...new Set(chosen.flatMap((p) => p.goals))], [chosen]);
  const showJourney = programs.includes('weight-loss');
  const screen = screenFor(programs, basics.sex);
  const result = triage({ programs, ticked, age, sex: basics.sex });
  const withCompound = chosen.filter((p) => p.compound);

  const steps = ['programs', 'goals', 'basics', ...(showJourney ? ['journey'] : []), ...(screen.length ? ['screen'] : []), 'plan', ...(result.outcome === 'not_eligible' ? [] : ['contact'])];
  const current = steps[step];
  const next = () => setStep((s) => s + 1);
  const toggle = (list, setList, v) => setList(list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

  useEffect(() => {
    if (current !== 'plan') return undefined;
    setBuilding(true);
    setLine(0);
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const timers = BUILD_LINES.map((_, i) => setTimeout(() => setLine(i + 1), reduce ? 0 : 650 * (i + 1)));
    timers.push(setTimeout(() => setBuilding(false), reduce ? 0 : 650 * (BUILD_LINES.length + 1)));
    return () => timers.forEach(clearTimeout);
  }, [current]);

  const submit = async (event) => {
    event.preventDefault();
    setStatus('saving');
    setError('');
    try {
      // Saved: contact details, programs picked and the outcome. Health answers stay on this screen.
      await base44.entities.CustomerIntake.create({
        full_name: contact.full_name.trim(),
        email: contact.email.trim(),
        phone: contact.phone.trim(),
        state: basics.state,
        customer_type: 'B2C Patient',
        primary_interest: chosen.map((p) => p.label).join(', '),
        status: 'new_lead',
        priority: result.outcome === 'consult_needed' ? 'hot' : 'warm',
        preferred_contact_method: 'Email',
        internal_notes: [
          'Clinical intake',
          `outcome: ${result.outcome}${result.flagged ? ' (clinician to look closely)' : ''}`,
          withCompound.length ? 'asked about compounded options' : '',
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

  const shell = (children) => (
    <div className="mx-auto max-w-xl px-5 py-10 sm:px-8 md:py-16">
      <style>{CSS}</style>
      {children}
    </div>
  );

  if (status === 'done') {
    return shell(
      <div className="ci-in text-center">
        <CheckCircle2 className="mx-auto h-10 w-10 text-site-rust" />
        <h1 className="mt-4 font-display text-[36px] text-site-moss">You are on the list</h1>
        <p className="mt-3 text-[15px] leading-relaxed text-site-greige">
          {result.outcome === 'no_consult_needed'
            ? 'We will email you how to order. No clinician visit is needed for these products.'
            : 'We will email you the next step for your clinician visit. Nothing has been charged, and no prescription has been issued.'}
        </p>
        <Link to="/" className="mt-8 inline-flex rounded-full border border-site-moss px-6 py-3 text-[13px] font-semibold text-site-moss">Back to home</Link>
      </div>,
    );
  }

  return shell(
    <>
      <div className="flex items-center gap-3">
        {step > 0 && (
          <button type="button" aria-label="Back" onClick={() => setStep(step - 1)} className="grid h-9 w-9 place-items-center rounded-full border border-site-line">
            <ArrowLeft className="h-4 w-4" />
          </button>
        )}
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-site-line" role="progressbar" aria-valuemin={1} aria-valuemax={steps.length} aria-valuenow={step + 1}>
          <div className="h-full bg-site-rust transition-all duration-500" style={{ width: `${((step + 1) / steps.length) * 100}%` }} />
        </div>
        <span className="text-[12px] text-site-greige">{step + 1} / {steps.length}</span>
      </div>

      <div key={current} className="ci-in">
        {current === 'programs' && (
          <>
            <h1 className="mt-10 font-display text-[32px] leading-tight text-site-moss">What would you like help with?</h1>
            <p className="mt-2 text-[13px] text-site-greige">Pick one or more.</p>
            <div className="mt-6 space-y-3">
              {PROGRAMS.map((p) => (
                <button key={p.id} type="button" aria-pressed={programs.includes(p.id)} className={card(programs.includes(p.id))} onClick={() => toggle(programs, setPrograms, p.id)}>
                  <span><span className="block text-[16px] font-semibold">{p.label}</span><span className="mt-0.5 block text-[13px] opacity-80">{p.blurb}</span></span>
                </button>
              ))}
            </div>
            <button type="button" className={primary} disabled={!programs.length} onClick={() => { setGoals([]); next(); }}>Continue</button>
          </>
        )}

        {current === 'goals' && (
          <>
            <h1 className="mt-10 font-display text-[32px] leading-tight text-site-moss">What are your goals?</h1>
            <p className="mt-2 text-[13px] text-site-greige">Select all that apply.</p>
            <div className="mt-6 space-y-3">
              {goalList.map((g) => (
                <button key={g} type="button" aria-pressed={goals.includes(g)} className={card(goals.includes(g))} onClick={() => toggle(goals, setGoals, g)}>
                  <span className="text-[15px] font-medium">{g}</span>
                </button>
              ))}
            </div>
            <button type="button" className={primary} disabled={!goals.length} onClick={next}>Continue</button>
          </>
        )}

        {current === 'basics' && (
          <>
            <h1 className="mt-10 font-display text-[32px] leading-tight text-site-moss">Let us check where we can help</h1>
            <p className="mt-2 text-[13px] text-site-greige">A clinician can only treat you in a state where they are licensed.</p>
            <label className="mt-6 block text-[14px] font-semibold text-site-moss">
              State you live in
              <select value={basics.state} onChange={(e) => setBasics({ ...basics, state: e.target.value })} className={field}>
                <option value="">Select</option>
                {US_STATES.map((s) => <option key={s.code} value={s.code}>{s.name}</option>)}
              </select>
            </label>
            <p className="mt-5 text-[14px] font-semibold text-site-moss">Sex at birth</p>
            <div className="mt-2 grid grid-cols-2 gap-3">
              {['Male', 'Female'].map((s) => (
                <button key={s} type="button" aria-pressed={basics.sex === s} className={card(basics.sex === s)} onClick={() => setBasics({ ...basics, sex: s })}><span className="text-[15px] font-medium">{s}</span></button>
              ))}
            </div>
            <p className="mt-5 text-[14px] font-semibold text-site-moss">Date of birth</p>
            <div className="mt-2 grid grid-cols-3 gap-3">
              {[['mm', 'MM', 2], ['dd', 'DD', 2], ['yyyy', 'YYYY', 4]].map(([k, ph, len]) => (
                <input key={k} inputMode="numeric" maxLength={len} placeholder={ph} aria-label={ph} value={basics[k]} onChange={(e) => setBasics({ ...basics, [k]: e.target.value.replace(/\D/g, '') })} className={field} />
              ))}
            </div>
            {age != null && age < 18 && <p className="mt-3 text-[13px] text-red-700">This service is for adults 18 and over.</p>}
            <button type="button" className={primary} disabled={!basics.state || !basics.sex || age == null || age < 18} onClick={next}>Continue</button>
          </>
        )}

        {current === 'journey' && (
          <>
            <h1 className="mt-10 font-display text-[32px] leading-tight text-site-moss">How would you describe your journey so far?</h1>
            <div className="mt-6 space-y-3">
              {JOURNEY.map((j) => (
                <button key={j} type="button" className={card(journey === j)} onClick={() => { setJourney(j); next(); }}><span className="text-[15px] font-medium">{j}</span></button>
              ))}
            </div>
          </>
        )}

        {current === 'screen' && (
          <>
            <h1 className="mt-10 font-display text-[32px] leading-tight text-site-moss">Do any of these apply?</h1>
            <p className="mt-2 text-[13px] text-site-greige">This helps decide whether care is safe online. We do not save which ones you tick.</p>
            <div className="mt-6 space-y-3">
              {screen.map((s) => (
                <button key={s.id} type="button" aria-pressed={ticked.includes(s.id)} className={card(ticked.includes(s.id))} onClick={() => { setNone(false); toggle(ticked, setTicked, s.id); }}>
                  <span className="text-[15px] font-medium">{s.text}</span>
                </button>
              ))}
              <button type="button" aria-pressed={none} className={card(none)} onClick={() => { setTicked([]); setNone(true); }}><span className="text-[15px] font-medium">None of these</span></button>
            </div>
            <button type="button" className={primary} disabled={!none && !ticked.length} onClick={next}>See my result</button>
          </>
        )}

        {current === 'plan' && (
          building ? (
            <div className="mt-16 text-center">
              <Stethoscope className="ci-pulse mx-auto h-10 w-10 text-site-rust" />
              <h1 className="mt-5 font-display text-[28px] text-site-moss">Working out your next step</h1>
              <ul className="mx-auto mt-6 max-w-xs space-y-3 text-left text-[14px] text-site-moss">
                {BUILD_LINES.slice(0, line).map((l) => (
                  <li key={l} className="ci-tick flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-site-rust" />{l}</li>
                ))}
              </ul>
            </div>
          ) : (
            <>
              <h1 className="mt-10 font-display text-[32px] leading-tight text-site-moss">
                {result.outcome === 'not_eligible' ? 'We cannot help with this online' : result.outcome === 'no_consult_needed' ? 'No clinician visit needed' : 'A clinician visit is the next step'}
              </h1>
              <p className="mt-3 text-[15px] leading-relaxed text-site-greige">{result.why}</p>
              {result.outcome !== 'not_eligible' && (
                <div className="mt-6 space-y-3">
                  {chosen.map((p) => (
                    <div key={p.id} className="rounded-2xl border border-site-line bg-site-surface p-5">
                      <p className="text-[15px] font-semibold text-site-moss">{p.label}</p>
                      <p className="mt-1 text-[13px] text-site-greige">{p.rx ? 'Prescription care. A clinician decides what fits you.' : 'No prescription needed.'}</p>
                    </div>
                  ))}
                  {withCompound.length > 0 && (
                    <p className="rounded-xl border border-site-line p-4 text-[12px] leading-relaxed text-site-greige">
                      {COMPOUNDS_AVAILABLE ? '' : 'Compounded preparations are not available yet. If a clinician later finds one appropriate for you and it is lawful in your state, we will tell you first. '}
                      {COMPOUNDED_NOTE}
                    </p>
                  )}
                  <p className="flex items-start gap-2 text-[12px] text-site-greige"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />This is not a diagnosis or a prescription. You are not charged to continue.</p>
                </div>
              )}
              {result.outcome === 'not_eligible' ? (
                <Link to="/" className="mt-8 inline-flex rounded-full border border-site-moss px-6 py-3 text-[13px] font-semibold text-site-moss">Back to home</Link>
              ) : (
                <button type="button" className={primary} onClick={next}>Continue</button>
              )}
            </>
          )
        )}

        {current === 'contact' && (
          <form onSubmit={submit}>
            <h1 className="mt-10 font-display text-[32px] leading-tight text-site-moss">Where should we reach you?</h1>
            {[['full_name', 'Full name', 'text', 'name'], ['email', 'Email', 'email', 'email'], ['phone', 'Phone', 'tel', 'tel']].map(([key, label, type, auto]) => (
              <label key={key} className="mt-4 block text-[14px] font-semibold text-site-moss">
                {label}
                <input required type={type} autoComplete={auto} value={contact[key]} onChange={(e) => setContact({ ...contact, [key]: e.target.value })} className={field} />
              </label>
            ))}
            <label className="mt-5 flex items-start gap-3 text-[12px] leading-relaxed text-site-greige">
              <input required type="checkbox" checked={contact.consent} onChange={(e) => setContact({ ...contact, consent: e.target.checked })} className="mt-0.5 h-4 w-4" />
              <span>
                I agree to the <Link to="/Terms" className="underline">Terms</Link>, <Link to="/Privacy" className="underline">Privacy Policy</Link> and{' '}
                <Link to="/TelehealthConsent" className="underline">Telehealth Consent</Link>, and to be contacted by email or phone about this request.
              </span>
            </label>
            {error && <p className="mt-4 text-[13px] text-red-700">{error}</p>}
            <button type="submit" className={primary} disabled={status === 'saving'}>{status === 'saving' ? 'Sending…' : 'Submit'}</button>
            <p className="mt-4 flex items-center justify-center gap-2 text-[12px] text-site-greige"><Lock className="h-3.5 w-3.5" />Your health answers are not saved from this form.</p>
          </form>
        )}
      </div>
    </>,
  );
}
