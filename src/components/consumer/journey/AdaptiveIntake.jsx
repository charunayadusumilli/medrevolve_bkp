import React, { useMemo, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { ArrowLeft, ArrowRight, Check, Loader2 } from 'lucide-react';

/**
 * Adaptive intake: one question at a time, options driven by the lane.
 * Health answers are saved to the clinical intake record only — never to analytics.
 */
export default function AdaptiveIntake({ lane }) {
  const questions = useMemo(() => lane.questions, [lane]);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');

  const current = questions[index];
  const value = answers[current?.id] ?? '';
  const answered = current?.type === 'scale' ? value !== '' : String(value).trim().length > 0;

  const set = (v) => setAnswers((a) => ({ ...a, [current.id]: v }));

  const next = async () => {
    if (!answered) return;
    if (index < questions.length - 1) {
      setIndex(index + 1);
      return;
    }
    setSaving(true);
    setError('');
    try {
      await base44.entities.PatientIntake.create({
        email: answers.email || '',
        primary_goal: lane.label,
        medications: answers.meds || '',
        medical_conditions: answers.conditions ? [answers.conditions] : [],
        answers_json: JSON.stringify({ lane: lane.slug, submitted_at: new Date().toISOString(), answers }),
      });
      setDone(true);
    } catch {
      setError('We could not save your answers. Please try again, or call the number in the footer.');
    } finally {
      setSaving(false);
    }
  };

  if (done) {
    return (
      <div className="rounded-3xl border border-site-line bg-site-surface p-8">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-site-moss text-site-cream">
            <Check className="h-4 w-4" />
          </span>
          <h3 className="font-display text-[24px] tracking-tight text-site-moss">Your answers are with the clinical team</h3>
        </div>
        <ol className="mt-6 space-y-3 text-[14px] leading-relaxed text-site-greige">
          <li><span className="font-semibold text-site-moss">1.</span> A coordinator checks that a clinician is licensed in your state.</li>
          <li><span className="font-semibold text-site-moss">2.</span> If any labs or a video exam are needed, you are told which and why.</li>
          <li><span className="font-semibold text-site-moss">3.</span> A clinician reviews your history and decides. You are told the answer either way.</li>
          <li><span className="font-semibold text-site-moss">4.</span> Only if treatment is approved does payment open, and only then is anything charged.</li>
        </ol>
        <p className="mt-6 rounded-2xl border border-site-line bg-site-cream p-4 text-[12px] leading-relaxed text-site-greige">
          Nothing has been charged. A prescription is not guaranteed. If we cannot cover your state yet, you will be
          told before you pay anything.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-3xl border border-site-line bg-site-surface p-6 sm:p-8">
      <div className="flex items-center justify-between">
        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-site-rust">
          {lane.label} · question {index + 1} of {questions.length}
        </p>
        <span className="text-[11px] text-site-greige">Nothing is charged here</span>
      </div>
      <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-site-line">
        <div
          className="h-full rounded-full bg-site-rust transition-all duration-500"
          style={{ width: `${((index + 1) / questions.length) * 100}%` }}
        />
      </div>

      <h3 className="mt-6 font-display text-[24px] leading-snug tracking-tight text-site-moss sm:text-[28px]">
        {current.label}
      </h3>
      {current.note && <p className="mt-2 text-[12.5px] leading-relaxed text-site-greige">{current.note}</p>}

      <div className="mt-5">
        {current.type === 'choice' && (
          <div className="grid gap-2 sm:grid-cols-2">
            {current.options.map((o) => (
              <button
                key={o}
                type="button"
                aria-pressed={value === o}
                onClick={() => set(o)}
                className={`rounded-2xl border px-4 py-3 text-left text-[14px] transition-colors ${
                  value === o
                    ? 'border-site-rust bg-site-rust/10 font-semibold text-site-moss'
                    : 'border-site-line text-site-greige hover:border-site-moss/40'
                }`}
              >
                {o}
              </button>
            ))}
          </div>
        )}

        {current.type === 'scale' && (
          <div className="flex gap-2">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                aria-pressed={value === n}
                aria-label={`${n} out of 5`}
                onClick={() => set(n)}
                className={`h-12 flex-1 rounded-2xl border text-[15px] font-semibold transition-colors ${
                  value === n
                    ? 'border-site-rust bg-site-rust text-site-cream'
                    : 'border-site-line text-site-greige hover:border-site-moss/40'
                }`}
              >
                {n}
              </button>
            ))}
          </div>
        )}

        {current.type === 'text' && (
          <input
            type={current.id === 'email' ? 'email' : 'text'}
            value={value}
            onChange={(e) => set(e.target.value)}
            aria-label={current.label}
            placeholder={current.id === 'email' ? 'you@example.com' : 'Type your answer'}
            className="w-full rounded-2xl border border-site-line bg-site-cream px-4 py-3 text-[15px] text-site-moss outline-none focus:border-site-rust"
          />
        )}
      </div>

      {error && <p className="mt-4 text-[12.5px] text-red-600">{error}</p>}

      <div className="mt-6 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setIndex(Math.max(0, index - 1))}
          disabled={index === 0}
          className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-site-greige disabled:opacity-30"
        >
          <ArrowLeft className="h-4 w-4" /> Back
        </button>
        <button
          type="button"
          onClick={next}
          disabled={!answered || saving}
          className="inline-flex items-center gap-2 rounded-full bg-site-moss px-6 py-3 text-[13px] font-semibold text-site-cream transition-opacity hover:opacity-90 disabled:opacity-40"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          {index === questions.length - 1 ? 'Send to the clinical team' : 'Continue'}
          {!saving && <ArrowRight className="h-4 w-4" />}
        </button>
      </div>
    </div>
  );
}