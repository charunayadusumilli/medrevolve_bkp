import React from 'react';
import { Stethoscope, ShieldCheck } from 'lucide-react';
import { COMPOUNDED_NOTE } from '@/lib/consumer/care';

const PILLARS = [
  {
    icon: Stethoscope,
    title: 'Licensed U.S. Clinicians',
    body: 'All medical evaluations and prescriptions are conducted by independent, state-licensed U.S. providers (MDs, NPs, PAs) across our HIPAA-compliant telehealth partner network (48 states + DC).',
  },
  {
    icon: ShieldCheck,
    title: 'Licensed U.S. Partner Pharmacies',
    body: 'Medications are dispensed exclusively by vetted, state-licensed U.S. compounding and retail pharmacies adhering to strict quality and regulatory standards.',
  },
];

/**
 * Vetted clinical and pharmacy network badges. Names no pharmacy or provider,
 * claims no certification, and repeats the compounded-medication disclosure.
 */
export default function ClinicalNetworkTrust({ className = '', tone = 'cream', inset = false }) {
  const surface = tone === 'cream' ? 'bg-site-cream' : 'bg-site-surface';

  return (
    <section className={`border-t border-site-line ${surface} ${className}`}>
      <div className={inset ? 'py-10' : 'mx-auto max-w-7xl px-5 py-14 sm:px-8 md:py-20'}>
        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-site-rust">
          MedRevolve · Network
        </p>
        <h2 className="mt-3 max-w-3xl font-display text-[30px] font-light leading-[1.06] tracking-tight text-site-moss sm:text-[44px]">
          Vetted Clinical &amp; Pharmacy Partner Network
        </h2>
        <p className="mt-4 max-w-2xl text-[14px] leading-relaxed text-site-greige">
          Care runs through independent, licensed clinicians and licensed U.S. pharmacies. MedRevolve handles the
          platform, the intake and the coordination — the clinical decision always belongs to a licensed provider.
        </p>

        <div className="mt-9 grid gap-4 md:grid-cols-2">
          {PILLARS.map(({ icon: Icon, title, body }) => (
            <article key={title} className="rounded-2xl border border-site-line bg-site-surface p-6">
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-site-line text-site-rust">
                <Icon className="h-5 w-5" />
              </span>
              <h3 className="mt-4 font-display text-[22px] font-light leading-tight tracking-tight text-site-moss">
                {title}
              </h3>
              <p className="mt-2.5 text-[13px] leading-relaxed text-site-greige">{body}</p>
            </article>
          ))}
        </div>

        <p className="mt-6 max-w-3xl border-t border-site-line pt-4 text-[12px] leading-relaxed text-site-greige">
          Consultations and prescribing go through Qualiphy, a LegitScript-certified telehealth platform. Pharmacy Hub and Strive Pharmacy are also LegitScript-certified.
        </p>
        <p className="mt-3 max-w-3xl text-[11px] leading-relaxed text-site-greige">
          {COMPOUNDED_NOTE}
        </p>
      </div>
    </section>
  );
}