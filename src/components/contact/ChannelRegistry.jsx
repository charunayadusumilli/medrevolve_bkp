import React, { useState } from 'react';
import { CHANNEL_STATUS_COPY } from '@/lib/contact/channels';

const STATUSES = ['configured', 'pending_configuration', 'disabled'];

export default function ChannelRegistry({ channels, onUpdate, busy }) {
  const [draft, setDraft] = useState({});

  const setDraftFor = (id, patch) => setDraft((d) => ({ ...d, [id]: { ...(d[id] || {}), ...patch } }));

  return (
    <div>
      <p className="max-w-2xl text-[12px] leading-relaxed text-site-greige">
        A channel may only be marked live when the number, mailbox or vendor connection actually exists and any health
        data path has a signed BAA. Credentials and numbers are never stored on this record.
      </p>

      <ul className="mt-4 border-t border-site-line">
        {channels === null && <li className="h-24 animate-pulse" />}
        {channels?.map((c) => {
          const d = draft[c.id] || {};
          const nextStatus = d.status || c.status;
          const nextNote = d.requirement_note ?? c.requirement_note ?? '';
          return (
            <li key={c.id} className="border-b border-site-line py-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <p className="text-[13.5px] font-medium text-site-moss">{c.label}</p>
                  <p className="text-[11px] text-site-greige">
                    {(c.ecosystem_roles || []).join(' · ')}
                    {c.carries_health_data ? ' · may carry clinical content' : ' · administrative only'}
                    {c.baa_required ? ' · BAA required' : ''}
                  </p>
                </div>
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                    c.status === 'configured' ? 'border-emerald-300 bg-emerald-50 text-emerald-900' : 'border-amber-300 bg-amber-50 text-amber-900'
                  }`}
                >
                  {CHANNEL_STATUS_COPY[c.status] || c.status}
                </span>
              </div>

              <div className="mt-2 grid gap-2 sm:grid-cols-[150px_1fr_auto]">
                <select
                  value={nextStatus}
                  onChange={(e) => setDraftFor(c.id, { status: e.target.value })}
                  className="border-b border-site-line bg-transparent py-1 text-[12px] text-site-moss outline-none focus:border-site-rust"
                >
                  {STATUSES.map((s) => <option key={s} value={s}>{CHANNEL_STATUS_COPY[s]}</option>)}
                </select>
                <input
                  value={nextNote}
                  onChange={(e) => setDraftFor(c.id, { requirement_note: e.target.value })}
                  placeholder="What exists now, or what is still missing"
                  className="border-b border-site-line bg-transparent py-1 text-[12px] text-site-moss outline-none focus:border-site-rust"
                />
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => onUpdate({
                    channel_key: c.channel_key,
                    status: nextStatus,
                    requirement_note: nextNote,
                    confirm_live: nextStatus === 'configured' ? true : undefined,
                  })}
                  className="text-[11.5px] font-semibold text-site-moss underline underline-offset-4 disabled:opacity-40"
                >
                  Save
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}