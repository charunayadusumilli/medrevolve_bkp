import React from 'react';

// Exactly what the RUO Safeguard Audit delivers. No claims beyond these, and no
// turnaround time: the audit is completed quickly and delivered by email.
export const RUO_DELIVERABLES = [
  'Compliance claims & disclaimers review',
  'Processor / banking review',
  'Shutdown-prevention review',
  'Entity & documents review',
  'Pricing review',
  'Ranked corrections with plug-ins verified',
];

export const RUO_NO_GUARANTEE =
  'No legal guarantee. This is an audit and review, not legal advice, and not a guarantee of compliance, processor or banking approval, or that a shutdown will not occur.';

/** Prominent "What you get" list for the RUO Safeguard Audit. */
export default function RuoWhatYouGet({ className = '' }) {
  return (
    <div className={`rounded-lg border border-site-line bg-site-surface p-4 ${className}`}>
      <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-site-rust">
        What you get — RUO Safeguard Audit
      </p>
      <ul className="mt-2.5 space-y-1.5">
        {RUO_DELIVERABLES.map((item, i) => (
          <li key={item} className="flex gap-2.5 text-[13px] leading-relaxed text-site-greige">
            <span className="mt-0.5 shrink-0 font-mono text-[11px] font-semibold text-site-rust">
              {String(i + 1).padStart(2, '0')}
            </span>
            <span>{item}</span>
          </li>
        ))}
      </ul>
      <p className="mt-3 border-t border-site-line pt-2.5 text-[12px] leading-relaxed text-site-greige">
        {RUO_NO_GUARANTEE}
      </p>
    </div>
  );
}