import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { base44 } from '@/api/base44Client';

const CONSENT =
  'I agree to sign this agreement electronically. I understand my typed name is my legal signature, I have read the full agreement, and I can print or save a copy.';

const unwrap = (r) => r?.data ?? r;

export default function SignAgreement() {
  const { token } = useParams();
  const [doc, setDoc] = useState(null);
  const [error, setError] = useState('');
  const [name, setName] = useState('');
  const [title, setTitle] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    document.title = 'Review and sign | MedRevolve';
    base44.functions.invoke('agreementGet', { token })
      .then((r) => { const d = unwrap(r); if (d?.error) setError(d.error); else setDoc(d); })
      .catch(() => setError('This link is not active. Ask MedRevolve to send a new one.'));
  }, [token]);

  const sign = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const d = unwrap(await base44.functions.invoke('agreementSign', { token, signer_name: name, signer_title: title, agreed }));
      if (d?.error) throw new Error(d.error);
      setDoc({ ...doc, status: 'signed', signed_at: d.signed_at, signer_name: name });
    } catch (err) {
      setError(err?.message || 'That did not go through. Please try again.');
    }
    setSaving(false);
  };

  if (error && !doc) return <div className="mx-auto max-w-xl px-6 py-24 text-center text-slate-700">{error}</div>;
  if (!doc) return <div className="mx-auto max-w-xl px-6 py-24 text-center text-slate-500">Loading…</div>;

  const signed = doc.status === 'signed';
  return (
    <div className="mx-auto max-w-3xl px-5 py-10">
      <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-slate-400">MedRevolve Corporation · Agreement</p>
      <h1 className="mt-2 text-[28px] font-semibold text-slate-900">{doc.title}</h1>
      <p className="mt-1 text-[13px] text-slate-500">Prepared for {doc.party_name} · version {doc.version}</p>

      <article className="mt-6 max-h-[60vh] overflow-y-auto whitespace-pre-wrap rounded-xl border border-slate-200 bg-white p-6 text-[14px] leading-relaxed text-slate-800">{doc.body}</article>

      {signed ? (
        <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 p-5 text-[14px] text-emerald-900">
          Signed by {doc.signer_name} on {new Date(doc.signed_at).toLocaleString()}. MedRevolve will countersign and send the final copy.
          <button type="button" onClick={() => window.print()} className="ml-3 underline">Print or save a copy</button>
        </div>
      ) : (
        <form onSubmit={sign} className="mt-6 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="text-[13px] font-semibold text-slate-800">Full legal name
              <input required value={name} onChange={(e) => setName(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-[15px]" />
            </label>
            <label className="text-[13px] font-semibold text-slate-800">Title
              <input required value={title} onChange={(e) => setTitle(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-[15px]" />
            </label>
          </div>
          <label className="flex items-start gap-3 text-[13px] leading-relaxed text-slate-600">
            <input required type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} className="mt-1 h-4 w-4" />
            <span>{CONSENT}</span>
          </label>
          {error && <p className="text-[13px] text-red-700">{error}</p>}
          <button type="submit" disabled={saving || !agreed || name.trim().length < 3} className="rounded-full bg-slate-900 px-6 py-3 text-[14px] font-semibold text-white disabled:opacity-40">
            {saving ? 'Signing…' : 'Sign agreement'}
          </button>
        </form>
      )}
    </div>
  );
}
