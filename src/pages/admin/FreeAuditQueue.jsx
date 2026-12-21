import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import RequireAuth from '@/components/auth/RequireAuth';
import { logAudit } from '@/lib/audit';

const STATUSES = ['new', 'validating', 'audit', 'report', 'contract', 'closed'];
const money = (n) => '$' + Number(n || 0).toLocaleString('en-US');
const rowsOf = (r) => (Array.isArray(r) ? r : r?.items || []);

function Inner() {
  const [leads, setLeads] = useState(null);
  const [filter, setFilter] = useState('all');
  const [showTest, setShowTest] = useState(false);
  const [selected, setSelected] = useState(null);
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      const r = await base44.entities.FreeAuditLead.list({ sort: '-created_date', limit: 200 });
      setLeads(rowsOf(r));
    } catch (e) { setError(e?.message || 'Could not load the free audit queue. Admin access is required.'); setLeads([]); }
  }, []);
  useEffect(() => { load(); }, [load]);

  async function setStatus(lead, status) {
    await base44.entities.FreeAuditLead.update(lead.id, { status });
    try { await logAudit({ action: 'update', targetType: 'FreeAuditLead', targetId: lead.id, summary: 'Free audit lead status → ' + status }); } catch { /* audit log is best-effort */ }
    if (selected?.id === lead.id) setSelected({ ...lead, status });
    load();
  }
  async function saveNotes() {
    if (!selected) return;
    await base44.entities.FreeAuditLead.update(selected.id, { admin_notes: notes });
    setSelected({ ...selected, admin_notes: notes });
    load();
  }
  async function openUpload(lead) {
    try {
      const res = await base44.integrations.Core.CreateFileSignedUrl({ file_uri: lead.redacted_upload_file_uri });
      if (res?.signed_url) window.open(res.signed_url, '_blank', 'noopener,noreferrer');
    } catch { setError('Could not create a signed link for the redacted upload.'); }
  }

  const visible = (leads || []).filter((l) => (showTest || !l.is_test) && (filter === 'all' || l.status === filter));
  const counts = STATUSES.map((s) => [s, (leads || []).filter((l) => !l.is_test && l.status === s).length]);

  return (
    <div className="min-h-screen bg-site-cream">
      <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-site-rust">Admin only · medrevolveb2b.com/free-audit</p>
        <h1 className="mt-3 font-display text-[34px] font-light leading-tight tracking-tight text-site-moss sm:text-[44px]">Free audit queue</h1>
        <p className="mt-2 max-w-3xl text-[14px] leading-relaxed text-site-greige">$999 audit, $0 until January 1, 2027. Every completed lead passed a $1 manual-capture authorization hold that was cancelled immediately — never captured, not a charge. Move leads new → validating → audit → report → contract → closed. Entity, EIN and license fields are status/type only.</p>
        <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2">
          <button type="button" onClick={() => setFilter('all')} className={'border-b pb-0.5 text-[12px] font-semibold ' + (filter === 'all' ? 'border-site-rust text-site-moss' : 'border-transparent text-site-greige')}>All</button>
          {counts.map(([s, n]) => (<button key={s} type="button" onClick={() => setFilter(s)} className={'border-b pb-0.5 text-[12px] font-semibold capitalize ' + (filter === s ? 'border-site-rust text-site-moss' : 'border-transparent text-site-greige')}>{s} ({n})</button>))}
          <label className="flex items-center gap-2 text-[12px] text-site-greige"><input type="checkbox" checked={showTest} onChange={(e) => setShowTest(e.target.checked)} /> Show test leads</label>
          <Link to="/free-audit" className="ml-auto text-[12px] font-semibold text-site-moss underline underline-offset-4">Public /free-audit page</Link>
        </div>
        {error ? <p role="alert" className="mt-5 border-l-2 border-red-600 pl-3 text-[13px] text-red-700">{error}</p> : null}
        {leads === null ? <p className="mt-8 text-[14px] text-site-greige">Loading queue…</p> : visible.length === 0 ? <p className="mt-8 border border-site-line bg-site-surface p-6 text-[14px] text-site-greige">No free audit leads in this view yet.</p> : (
          <div className="mt-6 divide-y divide-site-line border-y border-site-line">
            {visible.map((lead) => (
              <div key={lead.id} className="grid gap-3 py-4 md:grid-cols-[1.4fr_1fr_auto] md:items-center">
                <button type="button" className="text-left" onClick={() => { setSelected(lead); setNotes(lead.admin_notes || ''); }}>
                  <span className="block text-[15px] font-semibold text-site-moss">{lead.business_name}{lead.is_test ? ' · TEST' : ''}</span>
                  <span className="mt-0.5 block text-[12px] text-site-greige">{lead.contact_name} · {lead.email} · {lead.phone}</span>
                  <span className="mt-0.5 block text-[12px] text-site-greige">Included: {(lead.services_included || []).join(', ') || 'none'} · Estimate {money(lead.estimated_services_total_usd)} · Hold: {lead.authorization_status}{lead.card_last4 ? ' · ' + (lead.card_brand || 'card') + ' •••• ' + lead.card_last4 : ''}</span>
                </button>
                <span className="text-[12px] text-site-greige">{lead.created_date ? new Date(lead.created_date).toLocaleString('en-US', { timeZone: 'America/New_York' }) : ''} ET · {lead.stripe_mode || ''}</span>
                <select aria-label={'Status for ' + lead.business_name} value={lead.status} onChange={(e) => setStatus(lead, e.target.value)} className="rounded-lg border border-site-line bg-white px-3 py-2.5 text-[13px] font-semibold capitalize text-site-moss">{STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}</select>
              </div>
            ))}
          </div>
        )}
        {selected ? (
          <section className="mt-8 border border-site-line bg-site-surface p-5 sm:p-7">
            <div className="flex flex-wrap items-start justify-between gap-3"><h2 className="font-display text-[26px] text-site-moss">{selected.business_name}</h2><button type="button" onClick={() => setSelected(null)} className="text-[13px] font-semibold text-site-moss underline underline-offset-4">Close</button></div>
            <dl className="mt-5 grid gap-x-8 gap-y-3 text-[13px] leading-relaxed sm:grid-cols-2">
              {[['Contact', selected.contact_name + ' · ' + selected.email + ' · ' + selected.phone], ['Website / type / state', [selected.website, selected.business_type, selected.state].filter(Boolean).join(' · ')], ['Entity status', selected.entity_status], ['LLC formation interest', [selected.llc_formation_interest, selected.formation_state].filter(Boolean).join(' · ')], ['EIN status (no number stored)', selected.ein_status], ['Ownership type', selected.ownership_structure], ['License types', (selected.license_types || []).join(', ') || '—'], ['Payment processor', selected.payment_processor], ['Monthly volume', selected.monthly_volume_range], ['Processing fees', selected.processing_fees || '—'], ['Customers', selected.customer_count_range], ['Average ticket', selected.average_ticket_range], ['Current tools', selected.current_tools || '—'], ['Services included', (selected.services_included || []).join(', ') || 'none'], ['Services skipped', (selected.services_skipped || []).join(', ') || 'none'], ['Marketing channels', (selected.marketing_channels || []).join(', ') || '—'], ['Optional $4,999 package', selected.optional_package_decision], ['Estimated included total', money(selected.estimated_services_total_usd) + ' (not a charge; contract required)'], ['Timeline', selected.timeline || '—'], ['Authorization', selected.authorization_status + (selected.authorization_cancelled_at ? ' · cancelled ' + selected.authorization_cancelled_at : '')], ['Stripe mode / customer / intent', [selected.stripe_mode, selected.stripe_customer_id, selected.stripe_payment_intent_id].filter(Boolean).join(' · ')], ['Emails', 'confirmation ' + (selected.confirmation_email_sent ? 'sent' : 'not sent') + ' · admin alert ' + (selected.admin_alert_sent ? 'sent' : 'not sent')]].map(([k, v]) => (<div key={k}><dt className="font-semibold text-site-moss">{k}</dt><dd className="text-site-greige">{v || '—'}</dd></div>))}
              <div className="sm:col-span-2"><dt className="font-semibold text-site-moss">Goals</dt><dd className="whitespace-pre-wrap text-site-greige">{selected.goals || '—'}</dd></div>
            </dl>
            {selected.redacted_upload_file_uri ? <button type="button" onClick={() => openUpload(selected)} className="mt-5 rounded-lg border border-site-line bg-white px-4 py-2.5 text-[13px] font-semibold text-site-moss">Open redacted upload{selected.redacted_upload_file_name ? ': ' + selected.redacted_upload_file_name : ''}</button> : null}
            <label className="mt-6 block text-[13px] font-semibold text-site-moss">Admin notes<textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} className="mt-1.5 w-full rounded-lg border border-site-line bg-white px-3.5 py-3 text-[14px] font-normal text-site-moss" /></label>
            <button type="button" onClick={saveNotes} className="mt-3 rounded-lg bg-site-rust px-5 py-3 text-[13px] font-semibold text-site-cream">Save notes</button>
          </section>
        ) : null}
      </div>
    </div>
  );
}

export default function FreeAuditQueue() {
  return (<RequireAuth portalName="Free audit queue" requiredRole="admin"><Inner /></RequireAuth>);
}
