import React, { useState } from 'react';
import { QUEUE_LABEL, STATUS_LABEL, targetState } from '@/lib/contact/channels';

const STATUSES = ['new', 'triaged', 'assigned', 'waiting_on_contact', 'escalated', 'resolved', 'closed'];

export default function ConversationPanel({ conversation, events, onAction, busy }) {
  const [assignee, setAssignee] = useState('');
  const [note, setNote] = useState('');
  const [callback, setCallback] = useState('');
  const [target, setTarget] = useState({ sla_target: conversation.sla_target || '', escalation_minutes: conversation.escalation_minutes || '' });
  const state = targetState(conversation);

  const act = (verb, value, extra = {}) => onAction({ verb, value, ...extra });

  return (
    <div className="border-t border-site-line pt-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <p className="font-mono text-[10px] font-semibold tracking-[0.16em] text-site-rust">{conversation.reference}</p>
          <h2 className="mt-1 font-display text-[22px] font-light tracking-tight text-site-moss">
            {conversation.topic || conversation.category}
          </h2>
        </div>
        <span className={`text-[11px] font-semibold ${state.over ? 'text-red-700' : 'text-site-greige'}`}>{state.text}</span>
      </div>

      <dl className="mt-3 grid gap-2 border-y border-site-line py-3 text-[11.5px] sm:grid-cols-3">
        <div><dt className="text-site-greige">Persona</dt><dd className="text-site-moss">{conversation.persona}</dd></div>
        <div><dt className="text-site-greige">Channel</dt><dd className="text-site-moss">{String(conversation.channel || '').replace('_', ' ')}</dd></div>
        <div><dt className="text-site-greige">Queue</dt><dd className="text-site-moss">{QUEUE_LABEL[conversation.queue] || conversation.queue}</dd></div>
        <div><dt className="text-site-greige">Status</dt><dd className="text-site-moss">{STATUS_LABEL[conversation.status] || conversation.status}</dd></div>
        <div><dt className="text-site-greige">Consent</dt><dd className="text-site-moss">{conversation.consent_status}</dd></div>
        <div><dt className="text-site-greige">Transcript access</dt><dd className="text-site-moss">{String(conversation.transcript_access || '').replace('_', ' ')}</dd></div>
        <div><dt className="text-site-greige">Contact</dt><dd className="text-site-moss">{conversation.contact_name || '—'} {conversation.contact_email ? `· ${conversation.contact_email}` : ''}</dd></div>
        <div><dt className="text-site-greige">State</dt><dd className="text-site-moss">{conversation.state || '—'}</dd></div>
        <div><dt className="text-site-greige">Callback</dt><dd className="text-site-moss">{conversation.callback_at ? new Date(conversation.callback_at).toLocaleString() : 'None'}</dd></div>
      </dl>

      <h3 className="mt-5 text-[11px] font-semibold uppercase tracking-[0.14em] text-site-greige">Timeline</h3>
      <ol className="mt-2 border-t border-site-line">
        {events === null && <li className="h-16 animate-pulse" />}
        {events?.length === 0 && <li className="py-3 text-[12px] text-site-greige">No entries yet.</li>}
        {events?.map((e) => (
          <li key={e.id} className="border-b border-site-line py-2.5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <span className="text-[10.5px] font-semibold uppercase tracking-wide text-site-rust">{String(e.kind).replace('_', ' ')}</span>
              <span className="text-[10.5px] text-site-greige">
                {e.actor_email || e.actor_role} · {new Date(e.created_date).toLocaleString()}
              </span>
            </div>
            <p className="mt-1 whitespace-pre-wrap text-[12.5px] leading-relaxed text-site-moss">{e.body}</p>
            {e.phi_safe === false && (
              <p className="mt-1 text-[10.5px] font-semibold text-amber-900">Withheld from a non-secure channel</p>
            )}
          </li>
        ))}
      </ol>

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <label className="flex items-center gap-2 text-[11.5px] text-site-greige">
          Status
          <select
            value={conversation.status}
            onChange={(e) => act('status', e.target.value)}
            disabled={busy}
            className="border-b border-site-line bg-transparent py-1 text-[12px] text-site-moss outline-none focus:border-site-rust"
          >
            {STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
          </select>
        </label>

        <label className="flex items-center gap-2 text-[11.5px] text-site-greige">
          Transcript
          <select
            value={conversation.transcript_access || 'admin_only'}
            onChange={(e) => act('transcript_access', e.target.value)}
            disabled={busy}
            className="border-b border-site-line bg-transparent py-1 text-[12px] text-site-moss outline-none focus:border-site-rust"
          >
            <option value="admin_only">Admin only</option>
            <option value="care_team">Care team</option>
            <option value="requester">Requester</option>
          </select>
        </label>

        <label className="flex items-center gap-2 text-[11.5px] text-site-greige">
          Assign
          <input
            value={assignee}
            onChange={(e) => setAssignee(e.target.value)}
            placeholder="team member"
            className="w-36 border-b border-site-line bg-transparent py-1 text-[12px] text-site-moss outline-none focus:border-site-rust"
          />
          <button type="button" onClick={() => act('assign', assignee)} disabled={busy || !assignee} className="text-[11px] font-semibold text-site-moss underline underline-offset-4 disabled:opacity-40">
            Save
          </button>
        </label>

        <label className="flex items-center gap-2 text-[11.5px] text-site-greige">
          Callback
          <input
            type="datetime-local"
            value={callback}
            onChange={(e) => setCallback(e.target.value)}
            className="border-b border-site-line bg-transparent py-1 text-[12px] text-site-moss outline-none focus:border-site-rust"
          />
          <button
            type="button"
            onClick={() => act('callback', new Date(callback).toISOString())}
            disabled={busy || !callback}
            className="text-[11px] font-semibold text-site-moss underline underline-offset-4 disabled:opacity-40"
          >
            Set
          </button>
        </label>

        <label className="flex items-center gap-2 text-[11.5px] text-site-greige">
          Internal target
          <input
            value={target.sla_target}
            onChange={(e) => setTarget((t) => ({ ...t, sla_target: e.target.value }))}
            placeholder="2 business days"
            className="w-32 border-b border-site-line bg-transparent py-1 text-[12px] text-site-moss outline-none focus:border-site-rust"
          />
          <input
            value={target.escalation_minutes}
            onChange={(e) => setTarget((t) => ({ ...t, escalation_minutes: e.target.value }))}
            placeholder="min"
            className="w-14 border-b border-site-line bg-transparent py-1 text-[12px] text-site-moss outline-none focus:border-site-rust"
          />
          <button type="button" onClick={() => act('sla', null, target)} disabled={busy} className="text-[11px] font-semibold text-site-moss underline underline-offset-4">
            Save
          </button>
        </label>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-site-line pt-4">
        <button type="button" onClick={() => act('escalate', 'Escalated to the clinical path.')} disabled={busy} className="rounded-full border border-red-300 bg-red-50 px-4 py-2 text-[11.5px] font-semibold text-red-800">
          Escalate to clinical
        </button>
        <button type="button" onClick={() => act('consent', 'revoked')} disabled={busy} className="rounded-full border border-site-line px-4 py-2 text-[11.5px] font-semibold text-site-moss">
          Record opt-out
        </button>
        <button type="button" onClick={() => act('consent', 'granted')} disabled={busy} className="rounded-full border border-site-line px-4 py-2 text-[11.5px] font-semibold text-site-moss">
          Record consent
        </button>
      </div>

      <div className="mt-4 flex items-end gap-2">
        <label className="flex-1">
          <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-site-greige">Internal note (no health detail)</span>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={2}
            className="mt-1 w-full border-b border-site-line bg-transparent py-2 text-[12.5px] text-site-moss outline-none focus:border-site-rust"
          />
        </label>
        <button
          type="button"
          onClick={() => { act('note', note); setNote(''); }}
          disabled={busy || !note.trim()}
          className="rounded-full bg-site-moss px-4 py-2 text-[11.5px] font-semibold text-site-cream disabled:opacity-40"
        >
          Add
        </button>
      </div>
    </div>
  );
}