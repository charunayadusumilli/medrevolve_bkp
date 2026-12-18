import React from 'react';
import { PRIORITY_STYLE, STATUS_LABEL, targetState } from '@/lib/contact/channels';

export default function ConversationList({ conversations, selectedId, onSelect }) {
  if (conversations === null) return <div className="h-40 animate-pulse" />;
  if (conversations.length === 0) {
    return <p className="py-6 text-[12.5px] text-site-greige">No conversations in this view.</p>;
  }

  return (
    <ul className="divide-y divide-site-line border-y border-site-line">
      {conversations.map((c) => {
        const target = targetState(c);
        return (
          <li key={c.id}>
            <button
              type="button"
              onClick={() => onSelect(c)}
              aria-current={selectedId === c.id}
              className={`w-full px-1 py-3 text-left transition-colors hover:bg-site-surface ${selectedId === c.id ? 'bg-site-surface' : ''}`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[10px] font-semibold tracking-[0.14em] text-site-rust">{c.reference || 'CC'}</span>
                <span className={`rounded-full border px-2 py-0.5 text-[9.5px] font-semibold uppercase tracking-wide ${PRIORITY_STYLE[c.priority] || PRIORITY_STYLE.routine}`}>
                  {String(c.priority || 'routine').replace('_', ' ')}
                </span>
              </div>
              <p className="mt-1 text-[13px] font-medium text-site-moss">{c.topic || c.category || 'Conversation'}</p>
              <p className="text-[11.5px] text-site-greige">
                {c.persona} · {String(c.channel || '').replace('_', ' ')} · {STATUS_LABEL[c.status] || c.status}
              </p>
              <p className={`mt-1 text-[10.5px] ${target.over ? 'font-semibold text-red-700' : 'text-site-greige'}`}>{target.text}</p>
              {c.consent_status === 'revoked' && (
                <p className="mt-1 text-[10.5px] font-semibold uppercase tracking-wide text-red-700">Opted out</p>
              )}
            </button>
          </li>
        );
      })}
    </ul>
  );
}