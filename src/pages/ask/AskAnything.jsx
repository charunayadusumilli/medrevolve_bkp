import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { ArrowRight, Loader2 } from 'lucide-react';
import { PERSONAS, findPersona, topicsFor } from '@/lib/personas';
import PhiNotice from '@/components/portal/PhiNotice';
import { applyStoreSeo } from '@/lib/storefront/seo';

const QUEUE_LABEL = {
  patient_support: 'Patient support',
  provider_recruiting: 'Provider recruiting',
  partner_sales: 'Partner sales',
  vendor_integration: 'Vendor and integrations',
  investor_relations: 'Investor and media',
  general: 'General',
};

const empty = { name: '', email: '', phone: '', organization: '', topic: '', message: '', consent: false };

export default function AskAnything() {
  const [params] = useSearchParams();
  const initial = findPersona(params.get('persona') || '') || PERSONAS[PERSONAS.length - 1];
  const [persona, setPersona] = useState(initial.id);
  const [form, setForm] = useState({ ...empty, topic: topicsFor(initial.id)[0] });
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(null);
  const [error, setError] = useState('');

  const topics = useMemo(() => topicsFor(persona), [persona]);
  const queue = findPersona(persona)?.queue || 'general';

  useEffect(() => {
    applyStoreSeo({ title: 'Ask a question | MedRevolve', description: 'Send a question and it is routed to the right queue.', path: '/ask' });
  }, []);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const submit = async (e) => {
    e.preventDefault();
    if (!form.message.trim() || !form.consent) {
      setError('Add a message and confirm we can reply to you.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      await base44.entities.PersonaQuery.create({
        persona,
        queue,
        topic: form.topic,
        name: form.name,
        email: form.email,
        phone: form.phone,
        organization: form.organization,
        message: form.message,
        consent_contact: true,
        status: 'new',
      });
      setSent({ queue });
      setForm({ ...empty, topic: topics[0] });
    } catch {
      setError('That did not send. Try again, or email the team from the footer.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-site-cream">
      <div className="mx-auto max-w-3xl px-5 py-14 sm:px-8 md:py-20">
        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-site-rust">Ask anything</p>
        <h1 className="mt-4 font-display text-[34px] font-light leading-[1.02] tracking-tight text-site-moss sm:text-[52px]">
          One question, routed to the right desk.
        </h1>
        <p className="mt-3 max-w-xl text-[14px] leading-relaxed text-site-greige">
          Tell us who you are and what this is about. It goes into a named queue, and you get a confirmation with the
          next step.
        </p>

        <div className="mt-6"><PhiNotice compact /></div>

        {sent ? (
          <section className="mt-8 border-t border-site-line pt-8">
            <h2 className="font-display text-[26px] font-light leading-tight tracking-tight text-site-moss">
              Sent to {QUEUE_LABEL[sent.queue] || 'the team'}
            </h2>
            <ol className="mt-5 border-t border-site-line">
              {[
                'Your question is queued with a reference in our system.',
                'Someone from that desk reads it and replies to the contact details you left.',
                'If it belongs with another team, it is handed over internally — you do not need to resend it.',
              ].map((line, i) => (
                <li key={line} className="flex gap-4 border-b border-site-line py-3">
                  <span className="font-mono text-[10px] font-semibold tracking-[0.18em] text-site-rust">{String(i + 1).padStart(2, '0')}</span>
                  <span className="text-[13.5px] leading-relaxed text-site-greige">{line}</span>
                </li>
              ))}
            </ol>
            <p className="mt-5 text-[11.5px] leading-relaxed text-site-greige">
              We do not publish a guaranteed response time. Any internal target is tracked on our side, not promised
              here.
            </p>
            <button type="button" onClick={() => setSent(null)} className="mt-6 border-b border-site-moss pb-0.5 text-[12.5px] font-semibold text-site-moss">
              Ask something else
            </button>
          </section>
        ) : (
          <form onSubmit={submit} className="mt-8 border-t border-site-line pt-8">
            <fieldset>
              <legend className="text-[12px] font-semibold uppercase tracking-[0.14em] text-site-moss">I am here as</legend>
              <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
                {PERSONAS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    aria-pressed={persona === p.id}
                    onClick={() => { setPersona(p.id); set('topic', topicsFor(p.id)[0]); }}
                    className={`border-b pb-0.5 text-[12.5px] transition-colors ${
                      persona === p.id ? 'border-site-rust font-semibold text-site-moss' : 'border-transparent text-site-greige hover:text-site-moss'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </fieldset>

            <div className="mt-7 grid gap-5 sm:grid-cols-2">
              <label className="block">
                <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-site-greige">About</span>
                <select
                  value={form.topic}
                  onChange={(e) => set('topic', e.target.value)}
                  className="mt-1 w-full border-b border-site-line bg-transparent py-2 text-[14px] text-site-moss outline-none focus:border-site-rust"
                >
                  {topics.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </label>
              <label className="block">
                <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-site-greige">Name</span>
                <input
                  value={form.name}
                  onChange={(e) => set('name', e.target.value)}
                  className="mt-1 w-full border-b border-site-line bg-transparent py-2 text-[14px] text-site-moss outline-none focus:border-site-rust"
                  autoComplete="name"
                />
              </label>
              <label className="block">
                <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-site-greige">Email</span>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => set('email', e.target.value)}
                  className="mt-1 w-full border-b border-site-line bg-transparent py-2 text-[14px] text-site-moss outline-none focus:border-site-rust"
                  autoComplete="email"
                />
              </label>
              <label className="block">
                <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-site-greige">Phone (optional)</span>
                <input
                  value={form.phone}
                  onChange={(e) => set('phone', e.target.value)}
                  className="mt-1 w-full border-b border-site-line bg-transparent py-2 text-[14px] text-site-moss outline-none focus:border-site-rust"
                  autoComplete="tel"
                />
              </label>
              <label className="block sm:col-span-2">
                <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-site-greige">Business or practice (optional)</span>
                <input
                  value={form.organization}
                  onChange={(e) => set('organization', e.target.value)}
                  className="mt-1 w-full border-b border-site-line bg-transparent py-2 text-[14px] text-site-moss outline-none focus:border-site-rust"
                />
              </label>
              <label className="block sm:col-span-2">
                <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-site-greige">Your question</span>
                <textarea
                  value={form.message}
                  onChange={(e) => set('message', e.target.value)}
                  rows={5}
                  className="mt-1 w-full border-b border-site-line bg-transparent py-2 text-[14px] text-site-moss outline-none focus:border-site-rust"
                  placeholder="Administrative questions only. Do not include health details."
                />
              </label>
            </div>

            <label className="mt-5 flex items-start gap-3 text-[12px] leading-relaxed text-site-greige">
              <input
                type="checkbox"
                checked={form.consent}
                onChange={(e) => set('consent', e.target.checked)}
                className="mt-0.5 h-4 w-4 accent-site-rust"
              />
              I agree to be contacted about this question. This form is not for medical advice or emergencies.
            </label>

            {error && <p className="mt-4 text-[12.5px] text-red-600">{error}</p>}

            <div className="mt-7 flex items-center justify-between border-t border-site-line pt-5">
              <span className="text-[12px] text-site-greige">Routes to {QUEUE_LABEL[queue] || 'the team'}</span>
              <div className="flex items-center gap-4">
                <span className="text-[12.5px] font-semibold text-site-moss">{busy ? 'Sending' : 'Send question'}</span>
                {busy ? (
                  <span className="flex h-[52px] w-[52px] items-center justify-center"><Loader2 className="h-4 w-4 animate-spin text-site-rust" /></span>
                ) : (
                  <button
                    type="submit"
                    aria-label="Send question"
                    className="group inline-flex h-[52px] w-[52px] items-center justify-center rounded-full border border-site-moss/30 text-site-moss transition-colors hover:bg-site-moss hover:text-site-cream focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-site-rust focus-visible:ring-offset-2"
                  >
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}