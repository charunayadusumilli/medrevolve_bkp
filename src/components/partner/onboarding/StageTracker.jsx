import React from 'react';
import { STAGES, STAGE_INDEX } from '@/lib/partner/roles';

export default function StageTracker({ stage, status }) {
  const current = STAGE_INDEX[stage] ?? 0;
  const blocked = status === 'declined' || status === 'needs_information';

  return (
    <div>
      <ol className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {STAGES.map((s, i) => {
          const done = i < current;
          const active = i === current;
          return (
            <li key={s.key} className={`border-t pt-3 ${done || active ? 'border-site-rust' : 'border-site-line'}`}>
              <span className={`font-mono text-[10px] font-semibold tracking-[0.16em] ${done || active ? 'text-site-rust' : 'text-site-greige'}`}>
                {String(i + 1).padStart(2, '0')}
              </span>
              <p className={`mt-1 text-[12.5px] leading-tight ${active ? 'font-semibold text-site-moss' : done ? 'text-site-moss' : 'text-site-greige'}`}>
                {s.label}
              </p>
            </li>
          );
        })}
      </ol>
      {blocked && (
        <p className="mt-4 border-l-2 border-amber-500 bg-amber-50 p-3 text-[12.5px] leading-relaxed text-amber-900">
          {status === 'declined'
            ? 'This application was declined. The reason is below, and the partner team can reopen it.'
            : 'More information is needed before review can continue. The open items are listed below.'}
        </p>
      )}
    </div>
  );
}