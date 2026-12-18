import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import RequireAuth from '@/components/auth/RequireAuth';
import PhiNotice from '@/components/portal/PhiNotice';
import StageTracker from '@/components/partner/onboarding/StageTracker';
import { PARTNER_ROLES, DOC_STATUS_COPY, AGREEMENT_STATUS_COPY, STATUS_COPY } from '@/lib/partner/roles';
import { logAudit } from '@/lib/audit';

const FILTERS = ['all', 'submitted', 'in_review', 'needs_information', 'approved', 'declined'];

function Inner() {
  const [apps, setApps] = useState(null);
  const [selected, setSelected] = useState(null);
  const [docs, setDocs] = useState([]);
  const [agreements, setAgreements] = useState([]);
  const [filter, setFilter] = useState('submitted');
  const [reason, setReason] = useState('');
  const [esignRef, setEsignRef] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  const loadApps = async () => {
    const page = await base44.entities.PartnerApplication.list({ sort: '-created_date', limit: 50 });
    setApps(page.items || []);
  };

  const loadDetail = async (app) => {
    const [d, a] = await Promise.all([
      base44.entities.PartnerDocument.filter({ application_id: app.id }, { sort: '-created_date', limit: 50 }),
      base44.entities.PartnerAgreement.filter({ application_id: app.id }, { limit: 20 }),
    ]);
    setDocs(d.items || []);
    setAgreements(a.items || []);
  };

  useEffect(() => { loadApps(); }, []);

  useEffect(() => {
    if (selected) loadDetail(selected);
  }, [selected]);

  const invoke = async (payload, audit) => {
    setBusy(true);
    setMessage('');
    try {
      const res = await base44.functions.invoke('partnerOnboarding', payload);
      if (audit) await logAudit(audit);
      if (res.data?.application) setSelected(res.data.application);
      await loadApps();
      if (selected) await loadDetail(selected);
      setMessage('Saved.');
    } catch (err) {
      setMessage(err?.response?.data?.error || 'That action failed.');
    } finally {
      setBusy(false);
    }
  };

  const reviewDoc = (doc, status) =>
    invoke(
      { action: 'verify_document', document_id: doc.id, status },
      { action: 'approval_decision', targetType: 'PartnerDocument', targetId: doc.id, summary: `Partner document ${status}` },
    );

  const uploadAndVerifyAgreement = async (type, file) => {
    if (!file) return;
    setBusy(true);
    setMessage('');
    try {
      const { file_uri } = await base44.integrations.Core.UploadPrivateFile({ file });
      await invoke(
        { action: 'verify_agreement', application_id: selected.id, agreement_type: type, verification_method: 'admin_verified_upload', file_uri },
        { action: 'approval_decision', targetType: 'PartnerAgreement', targetId: selected.id, summary: `Agreement ${type} verified from a signed copy` },
      );
    } catch {
      setMessage('Upload failed.');
      setBusy(false);
    }
  };

  const decide = (decision) =>
    invoke(
      { action: 'decide', application_id: selected.id, decision, reason },
      { action: 'approval_decision', targetType: 'PartnerApplication', targetId: selected.id, summary: `Partner application ${decision}` },
    );

  const visible = (apps || []).filter((a) => filter === 'all' || a.status === filter);
  const config = selected ? PARTNER_ROLES[selected.partner_role] : null;

  return (
    <div className="min-h-screen bg-site-cream">
      <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-site-rust">Partner review</p>
        <h1 className="mt-3 font-display text-[34px] font-light leading-tight tracking-tight text-site-moss sm:text-[44px]">
          Applications, credentials and agreements
        </h1>
        <p className="mt-2 max-w-2xl text-[14px] leading-relaxed text-site-greige">
          Admin only. Approving is blocked until every required document and agreement is verified and current.
        </p>

        <div className="mt-6"><PhiNotice /></div>

        <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2">
          {FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              aria-pressed={filter === f}
              onClick={() => setFilter(f)}
              className={`border-b pb-0.5 text-[12px] ${filter === f ? 'border-site-rust font-semibold text-site-moss' : 'border-transparent text-site-greige hover:text-site-moss'}`}
            >
              {f === 'all' ? 'All' : STATUS_COPY[f] || f}
            </button>
          ))}
          <button
            type="button"
            disabled={busy}
            onClick={() => invoke({ action: 'recheck_expiry' }, { action: 'update', targetType: 'PartnerApplication', targetId: 'bulk', summary: 'Expiry recheck run' })}
            className="ml-auto text-[12px] font-semibold text-site-moss underline underline-offset-4"
          >
            Recheck expiry
          </button>
          <Link to="/contact-center" className="text-[12px] font-semibold text-site-moss underline underline-offset-4">Contact center</Link>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[320px_1fr]">
          <div>
            <ul className="divide-y divide-site-line border-y border-site-line">
              {apps === null && <li className="h-32 animate-pulse" />}
              {apps && visible.length === 0 && <li className="py-4 text-[12.5px] text-site-greige">Nothing in this view.</li>}
              {visible.map((a) => (
                <li key={a.id}>
                  <button
                    type="button"
                    onClick={() => setSelected(a)}
                    className={`w-full py-3 text-left hover:bg-site-surface ${selected?.id === a.id ? 'bg-site-surface' : ''}`}
                  >
                    <p className="text-[13px] font-medium text-site-moss">{a.legal_entity_name || a.applicant_email}</p>
                    <p className="text-[11.5px] text-site-greige">
                      {PARTNER_ROLES[a.partner_role]?.label || a.partner_role} · {STATUS_COPY[a.status] || a.status}
                    </p>
                    <p className="text-[11px] text-site-greige">{a.applicant_email}</p>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            {!selected ? (
              <p className="border-t border-site-line pt-5 text-[12.5px] text-site-greige">Pick an application.</p>
            ) : (
              <div className="border-t border-site-line pt-5">
                <h2 className="font-display text-[24px] font-light tracking-tight text-site-moss">
                  {selected.legal_entity_name || selected.applicant_email}
                </h2>
                <p className="mt-1 text-[12px] text-site-greige">
                  {config?.label} · {selected.state_of_formation || 'state not set'} · {selected.contact_phone || 'no phone'} · NPI {selected.npi || '—'}
                </p>

                <div className="mt-4">
                  <StageTracker stage={selected.stage} status={selected.status} />
                </div>

                {selected.missing_items?.length > 0 && (
                  <ul className="mt-4 border-t border-site-line">
                    {selected.missing_items.map((m) => (
                      <li key={m} className="border-b border-site-line py-1.5 text-[12px] text-amber-900">{m}</li>
                    ))}
                  </ul>
                )}

                <h3 className="mt-6 text-[11px] font-semibold uppercase tracking-[0.14em] text-site-greige">Documents</h3>
                <ul className="mt-2 border-t border-site-line">
                  {docs.length === 0 && <li className="py-3 text-[12px] text-site-greige">No documents uploaded.</li>}
                  {docs.map((d) => (
                    <li key={d.id} className="flex flex-wrap items-center justify-between gap-2 border-b border-site-line py-2.5">
                      <div>
                        <p className="text-[12.5px] font-medium text-site-moss">{d.label || d.checklist_key}</p>
                        <p className="text-[11px] text-site-greige">
                          {d.filename || 'file'}{d.expires_on ? ` · expires ${d.expires_on}` : ''} · {DOC_STATUS_COPY[d.status] || d.status}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <button type="button" disabled={busy} onClick={() => reviewDoc(d, 'verified')} className="text-[11.5px] font-semibold text-site-moss underline underline-offset-4">Verify</button>
                        <button type="button" disabled={busy} onClick={() => reviewDoc(d, 'rejected')} className="text-[11.5px] font-semibold text-red-700 underline underline-offset-4">Reject</button>
                      </div>
                    </li>
                  ))}
                </ul>

                <h3 className="mt-6 text-[11px] font-semibold uppercase tracking-[0.14em] text-site-greige">Agreements</h3>
                <ul className="mt-2 border-t border-site-line">
                  {(config?.agreements || []).map((item) => {
                    const record = agreements.find((a) => a.agreement_type === item.type);
                    const status = record?.status || 'pending_configuration';
                    return (
                      <li key={item.type} className="border-b border-site-line py-3">
                        <p className="text-[12.5px] font-medium text-site-moss">{item.label} · {status.replace('_', ' ')}</p>
                        <p className="text-[11px] text-site-greige">{AGREEMENT_STATUS_COPY[status] || status}</p>
                        {status !== 'verified' && (
                          <div className="mt-2 flex flex-wrap items-center gap-3">
                            <label className="inline-flex cursor-pointer items-center gap-1.5 border-b border-site-moss pb-0.5 text-[11.5px] font-semibold text-site-moss">
                              Verify signed copy
                              <input
                                type="file"
                                className="sr-only"
                                accept=".pdf,.png,.jpg,.jpeg"
                                disabled={busy}
                                onChange={(e) => uploadAndVerifyAgreement(item.type, e.target.files?.[0])}
                              />
                            </label>
                            <input
                              value={esignRef}
                              onChange={(e) => setEsignRef(e.target.value)}
                              placeholder="e-sign reference"
                              className="w-40 border-b border-site-line bg-transparent py-1 text-[11.5px] text-site-moss outline-none focus:border-site-rust"
                            />
                            <button
                              type="button"
                              disabled={busy || !esignRef}
                              onClick={() => invoke(
                                { action: 'verify_agreement', application_id: selected.id, agreement_type: item.type, verification_method: 'esign_webhook', signing_reference: esignRef },
                                { action: 'approval_decision', targetType: 'PartnerAgreement', targetId: selected.id, summary: `Agreement ${item.type} verified from an e-sign event` },
                              )}
                              className="text-[11.5px] font-semibold text-site-moss underline underline-offset-4 disabled:opacity-40"
                            >
                              Record e-sign
                            </button>
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>

                <div className="mt-6 border-t border-site-line pt-4">
                  <label className="block">
                    <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-site-greige">Decision reason (shown to the applicant)</span>
                    <input
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      className="mt-1 w-full border-b border-site-line bg-transparent py-2 text-[13px] text-site-moss outline-none focus:border-site-rust"
                    />
                  </label>
                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    <button type="button" disabled={busy} onClick={() => decide('in_review')} className="rounded-full border border-site-line px-4 py-2 text-[11.5px] font-semibold text-site-moss">Mark in review</button>
                    <button type="button" disabled={busy} onClick={() => decide('needs_information')} className="rounded-full border border-amber-300 bg-amber-50 px-4 py-2 text-[11.5px] font-semibold text-amber-900">Needs information</button>
                    <button type="button" disabled={busy} onClick={() => decide('declined')} className="rounded-full border border-red-300 bg-red-50 px-4 py-2 text-[11.5px] font-semibold text-red-800">Decline</button>
                    <button type="button" disabled={busy} onClick={() => decide('approved')} className="rounded-full bg-site-moss px-4 py-2 text-[11.5px] font-semibold text-site-cream">Approve</button>
                  </div>
                  {message && <p className="mt-3 text-[12px] text-site-greige">{message}</p>}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function PartnerReview() {
  return (
    <RequireAuth portalName="Partner review" requiredRole="admin">
      <Inner />
    </RequireAuth>
  );
}