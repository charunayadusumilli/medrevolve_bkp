import React, { useEffect, useMemo, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { ArrowLeft, Loader2 } from 'lucide-react';
import RingProgress from '@/components/consumer/film/RingProgress';
import { ArrowRight } from 'lucide-react';

/**
 * Adaptive intake: one question per screen, options driven by the lane.
 * Health answers are saved to the clinical intake record only — never to analytics.
 */
export default function AdaptiveIntake({ lane }) {
  const questions = useMemo(() => lane.questions, [lane]);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');
  const [hint, setHint] = useState('');

  useEffect(() => { setIndex(0); setAnswers({}); setDone(false); setError(''); setHint(''); }, [lane.slug]);

  const current = questions[index];
  const value = answers[current?.id] ?? '';
  const answered = current?.type === 'scale' ? value !== '' : String(value).trim().length > 0;
  const set = (v) => { setHint(''); setAnswers((a) => ({ ...a, [current.id]: v })); };

  const next = async () => {
    if (!answered) { setHint(current.type === 'text' ? 'Please type an answer to continue.' : 'Please choose an answer to continue.'); return; }
    setHint('');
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
      <div className="border-t border-site-line pt-8">
        <div className="flex items-center gap-4">
          <RingProgress value={1} size={48} label="1" />
          <h3 className="font-display text-[26px] font-light leading-tight tracking-tight text-site-moss">
            Your answers are with the clinical team
          </h3>
        </div>
        <ol className="mt-6 border-t border-site-line">
          {[
            'A coordinator checks that a clinician is licensed in your state.',
            'If any labs or a video exam are needed, you are told which and why.',
            'A clinician reviews your history and decides. You are told the answer either way.',
            'Only if treatment is approved does payment open, and only then is anything charged.',
          ].map((line, i) => (
            <li key={line} className="flex gap-4 border-b border-site-line py-3">
              <span className="font-mono text-[10px] font-semibold tracking-[0.18em] text-site-rust">{String(i + 1).padStart(2, '0')}</span>
              <span className="text-[13.5px] leading-relaxed text-site-greige">{line}</span>
            </li>
          ))}
        </ol>
        <p className="mt-5 text-[12px] leading-relaxed text-site-greige">
          Nothing has been charged. A prescription is not guaranteed. If we cannot cover your state yet, you will be
          told before you pay anything.
        </p>
      </div>
    );
  }

  return (
    <div className="relative z-10 border-t border-site-line pb-28 pt-8 sm:pb-10">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <RingProgress value={(index + 1) / questions.length} size={44} label={String(index + 1)} />
          <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-site-greige">
            of {String(questions.length).padStart(2, '0')} · {lane.label}
          </span>
        </div>
        <span className="text-[11px] text-site-greige">Nothing is charged here</span>
      </div>

      <h3 data-intake-focus tabIndex={-1} className="mt-6 max-w-lg font-display outline-none text-[26px] font-light leading-[1.08] tracking-tight text-site-moss sm:text-[34px]">
        {current.label}
      </h3>
      {current.note && <p className="mt-2 max-w-md text-[12.5px] leading-relaxed text-site-greige">{current.note}</p>}

      <div className="mt-5">
        {current.type === 'choice' && (
          <div className="border-t border-site-line">
            {current.options.map((o) => (
              <button
                key={o}
                type="button"
                aria-pressed={value === o}
                onClick={() => set(o)}
                className={`flex min-h-[52px] w-full items-center gap-3 border-b border-site-line py-3 text-left text-[14px] transition-colors ${
                  value === o ? 'font-semibold text-site-moss' : 'text-site-greige hover:text-site-moss'
                }`}
              >
                <span className={`h-1.5 w-1.5 flex-shrink-0 rounded-full transition-colors ${value === o ? 'bg-site-rust' : 'bg-site-line'}`} />
                {o}
              </button>
            ))}
          </div>
        )}

        {current.type === 'scale' && (
          <div className="flex items-center gap-3">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                aria-pressed={value === n}
                aria-label={`${n} out of 5`}
                onClick={() => set(n)}
                className={`h-12 w-12 rounded-full border text-[14px] font-medium transition-colors ${
                  value === n
                    ? 'border-site-rust bg-site-rust text-site-cream'
                    : 'border-site-line text-site-greige hover:border-site-moss/40'
                }`}
              >
                {n}
              </button>
            ))}
            <span className="ml-1 text-[11px] text-site-greige">1 = not much · 5 = a lot</span>
          </div>
        )}

        {current.type === 'text' && (
          <input
            type={current.id === 'email' ? 'email' : 'text'}
            value={value}
            onChange={(e) => set(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); next(); } }}
            aria-label={current.label}
            placeholder={current.id === 'email' ? 'you@example.com' : 'Type your answer'}
            className="w-full border-b border-site-line bg-transparent pb-2 text-[15px] text-site-moss outline-none transition-colors focus:border-site-rust"
          />
        )}
      </div>

      {error && <p className="mt-4 text-[12.5px] text-red-600">{error}</p>}
      {hint && <p role="alert" className="mt-4 rounded-xl bg-site-surface px-4 py-3 text-[13px] font-medium text-site-moss">{hint}</p>}

      <div className="mt-7 flex items-center justify-between gap-3 border-t border-site-line pt-5">
        <button
          type="button"
          onClick={() => setIndex(Math.max(0, index - 1))}
          disabled={index === 0}
          className="inline-flex min-h-[52px] items-center gap-2 rounded-full border border-site-line px-5 text-[13px] font-semibold text-site-greige disabled:opacity-30"
        >
          <ArrowLeft className="h-4 w-4" /> Back
        </button>
        <button type="button" onClick={next} disabled={saving} aria-label={index === questions.length - 1 ? 'Send to the clinical team' : 'Continue'} className={'inline-flex min-h-[56px] flex-1 items-center justify-center gap-3 rounded-full px-7 text-[15px] font-semibold shadow-lg transition-transform active:scale-[0.99] sm:flex-none ' + (answered ? 'bg-site-moss text-site-cream' : 'bg-site-moss/70 text-site-cream')}>
          {saving ? 'Sending' : index === questions.length - 1 ? 'Send to the clinical team' : 'Continue'}
          {saving ? <Loader2 className="h-5 w-5 animate-spin" /> : <ArrowRight className="h-5 w-5" aria-hidden="true" />}
        </button>
      </div>
      <span className="sr-only" aria-live="polite">{`Question ${index + 1} of ${questions.length}`}</span>
    </div>
  );
}