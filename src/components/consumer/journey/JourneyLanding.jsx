import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { base44 } from '@/api/base44Client';
import {
  ArrowRight, ArrowUpRight, Activity, HeartPulse, Sparkles, Users,
  ClipboardList, FlaskConical, Stethoscope, Truck, CalendarCheck,
} from 'lucide-react';

const AUDIENCES = [
  {
    key: 'men',
    slug: 'mens-health',
    label: 'Men',
    tagline: 'Low energy, fatigue, hormones',
    icon: Users,
    intro: 'Long days, no fuel left. Start with a conversation, not a checkout.',
    stages: [
      { icon: ClipboardList, title: 'Intake', body: 'A short questionnaire about sleep, energy and history.' },
      { icon: FlaskConical, title: 'Labs or exam', body: 'Where your state requires it, a lab draw or a video exam.' },
      { icon: Stethoscope, title: 'Provider review', body: 'A licensed clinician in your state reviews your case.' },
      { icon: Truck, title: 'Delivery', body: 'If treatment is right for you, a licensed pharmacy ships it.' },
      { icon: CalendarCheck, title: 'Follow-up', body: 'Check-ins to see how it is going and adjust if needed.' },
    ],
  },
  {
    key: 'women',
    slug: 'womens-health',
    label: 'Women',
    tagline: 'Hormones, cycles, perimenopause',
    icon: HeartPulse,
    intro: 'Changes that are hard to name. You start by describing them.',
    stages: [
      { icon: ClipboardList, title: 'Intake', body: 'Cycle, symptoms and history, at your own pace.' },
      { icon: FlaskConical, title: 'Labs or exam', body: 'Testing only where it changes the clinical decision.' },
      { icon: Stethoscope, title: 'Provider review', body: 'A clinician licensed in your state reads your case.' },
      { icon: Truck, title: 'Delivery', body: 'Anything prescribed comes from a licensed pharmacy.' },
      { icon: CalendarCheck, title: 'Follow-up', body: 'Ongoing check-ins, with your plan reviewed as you go.' },
    ],
  },
  {
    key: 'weight',
    slug: 'weight-loss',
    label: 'Weight care',
    tagline: 'Metabolic health, sustainable change',
    icon: Activity,
    intro: 'Not a shortcut. A clinician-led plan with real follow-up.',
    stages: [
      { icon: ClipboardList, title: 'Intake', body: 'Health history, medications and goals.' },
      { icon: FlaskConical, title: 'Labs or exam', body: 'Baseline labs where clinically indicated.' },
      { icon: Stethoscope, title: 'Provider review', body: 'Eligibility is a clinical decision, never automatic.' },
      { icon: Truck, title: 'Delivery', body: 'Prescriptions, when approved, ship from a licensed pharmacy.' },
      { icon: CalendarCheck, title: 'Follow-up', body: 'Scheduled check-ins and refills while the plan continues.' },
    ],
  },
  {
    key: 'wellness',
    slug: 'longevity',
    label: 'Longevity',
    tagline: 'Preventive, whole-person care',
    icon: Sparkles,
    intro: 'The long view. Baseline first, then a plan you can keep.',
    stages: [
      { icon: ClipboardList, title: 'Intake', body: 'Lifestyle, family history and current concerns.' },
      { icon: FlaskConical, title: 'Labs or exam', body: 'A baseline panel to give the clinician real data.' },
      { icon: Stethoscope, title: 'Provider review', body: 'A clinician interprets the results with you.' },
      { icon: Truck, title: 'Delivery', body: 'Supplements or prescriptions only where appropriate.' },
      { icon: CalendarCheck, title: 'Follow-up', body: 'Repeat testing and adjustments over time.' },
    ],
  },
];

export default function JourneyLanding() {
  const [active, setActive] = useState(null);
  const reduce = useReducedMotion();
  const journey = AUDIENCES.find((a) => a.key === active) || null;

  const reveal = (delay = 0) =>
    reduce
      ? { initial: { opacity: 0 }, whileInView: { opacity: 1 }, viewport: { once: true, amount: 0.3 }, transition: { duration: 0.2 } }
      : {
          initial: { opacity: 0, y: 18 },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true, amount: 0.3 },
          transition: { duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] },
        };

  return (
    <>
      {/* ── Hero + intent picker ─────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-site-moss text-site-cream">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-[420px] w-[420px] rounded-full bg-site-rust/25 blur-3xl"
        />
        <div className="relative mx-auto max-w-7xl px-5 pb-14 pt-14 sm:px-8 md:pb-20 md:pt-20">
          <motion.p
            initial={reduce ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-site-cream/60"
          >
            MedRevolve Corporation · US licensed care
          </motion.p>

          <motion.h1
            initial={reduce ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
            className="mt-4 max-w-3xl font-display text-[40px] leading-[1.02] tracking-tight sm:text-[62px]"
          >
            Care that starts with a clinician,<br className="hidden sm:block" /> not a checkout.
          </motion.h1>

          <motion.p
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.15 }}
            className="mt-5 max-w-xl text-[15px] leading-relaxed text-site-cream/70"
          >
            Tell us where you are. We walk you through intake, any required testing, a licensed
            provider review, and delivery if treatment is right for you. Nothing is charged before
            a provider approves it.
          </motion.p>

          <motion.div
            initial={reduce ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="mt-10"
          >
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => base44.auth.redirectToLogin('/portal/patient')}
                className="inline-flex items-center gap-2 rounded-full bg-site-rust px-6 py-3 text-[13.5px] font-semibold text-site-cream transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-site-cream"
              >
                Create your account <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => base44.auth.redirectToLogin('/portal/patient')}
                className="inline-flex items-center rounded-full border border-site-cream/35 px-6 py-3 text-[13px] font-semibold text-site-cream/85"
              >
                Sign in
              </button>
              <span className="text-[11.5px] text-site-cream/50">Account first. Nothing is charged before a clinician approves.</span>
            </div>

            <p className="mt-7 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-site-cream/50">
              Where would you like to start?
            </p>
            <div className="mt-3 grid grid-cols-2 gap-2.5 lg:grid-cols-4">
              {AUDIENCES.map((a) => {
                const Icon = a.icon;
                const selected = active === a.key;
                return (
                  <button
                    key={a.key}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setActive(a.key)}
                    className={`group rounded-2xl border p-4 text-left transition-colors duration-300 ${
                      selected
                        ? 'border-site-rust bg-site-rust/15'
                        : 'border-site-cream/20 hover:border-site-cream/45'
                    }`}
                  >
                    <Icon className={`h-5 w-5 ${selected ? 'text-site-rust' : 'text-site-cream/70'}`} />
                    <span className="mt-3 block text-[15px] font-semibold">{a.label}</span>
                    <span className="mt-0.5 block text-[11.5px] leading-snug text-site-cream/55">
                      {a.tagline}
                    </span>
                  </button>
                );
              })}
            </div>
            <p className="mt-4 text-[11.5px] text-site-cream/50">
              Running a clinic?{' '}
              <a
                href="https://medrevolveb2b.com"
                className="font-semibold text-site-cream/80 underline underline-offset-4"
              >
                Go to the operator platform <ArrowUpRight className="inline h-3 w-3" />
              </a>
            </p>
          </motion.div>
        </div>
      </section>

      {/* ── Adaptive journey ─────────────────────────────────────────────── */}
      <section className="border-b border-site-line bg-site-cream">
        <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 md:py-20">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-[30px] leading-tight tracking-tight text-site-moss sm:text-[40px]">
                {journey ? `Your path as a ${journey.label.toLowerCase()} patient` : 'How it works'}
              </h2>
              <p className="mt-2 max-w-xl text-[14px] leading-relaxed text-site-greige">
                {journey ? journey.intro : 'Five steps. The same five, whichever path you choose above.'}
              </p>
            </div>
            {journey && (
              <button
                type="button"
                onClick={() => setActive(null)}
                className="text-[12px] font-semibold text-site-greige underline underline-offset-4"
              >
                Reset
              </button>
            )}
          </div>

          <div className="mt-9 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {(journey || AUDIENCES[0]).stages.map((stage, i) => {
              const Icon = stage.icon;
              return (
                <motion.div
                  key={`${journey?.key || 'default'}-${stage.title}`}
                  {...reveal(i * 0.06)}
                  className="relative rounded-2xl border border-site-line bg-site-surface p-5"
                >
                  <span className="font-mono text-[10px] font-semibold tracking-[0.2em] text-site-rust">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <Icon className="mt-3 h-5 w-5 text-site-moss" />
                  <p className="mt-3 text-[15px] font-semibold text-site-moss">{stage.title}</p>
                  <p className="mt-1.5 text-[12.5px] leading-relaxed text-site-greige">{stage.body}</p>
                </motion.div>
              );
            })}
          </div>

          <motion.div {...reveal(0.1)} className="mt-8 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => base44.auth.redirectToLogin(journey ? `/portal/patient?segment=${journey.key}` : '/portal/patient')}
              className="inline-flex items-center gap-2 rounded-full bg-site-moss px-6 py-3 text-[13px] font-semibold text-site-cream transition-opacity hover:opacity-90"
            >
              {journey ? 'Create account and start intake' : 'Create your account'}
              <ArrowRight className="h-4 w-4" />
            </button>
            <Link
              to={journey ? `/care/${journey.slug}` : '/shop'}
              className="inline-flex items-center rounded-full border border-site-line px-6 py-3 text-[13px] font-semibold text-site-moss"
            >
              {journey ? 'Read about this program' : 'Browse care'}
            </Link>
            <Link
              to="/patient-faq"
              className="inline-flex items-center rounded-full border border-site-line px-6 py-3 text-[13px] font-semibold text-site-moss"
            >
              Read the FAQ
            </Link>
          </motion.div>

          <p className="mt-8 max-w-3xl border-l-2 border-site-line pl-4 text-[11px] leading-relaxed text-site-greige">
            Eligibility and prescribing are clinical decisions made by licensed providers. Not every
            patient is approved, and no outcome is guaranteed. Compounded medications are not
            FDA-approved. Cash price confirmed first anywhere on this site apply only where listed.
          </p>
        </div>
      </section>
    </>
  );
}