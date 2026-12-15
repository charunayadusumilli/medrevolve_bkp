import React, { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';

const unwrap = (page) => page?.items ?? page ?? [];
const FOLDERS = { provider: '04-Agreements/Provider', pharmacy: '04-Agreements/Pharmacy', merchant: '04-Agreements/Merchant', vendor: '04-Agreements/Vendor', other: '04-Agreements/Other' };
const token = () => `${crypto.randomUUID()}${crypto.randomUUID()}`.replace(/-/g, '');

export default function AgreementsAdmin() {
  const [rows, setRows] = useState([]);
  const [msg, setMsg] = useState('');
  const [form, setForm] = useState({ title: '', party_type: 'provider', party_name: '', party_email: '', body: '' });

  const load = () => base44.entities.Agreement.list('-created_date', 200).then((r) => setRows(unwrap(r))).catch((e) => setMsg(e?.message || 'Admins only'));
  useEffect(() => { load(); }, []);

  const create = async (e) => {
    e.preventDefault();
    setMsg('');
    try {
      await base44.entities.Agreement.create({ ...form, folder: FOLDERS[form.party_type], status: 'draft', sign_token: token(), version: '1' });
      setForm({ ...form, title: '', party_name: '', party_email: '' });
      load();
    } catch (err) { setMsg(err?.message || 'Could not save'); }
  };

  const link = (a) => `${window.location.origin}/sign/${a.sign_token}`;
  const copy = async (a) => {
    await base44.entities.Agreement.update(a.id, { status: a.status === 'draft' ? 'sent' : a.status, sent_at: a.sent_at || new Date().toISOString() });
    await navigator.clipboard.writeText(link(a));
    setMsg(`Link for ${a.party_name} copied. It is live now.`);
    load();
  };
  const counter = async (a) => {
    const n = window.prompt('Countersigner full name');
    if (!n) return;
    await base44.entities.Agreement.update(a.id, { counter_signer_name: n, counter_signer_title: 'Authorized signer', counter_signed_at: new Date().toISOString() });
    load();
  };
  const voidIt = async (a) => { await base44.entities.Agreement.update(a.id, { status: 'void' }); load(); };

  const folders = [...new Set(rows.map((r) => r.folder || 'Unfiled'))].sort();

  return (
    <div className="mx-auto max-w-6xl px-5 py-10">
      <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-slate-400">Admin</p>
      <h1 className="mt-1 text-[28px] font-semibold text-slate-900">Agreements</h1>
      <p className="mt-1 text-[13px] text-slate-500">Create an agreement, copy its signing link, and keep the signed record. Folders mirror the MedRevolve folder.</p>
      {msg && <p className="mt-3 text-[13px] text-slate-700">{msg}</p>}

      <form onSubmit={create} className="mt-6 grid gap-3 rounded-xl border border-slate-200 p-5 sm:grid-cols-2">
        <input required placeholder="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2" />
        <select value={form.party_type} onChange={(e) => setForm({ ...form, party_type: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2">
          {Object.keys(FOLDERS).map((k) => <option key={k} value={k}>{k}</option>)}
        </select>
        <input required placeholder="Counterparty legal name" value={form.party_name} onChange={(e) => setForm({ ...form, party_name: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2" />
        <input required type="email" placeholder="Signer email" value={form.party_email} onChange={(e) => setForm({ ...form, party_email: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2" />
        <textarea required rows={8} placeholder="Paste the full agreement text" value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 sm:col-span-2" />
        <button type="submit" className="rounded-full bg-slate-900 px-5 py-2.5 text-[14px] font-semibold text-white sm:col-span-2 sm:w-48">Save as draft</button>
      </form>

      {folders.map((f) => (
        <section key={f} className="mt-8">
          <h2 className="font-mono text-[12px] uppercase tracking-[0.14em] text-slate-500">{f}</h2>
          <div className="mt-2 divide-y divide-slate-100 rounded-xl border border-slate-200">
            {rows.filter((r) => (r.folder || 'Unfiled') === f).map((a) => (
              <div key={a.id} className="flex flex-wrap items-center gap-3 px-4 py-3 text-[13px]">
                <div className="min-w-0 flex-1"><b className="text-slate-900">{a.title}</b><div className="text-slate-500">{a.party_name} · {a.party_email}</div></div>
                <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold uppercase">{a.status}</span>
                {a.signed_at && <span className="text-slate-500">signed {new Date(a.signed_at).toLocaleDateString()} by {a.signer_name}{a.counter_signed_at ? ' · countersigned' : ''}</span>}
                {a.status !== 'void' && a.status !== 'signed' && <button type="button" onClick={() => copy(a)} className="underline">Copy signing link</button>}
                {a.status === 'signed' && !a.counter_signed_at && <button type="button" onClick={() => counter(a)} className="underline">Countersign</button>}
                {a.status !== 'void' && <button type="button" onClick={() => voidIt(a)} className="text-red-700 underline">Void</button>}
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
