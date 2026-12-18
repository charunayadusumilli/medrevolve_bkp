import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Loader2, Upload } from 'lucide-react';
import { PARTNER_ROLES, DOC_STATUS_COPY } from '@/lib/partner/roles';

const STYLE = {
  verified: 'border-emerald-300 bg-emerald-50 text-emerald-900',
  pending_review: 'border-amber-300 bg-amber-50 text-amber-900',
  rejected: 'border-red-300 bg-red-50 text-red-800',
  expired: 'border-red-300 bg-red-50 text-red-800',
};

export default function DocumentChecklist({ application, gate, onChanged }) {
  const config = PARTNER_ROLES[application.partner_role];
  const [expiry, setExpiry] = useState({});
  const [busyKey, setBusyKey] = useState('');
  const [error, setError] = useState('');

  const docs = gate?.docs || [];
  const latest = (key) =>
    docs.filter((d) => d.checklist_key === key).sort((a, b) => new Date(b.created_date) - new Date(a.created_date))[0];

  const upload = async (item, file) => {
    if (!file) return;
    setBusyKey(item.key);
    setError('');
    try {
      const { file_uri } = await base44.integrations.Core.UploadPrivateFile({ file });
      const res = await base44.functions.invoke('partnerOnboarding', {
        action: 'add_document',
        application_id: application.id,
        checklist_key: item.key,
        filename: file.name,
        file_uri,
        expires_on: expiry[item.key] || undefined,
      });
      onChanged(res.data);
    } catch (err) {
      setError(err?.response?.data?.error || 'That upload did not go through.');
    } finally {
      setBusyKey('');
    }
  };

  const open = async (doc) => {
    const { signed_url } = await base44.integrations.Core.CreateFileSignedUrl({ file_uri: doc.file_uri });
    window.open(signed_url, '_blank', 'noopener,noreferrer');
  };

  return (
    <section className="border-t border-site-line pt-6">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h2 className="font-display text-[22px] font-light tracking-tight text-site-moss">Credential documents</h2>
        <span className="text-[11px] text-site-greige">Private upload · stored privately · only you and the reviewers can open them</span>
      </div>

      <ul className="mt-4 border-t border-site-line">
        {config.docs.map((item) => {
          const doc = latest(item.key);
          return (
            <li key={item.key} className="border-b border-site-line py-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-[13px] font-medium text-site-moss">
                    {item.label}
                    {!item.required && <span className="ml-2 text-[10.5px] font-normal uppercase tracking-wide text-site-greige">optional</span>}
                  </p>
                  <p className="text-[11px] text-site-greige">
                    {doc
                      ? `${doc.filename || 'file'}${doc.expires_on ? ` · expires ${doc.expires_on}` : ''}`
                      : 'Not uploaded'}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  {doc && (
                    <span className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${STYLE[doc.status] || STYLE.pending_review}`}>
                      {DOC_STATUS_COPY[doc.status] || doc.status}
                    </span>
                  )}
                  {doc && (
                    <button type="button" onClick={() => open(doc)} className="text-[11.5px] font-semibold text-site-moss underline underline-offset-4">
                      Open
                    </button>
                  )}
                </div>
              </div>

              {doc?.review_note && <p className="mt-1 text-[11.5px] text-red-700">Reviewer: {doc.review_note}</p>}

              <div className="mt-2 flex flex-wrap items-center gap-3">
                {item.expires && (
                  <label className="flex items-center gap-2 text-[11px] text-site-greige">
                    Expiry
                    <input
                      type="date"
                      value={expiry[item.key] || ''}
                      onChange={(e) => setExpiry((x) => ({ ...x, [item.key]: e.target.value }))}
                      className="border-b border-site-line bg-transparent py-1 text-[12px] text-site-moss outline-none focus:border-site-rust"
                    />
                  </label>
                )}
                <label className="inline-flex cursor-pointer items-center gap-1.5 border-b border-site-moss pb-0.5 text-[11.5px] font-semibold text-site-moss">
                  {busyKey === item.key ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
                  {doc ? 'Replace' : 'Upload'}
                  <input
                    type="file"
                    className="sr-only"
                    disabled={busyKey === item.key}
                    accept=".pdf,.png,.jpg,.jpeg,.webp,.doc,.docx"
                    onChange={(e) => upload(item, e.target.files?.[0])}
                  />
                </label>
              </div>
            </li>
          );
        })}
      </ul>

      {error && <p className="mt-3 text-[12px] text-red-600">{error}</p>}
      <p className="mt-3 text-[11px] leading-relaxed text-site-greige">
        A replacement upload keeps the earlier version on record. Expired documents return the workspace to pending
        until a current one is verified.
      </p>
    </section>
  );
}