import React, { useEffect, useMemo, useState } from 'react';
import { base44 } from '@/api/base44Client';

/** Admin CRM view of the MarketingContact audience (email + SMS consent, UTM). */
export default function AudienceCRM() {
  const [contacts, setContacts] = useState([]);
  const [state, setState] = useState('loading');
  const [search, setSearch] = useState('');
  const [segment, setSegment] = useState('all');

  useEffect(() => {
    base44.entities.MarketingContact.list('-created_date', 500)
      .then((rows) => { setContacts(Array.isArray(rows) ? rows : rows?.items || []); setState('ready'); })
      .catch(() => setState('error'));
  }, []);

  const segments = useMemo(() => [...new Set(contacts.map((c) => c.segment).filter(Boolean))], [contacts]);
  const filtered = contacts.filter((c) =>
    (segment === 'all' || c.segment === segment) &&
    (!search || [c.email, c.phone, c.full_name, c.utm_source, c.utm_campaign].join(' ').toLowerCase().includes(search.toLowerCase())));

  const stats = [
    ['Contacts', contacts.length],
    ['Email consent', contacts.filter((c) => c.email_consent && !c.opt_out).length],
    ['Text consent', contacts.filter((c) => c.sms_consent && !c.opt_out).length],
    ['Opted out', contacts.filter((c) => c.opt_out).length],
  ];

  const exportCsv = () => {
    const cols = ['email', 'phone', 'full_name', 'segment', 'subscription_status', 'email_consent', 'sms_consent', 'consent_at', 'capture_form', 'utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'landing_page', 'opt_out'];
    const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const csv = [cols.join(','), ...filtered.map((c) => cols.map((k) => esc(c[k])).join(','))].join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    const a = document.createElement('a');
    a.href = url; a.download = 'medrevolve-audience.csv'; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <main className="mx-auto max-w-7xl px-5 py-10 sm:px-8">
      <h1 className="font-display text-[28px] text-site-moss">Audience CRM</h1>
      <p className="mt-1 text-[13px] text-site-greige">Subscribers captured by email and text, with consent and UTM attribution. Public form: /subscribe</p>

      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {stats.map(([label, value]) => (
          <div key={label} className="rounded-lg border border-site-line bg-site-surface p-4">
            <p className="text-[22px] font-semibold text-site-moss">{value}</p>
            <p className="text-[11px] uppercase tracking-wide text-site-greige">{label}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-2">
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search email, phone, UTM…" className="h-10 flex-1 min-w-[200px] rounded-lg border border-site-line bg-site-surface px-3 text-[13px] outline-none focus:border-site-moss" />
        <select value={segment} onChange={(e) => setSegment(e.target.value)} className="h-10 rounded-lg border border-site-line bg-site-surface px-3 text-[13px]">
          <option value="all">All segments</option>
          {segments.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <button onClick={exportCsv} disabled={!filtered.length} className="h-10 rounded-lg bg-site-moss px-4 text-[12px] font-semibold text-site-cream disabled:opacity-50">Export CSV</button>
      </div>

      {state === 'loading' && <p className="mt-6 text-[13px] text-site-greige">Loading contacts…</p>}
      {state === 'error' && <p className="mt-6 text-[13px] text-site-rust">Could not load contacts. Admin access is required.</p>}
      {state === 'ready' && !filtered.length && <p className="mt-6 text-[13px] text-site-greige">No contacts match yet. Share /subscribe with UTM parameters to start capturing.</p>}

      {!!filtered.length && (
        <div className="mt-6 overflow-x-auto rounded-lg border border-site-line">
          <table className="w-full text-left text-[12px]">
            <thead className="bg-site-surface text-site-greige"><tr>{['Contact', 'Segment', 'Email', 'Text', 'Source / UTM', 'Captured'].map((h) => <th key={h} className="px-3 py-2 font-semibold">{h}</th>)}</tr></thead>
            <tbody>
              {filtered.map((c) => (
                <tr key={c.id} className="border-t border-site-line">
                  <td className="px-3 py-2">{c.full_name || ''}<div>{c.email || ''}</div><div>{c.phone || ''}</div></td>
                  <td className="px-3 py-2">{c.segment}</td>
                  <td className="px-3 py-2">{c.opt_out ? 'opted out' : c.email_consent ? 'consented' : '—'}</td>
                  <td className="px-3 py-2">{c.opt_out ? 'opted out' : c.sms_consent ? 'consented' : '—'}</td>
                  <td className="px-3 py-2">{[c.capture_form, c.utm_source, c.utm_medium, c.utm_campaign].filter(Boolean).join(' / ') || 'direct'}</td>
                  <td className="px-3 py-2">{c.consent_at ? new Date(c.consent_at).toLocaleDateString() : ''}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}
