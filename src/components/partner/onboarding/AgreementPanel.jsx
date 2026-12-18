import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Loader2, Upload } from 'lucide-react';
import { PARTNER_ROLES, AGREEMENT_STATUS_COPY } from '@/lib/partner/roles';

const STYLE = {
  verified: 'border-emerald-300 bg-emerald-50 text-emerald-900',
  submitted: 'border-blue-300 bg-blue-50 text-blue-900',
  awaiting_signature: 'border-amber-300 bg-amber-50 text-amber-900',
  pending_configuration: 'border-amber-300 bg-amber-50 text-amber-900',
  declined: 'border-red-300 bg-red-50 text-red-800',
  expired: 'border-red-300 bg-red-50 text-red-800',
};

export default function AgreementPanel({ application, gate, onChanged }) {
  const config = PARTNER_ROLES[application.partner_role];
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');

  const agreements = gate?.agreements || [];
  const find = (type) => agreements.find((a) => a.agreement_type === type);

  const upload = async (type, file) => {
    if (!file) return;
    setBusy(type);
    setError('');
    try {
      const { file_uri } = await base44.integrations.Core.UploadPrivateFile({ file });
      const res = await base44.functions.invoke('partnerOnboarding', {
        action: 'upload_agreement',
        application_id: application.id,
        agreement_type: type,
        file_uri,
      });
      onChanged(res.data);
    } catch (err) {
      setError(err?.response?.data?.error || 'That upload did not go through.');
    } finally {
      setBusy('');
    }
  };

  return (
    <section className="border-t border-site-line pt-6">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h2 className="font-display text-[22px] font-light tracking-tight text-site-moss">Agreements</h2>
        <span className="text-[11px] text-site-greige">Signed state is only ever set from a signing event or a reviewed copy</span>
      </div>

      <ul className="mt-4 border-t border-site-line">
        {config.agreements.map((item) => {
          const record = find(item.type);
          const status = record?.status || 'pending_configuration';
          return (
            <li key={item.type} className="border-b border-site-line py-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-[13px] font-medium text-site-moss">{item.label}</p>
                <span className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${STYLE[status] || STYLE.pending_configuration}`}>
                  {status.replace('_', ' ')}
                </span>
              </div>
              <p className="mt-1 max-w-xl text-[11.5px] leading-relaxed text-site-greige">
                {AGREEMENT_STATUS_COPY[status] || status}
              </p>
              {record?.verified_at && (
                <p className="mt-1 text-[11px] text-site-greige">
                  Verified {new Date(record.verified_at).toLocaleDateString()} · method {String(record.verification_method).replace('_', ' ')}
                  {record.expires_on ? ` · expires ${record.expires_on}` : ''}
                </p>
              )}

              {status !== 'verified' && (
                <label className="mt-2 inline-flex cursor-pointer items-center gap-1.5 border-b border-site-moss pb-0.5 text-[11.5px] font-semibold text-site-moss">
                  {busy === item.type ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
                  Upload a signed copy
                  <input
                    type="file"
                    className="sr-only"
                    disabled={busy === item.type}
                    accept=".pdf,.png,.jpg,.jpeg"
                    onChange={(e) => upload(item.type, e.target.files?.[0])}
                  />
                </label>
              )}
            </li>
          );
        })}
      </ul>

      {error && <p className="mt-3 text-[12px] text-red-600">{error}</p>}
      <p className="mt-3 text-[11px] leading-relaxed text-site-greige">
        The e-sign provider is not connected yet, so the manual path applies: upload the signed copy and a reviewer
        verifies it. Nothing is marked signed by you simply submitting it.
      </p>
    </section>
  );
}