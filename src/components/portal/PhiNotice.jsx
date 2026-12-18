import React from 'react';
import { ShieldAlert } from 'lucide-react';

/**
 * PHI egress warning. Every portal screen that touches a patient shows this,
 * because the thing that leaks PHI is usually a note field, an email or a chat.
 */
export default function PhiNotice({ compact = false }) {
  return (
    <div
      role="note"
      className={`flex gap-3 rounded-2xl border border-amber-300/70 bg-amber-50 text-amber-900 ${compact ? 'px-4 py-3' : 'px-5 py-4'}`}
    >
      <ShieldAlert className="mt-0.5 h-4 w-4 flex-shrink-0" aria-hidden="true" />
      <p className={`${compact ? 'text-[11.5px]' : 'text-[12.5px]'} leading-relaxed`}>
        <span className="font-semibold">Workflow status only.</span> Do not paste patient names, diagnoses, lab values
        or records into notes, email, chat, analytics or spreadsheets. PHI belongs in the clinical system of record
        that is covered by the signed BAA.
      </p>
    </div>
  );
}