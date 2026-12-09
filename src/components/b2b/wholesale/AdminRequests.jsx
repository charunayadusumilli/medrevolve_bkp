import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { STATUS_LABEL } from '@/lib/b2b/pricing';

const FILTERS = ['open', 'approved', 'declined', 'suspended', 'all'];
const SERVICE_LABEL = { wholesale_pricing: 'Pricing', bulk_ordering: 'Bulk orders', pharmacy_integration: 'Pharmacy integration' };

const Field = ({ k, v }) =>
  v ? (
    <div>
      <dt className="font-mono text-[9px] uppercase tracking-[0.12em] text-ruo-muted">{k}</dt>
      <dd className="text-[12px]">{v}</dd>
    </div>
  ) : null;

export default function AdminRequests() {
  const qc = useQueryClient();
  const [filter, setFilter] = useState('open');
  const [notes, setNotes] = useState({});
  const [busy, setBusy] = useState('');
  const [msg, setMsg] = useState('');

  const { data: apps = [], isLoading } = useQuery({
    queryKey: ['b2b-admin-requests'],
    queryFn: () => base44.entities.RUOWholesaleApplication.list('-created_date', 300),
  });

  const shown = apps.filter((a) =>
    filter === 'all' ? true : filter === 'open' ? ['new', 'reviewing', undefined, null].includes(a.status) : a.status === filter,
  );

  const decide = async (a, decision) => {
    setBusy(a.id + decision);
    setMsg('');
    try {
      const res = await base44.functions.invoke('b2bReviewAccess', {
        application_id: a.id,
        decision,
        note: notes[a.id] ?? a.notes ?? '',
      });
      if (res.data?.error) throw new Error(res.data.error);
      if (res.data?.account_pending_signup) {
        setMsg(`${a.business_name} approved. Access opens when ${a.user_email || a.email} signs in.`);
      }
      qc.invalidateQueries({ queryKey: ['b2b-admin-requests'] });
    } catch (err) {
      setMsg(err?.message || 'Could not save that decision.');
    } finally {
      setBusy('');
    }
  };

  const btn = 'border px-3 py-1.5 font-mono text-[9px] uppercase tracking-[0.12em] disabled:opacity-40';

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button key={f} type="button" onClick={() => setFilter(f)} className={`${btn} ${filter === f ? 'border-ruo-ink bg-ruo-ink text-ruo-bg' : 'border-ruo-line text-ruo-muted'}`}>
            {f} ({apps.filter((a) => (f === 'all' ? true : f === 'open' ? ['new', 'reviewing', undefined, null].includes(a.status) : a.status === f)).length})
          </button>
        ))}
      </div>
      {msg && <p className="mt-4 text-[12px] text-ruo-accent">{msg}</p>}
      {isLoading && <p className="mt-6 font-mono text-[11px] text-ruo-muted">Loading…</p>}

      <div className="mt-6 space-y-4">
        {shown.map((a) => (
          <article key={a.id} className="border border-ruo-line bg-ruo-surface p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 className="text-[15px] font-semibold">{a.business_name}</h3>
                <p className="font-mono text-[10px] text-ruo-muted">
                  {a.account_type || 'RUO wholesale form'} · {new Date(a.created_date).toLocaleDateString('en-US')}
                  {a.source === 'b2b_portal' ? ' · medrevolveb2b.com' : ' · older RUO form'}
                </p>
              </div>
              <span className="border border-ruo-line px-2 py-1 font-mono text-[9px] uppercase tracking-[0.12em]">
                {STATUS_LABEL[a.status] || 'New'}
              </span>
            </div>
            <dl className="mt-4 grid gap-3 sm:grid-cols-3">
              <Field k="Wants" v={(a.services_requested || []).map((s) => SERVICE_LABEL[s] || s).join(', ')} />
              <Field k="Contact" v={[a.contact_name, a.email, a.phone].filter(Boolean).join(' · ')} />
              <Field k="Sign-in" v={a.user_email} />
              <Field k="EIN" v={a.ein} />
              <Field k="Address" v={[a.address, a.city, a.state, a.zip_code].filter(Boolean).join(', ')} />
              <Field k="License" v={a.license_number} />
              <Field k="NPI" v={a.npi_number} />
              <Field k="States" v={a.states_serviced} />
              <Field k="Volume" v={a.monthly_volume} />
              <Field k="Website" v={a.website} />
              <Field k="Products" v={a.products_of_interest} />
              <Field k="Integration" v={a.integration_needs} />
            </dl>
            <textarea
              placeholder="Internal note (only you see this)"
              value={notes[a.id] ?? a.notes ?? ''}
              onChange={(e) => setNotes({ ...notes, [a.id]: e.target.value })}
              className="mt-4 min-h-[52px] w-full border border-ruo-line bg-ruo-bg px-3 py-2 text-[12px]"
            />
            <div className="mt-3 flex flex-wrap gap-2">
              {a.status !== 'approved' && (
                <button type="button" disabled={!!busy} onClick={() => decide(a, 'approve')} className={`${btn} border-ruo-ink bg-ruo-ink text-ruo-bg`}>Approve</button>
              )}
              {['new', 'reviewing', undefined, null].includes(a.status) && (
                <button type="button" disabled={!!busy} onClick={() => decide(a, 'decline')} className={`${btn} border-ruo-line`}>Decline</button>
              )}
              {a.status === 'approved' && (
                <button type="button" disabled={!!busy} onClick={() => decide(a, 'suspend')} className={`${btn} border-ruo-warn text-ruo-warn`}>Suspend</button>
              )}
              {['declined', 'suspended'].includes(a.status) && (
                <button type="button" disabled={!!busy} onClick={() => decide(a, 'reopen')} className={`${btn} border-ruo-line`}>Back to review</button>
              )}
            </div>
          </article>
        ))}
        {!isLoading && !shown.length && <p className="text-[13px] text-ruo-muted">Nothing here.</p>}
      </div>
    </div>
  );
}
