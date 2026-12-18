import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import RequireAuth from '@/components/auth/RequireAuth';
import PhiNotice from '@/components/portal/PhiNotice';
import ConversationList from '@/components/contact/ConversationList';
import ConversationPanel from '@/components/contact/ConversationPanel';
import ChannelRegistry from '@/components/contact/ChannelRegistry';
import { logAudit } from '@/lib/audit';

const PERSONAS = ['all', 'patient', 'provider', 'clinic', 'pharmacy_vendor', 'investor_media', 'general'];
const OPEN = ['new', 'triaged', 'assigned', 'waiting_on_contact', 'escalated'];

function Inner() {
  const [view, setView] = useState('inbox');
  const [conversations, setConversations] = useState(null);
  const [channels, setChannels] = useState(null);
  const [selected, setSelected] = useState(null);
  const [events, setEvents] = useState(null);
  const [persona, setPersona] = useState('all');
  const [openOnly, setOpenOnly] = useState(true);
  const [busy, setBusy] = useState(false);

  const loadConversations = async () => {
    const page = await base44.entities.Conversation.list({ sort: '-created_date', limit: 50 });
    setConversations(page.items || []);
  };

  const loadChannels = async () => {
    const page = await base44.entities.ContactChannel.list({ sort: 'display_order', limit: 20 });
    setChannels(page.items || []);
  };

  useEffect(() => {
    loadConversations();
    loadChannels();
  }, []);

  useEffect(() => {
    if (!selected) return;
    setEvents(null);
    (async () => {
      const page = await base44.entities.ConversationEvent.filter(
        { conversation_id: selected.id },
        { sort: 'created_date', limit: 60 },
      );
      setEvents(page.items || []);
    })();
  }, [selected]);

  const action = async (payload) => {
    if (!selected) return;
    setBusy(true);
    try {
      const res = await base44.functions.invoke('contactCenter', {
        action: 'agent_action',
        conversation_id: selected.id,
        ...payload,
      });
      setSelected(res.data.conversation);
      const page = await base44.entities.ConversationEvent.filter(
        { conversation_id: selected.id },
        { sort: 'created_date', limit: 60 },
      );
      setEvents(page.items || []);
      await loadConversations();
      await logAudit({
        action: payload.verb === 'escalate' ? 'access_change' : 'update',
        targetType: 'Conversation',
        targetId: selected.id,
        summary: `Contact center: ${payload.verb}`,
      });
    } finally {
      setBusy(false);
    }
  };

  const updateChannel = async (payload) => {
    setBusy(true);
    try {
      await base44.functions.invoke('contactCenter', { action: 'channel_update', ...payload });
      await loadChannels();
      await logAudit({
        action: 'access_change',
        targetType: 'ContactChannel',
        targetId: payload.channel_key,
        summary: `Channel ${payload.channel_key} set to ${payload.status}`,
      });
    } finally {
      setBusy(false);
    }
  };

  const visible = (conversations || []).filter((c) => {
    if (persona !== 'all' && c.persona !== persona) return false;
    if (openOnly && !OPEN.includes(c.status)) return false;
    return true;
  });

  return (
    <div className="min-h-screen bg-site-cream">
      <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-site-rust">Contact center</p>
        <h1 className="mt-3 font-display text-[34px] font-light leading-tight tracking-tight text-site-moss sm:text-[44px]">
          One inbox for every channel
        </h1>
        <p className="mt-2 max-w-2xl text-[14px] leading-relaxed text-site-greige">
          Persona, category and state routing with a human handoff. Triage is deterministic; no clinical text leaves
          the platform for classification.
        </p>

        <div className="mt-6"><PhiNotice /></div>

        <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2">
          {['inbox', 'channels'].map((v) => (
            <button
              key={v}
              type="button"
              aria-pressed={view === v}
              onClick={() => setView(v)}
              className={`border-b pb-0.5 text-[12.5px] transition-colors ${
                view === v ? 'border-site-rust font-semibold text-site-moss' : 'border-transparent text-site-greige hover:text-site-moss'
              }`}
            >
              {v === 'inbox' ? 'Unified inbox' : 'Channel registry'}
            </button>
          ))}
          <Link to="/admin/queries" className="ml-auto text-[12px] font-semibold text-site-moss underline underline-offset-4">
            Query queues
          </Link>
          <Link to="/founder" className="text-[12px] font-semibold text-site-moss underline underline-offset-4">
            Founder console
          </Link>
        </div>

        {view === 'channels' ? (
          <div className="mt-6">
            <ChannelRegistry channels={channels} onUpdate={updateChannel} busy={busy} />
          </div>
        ) : (
          <div className="mt-6 grid gap-6 lg:grid-cols-[340px_1fr]">
            <div>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                {PERSONAS.map((p) => (
                  <button
                    key={p}
                    type="button"
                    aria-pressed={persona === p}
                    onClick={() => setPersona(p)}
                    className={`border-b pb-0.5 text-[11px] transition-colors ${
                      persona === p ? 'border-site-rust font-semibold text-site-moss' : 'border-transparent text-site-greige hover:text-site-moss'
                    }`}
                  >
                    {p === 'all' ? 'All' : p.replace('_', ' ')}
                  </button>
                ))}
                <label className="ml-auto flex items-center gap-1.5 text-[11px] text-site-greige">
                  <input type="checkbox" checked={openOnly} onChange={(e) => setOpenOnly(e.target.checked)} className="h-3.5 w-3.5 accent-site-rust" />
                  Open only
                </label>
              </div>
              <div className="mt-3">
                <ConversationList
                  conversations={conversations === null ? null : visible}
                  selectedId={selected?.id}
                  onSelect={setSelected}
                />
              </div>
            </div>

            <div>
              {selected ? (
                <ConversationPanel conversation={selected} events={events} onAction={action} busy={busy} />
              ) : (
                <p className="border-t border-site-line pt-5 text-[12.5px] text-site-greige">
                  Pick a conversation to see its timeline, consent status and escalation controls.
                </p>
              )}
            </div>
          </div>
        )}

        <p className="mt-8 text-[11px] leading-relaxed text-site-greige">
          Targets and timers on this screen are internal. Nothing here is published to a visitor as a guaranteed
          response time.
        </p>
      </div>
    </div>
  );
}

export default function ContactCenter() {
  return (
    <RequireAuth portalName="Contact center" requiredRole="admin">
      <Inner />
    </RequireAuth>
  );
}