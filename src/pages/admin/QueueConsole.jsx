import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import RequireAuth from '@/components/auth/RequireAuth';
import PhiNotice from '@/components/portal/PhiNotice';
import { logAudit } from '@/lib/audit';

const QUEUE_LABEL = {
  patient_support: 'Patient support',
  provider_recruiting: 'Provider recruiting',
  partner_sales: 'Partner sales',
  vendor_integration: 'Vendor and integrations',
  investor_relations: 'Investor and media',
  general: 'General',
};

const STATUSES = ['new', 'routed', 'answered', 'closed'];

function Inner() {
  const [queries, setQueries] = useState(null);
  const [docs, setDocs] = useState(null);
  const [filter, setFilter] = useState('all');

  const load = async () => {
    const [q, d] = await Promise.all([
      base44.entities.PersonaQuery.list({ sort: '-created_date', limit: 40 }),
      base44.entities.RoleDocument.filter({ status: 'pending_review' }, { sort: '-created_date', limit: 10 }),
    ]);
    setQueries(q.items || []);
    setDocs(d.items || []);
  };

  useEffect(() => { load(); }, []);

  const setStatus = async (row, status) => {
    await base44.entities.PersonaQuery.update(row.id, { status });
    await logAudit({
      action: 'update',
      targetType: 'PersonaQuery',
      targetId: row.id,
      summary: `Query ${row.persona} → ${status}`,
    });
    load();
  };

  const setTarget = async (row, value) => {
    if ((row.response_target || '') === value) return;
    await base44.entities.PersonaQuery.update(row.id, { response_target: value });
    await logAudit({ action: 'update', targetType: 'PersonaQuery', targetId: row.id, summary: 'Internal response target set' });
    load();
  };

  const review = async (doc, status) => {
    await base44.entities.RoleDocument.update(doc.id, { status });
    await logAudit({ action: 'approval_decision', targetType: 'RoleDocument', targetId: doc.id, summary: `Document ${status}` });
    load();
  };

  const visible = (queries || []).filter((q) => filter === 'all' || q.queue === filter);

  return (
    <div className="min-h-screen bg-site-cream">
      <div className="mx-auto max-w-5xl px-5 py-12 sm:px-8">
        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-site-rust">Query console</p>
        <h1 className="mt-3 font-display text-[34px] font-light leading-tight tracking-tight text-site-moss sm:text-[44px]">
          Queues and document reviews
        </h1>
        <p className="mt-2 max-w-2xl text-[14px] leading-relaxed text-site-greige">
          Admin only. Statuses and targets set here are internal; the public form never publishes a response time.
        </p>

        <div className="mt-6"><PhiNotice /></div>

        <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2">
          {['all', ...Object.keys(QUEUE_LABEL)].map((q) => (
            <button
              key={q}
              type="button"
              aria-pressed={filter === q}
              onClick={() => setFilter(q)}
              className={`border-b pb-0.5 text-[12px] transition-colors ${
                filter === q ? 'border-site-rust font-semibold text-site-moss' : 'border-transparent text-site-greige hover:text-site-moss'
              }`}
            >
              {q === 'all' ? 'All queues' : QUEUE_LABEL[q]}
            </button>
          ))}
          <Link to="/contact-center" className="ml-auto text-[12px] font-semibold text-site-moss underline underline-offset-4">
            Contact center
          </Link>
          <Link to="/admin/connectors" className="text-[12px] font-semibold text-site-moss underline underline-offset-4">
            Connectors
          </Link>
          <Link to="/founder" className="text-[12px] font-semibold text-site-moss underline underline-offset-4">
            Founder console
          </Link>
        </div>

        <section className="mt-6 border-t border-site-line">
          {queries === null && <div className="h-24 animate-pulse" />}
          {queries && visible.length === 0 && <p className="py-6 text-[13px] text-site-greige">Nothing in this queue.</p>}
          {visible.map((q) => (
            <article key={q.id} className="border-b border-site-line py-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-site-rust">
                    {QUEUE_LABEL[q.queue] || q.queue} · {q.persona}
                  </p>
                  <h2 className="mt-1 text-[14px] font-medium text-site-moss">{q.topic || 'No topic'}</h2>
                </div>
                <span className="text-[11px] text-site-greige">{new Date(q.created_date).toLocaleString()}</span>
              </div>

              <p className="mt-2 max-w-2xl whitespace-pre-wrap text-[12.5px] leading-relaxed text-site-greige">{q.message}</p>

              <p className="mt-2 text-[11.5px] text-site-greige">
                {q.name || 'No name'} · {q.email || 'no email'} {q.phone ? `· ${q.phone}` : ''} {q.organization ? `· ${q.organization}` : ''}
              </p>

              <div className="mt-3 flex flex-wrap items-center gap-4">
                <label className="flex items-center gap-2 text-[11.5px] text-site-greige">
                  Status
                  <select
                    value={q.status || 'new'}
                    onChange={(e) => setStatus(q, e.target.value)}
                    className="border-b border-site-line bg-transparent py-1 text-[12px] text-site-moss outline-none focus:border-site-rust"
                  >
                    {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </label>
                <label className="flex items-center gap-2 text-[11.5px] text-site-greige">
                  Internal target
                  <input
                    defaultValue={q.response_target || ''}
                    onBlur={(e) => setTarget(q, e.target.value.trim())}
                    placeholder="e.g. 2 business days"
                    className="w-40 border-b border-site-line bg-transparent py-1 text-[12px] text-site-moss outline-none focus:border-site-rust"
                  />
                </label>
                <a href={`mailto:${q.email || ''}`} className="text-[11.5px] font-semibold text-site-moss underline underline-offset-4">
                  Reply
                </a>
              </div>
            </article>
          ))}
        </section>

        <section className="mt-10">
          <h2 className="font-display text-[22px] font-light tracking-tight text-site-moss">Documents waiting</h2>
          <div className="mt-3 border-t border-site-line">
            {docs === null && <div className="h-16 animate-pulse" />}
            {docs && docs.length === 0 && <p className="py-4 text-[12.5px] text-site-greige">No documents waiting for review.</p>}
            {docs?.map((d) => (
              <div key={d.id} className="flex flex-wrap items-center justify-between gap-2 border-b border-site-line py-3">
                <div>
                  <p className="text-[13px] font-medium text-site-moss">{d.kind} · {d.owner_email}</p>
                  <p className="text-[11px] text-site-greige">{d.role} · {d.filename || 'file'}</p>
                </div>
                <div className="flex items-center gap-3">
                  <button type="button" onClick={() => review(d, 'approved')} className="text-[11.5px] font-semibold text-site-moss underline underline-offset-4">
                    Approve
                  </button>
                  <button type="button" onClick={() => review(d, 'rejected')} className="text-[11.5px] font-semibold text-red-700 underline underline-offset-4">
                    Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

export default function QueueConsole() {
  return (
    <RequireAuth portalName="Query console" requiredRole="admin">
      <Inner />
    </RequireAuth>
  );
}