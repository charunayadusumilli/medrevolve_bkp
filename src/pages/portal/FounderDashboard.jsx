import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import RequireAuth from '@/components/auth/RequireAuth';
import PhiNotice from '@/components/portal/PhiNotice';

const CHECKLIST = [
  { item: 'LegitScript application submitted', state: 'Not verified', note: 'Confirm in the LegitScript portal before claiming certification.' },
  { item: 'Pharmacy partner named on the application', state: 'Blocked', note: 'No signed pharmacy agreement is on file.' },
  { item: 'Professional corporation (PC) agreement executed', state: 'Blocked', note: 'Required before any prescriber can review a case.' },
  { item: 'Good-faith exam vendor agreement executed', state: 'Blocked', note: 'The exam adapter returns pending_credentials until credentials exist.' },
  { item: 'Per-clinic merchant ID', state: 'Not configured', note: 'Payments settle per clinic; none is attached yet.' },
  { item: 'BAA executed with every vendor touching PHI', state: 'Not verified', note: 'Upload the executed BAAs before enabling patient data flows.' },
];

function Stat({ label, value, hint }) {
  return (
    <div className="rounded-2xl border border-site-line bg-site-surface p-5">
      <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-site-greige">{label}</p>
      <p className="mt-2 font-display text-[28px] leading-none text-site-moss">{value}</p>
      {hint && <p className="mt-2 text-[11.5px] leading-relaxed text-site-greige">{hint}</p>}
    </div>
  );
}

function Inner() {
  const [counts, setCounts] = useState(null);
  const [queue, setQueue] = useState(null);
  const [apps, setApps] = useState(null);
  const [audit, setAudit] = useState(null);

  useEffect(() => {
    (async () => {
      const [rxPending, rxApproved, appsSubmitted, appsSigned, leads, wholesale] = await Promise.all([
        base44.entities.RxApproval.count({ status: 'in_review' }),
        base44.entities.RxApproval.count({ status: 'approved' }),
        base44.entities.MerchantApplication.count({ application_status: 'submitted' }),
        base44.entities.MerchantApplication.count({ application_status: 'fully_signed' }),
        base44.entities.B2BLead.count({}),
        base44.entities.RUOWholesaleApplication.count({ status: 'approved' }),
      ]);
      setCounts({ rxPending, rxApproved, appsSubmitted, appsSigned, leads, wholesale });

      const [q, a, log] = await Promise.all([
        base44.entities.RxApproval.filter({ status: 'in_review' }, { sort: '-created_date', limit: 5 }),
        base44.entities.MerchantApplication.list({ sort: '-created_date', limit: 5 }),
        base44.entities.AuditLog.list({ sort: '-created_date', limit: 8 }),
      ]);
      setQueue(q.items || []);
      setApps(a.items || []);
      setAudit(log.items || []);
    })();
  }, []);

  return (
    <div className="min-h-screen bg-site-cream">
      <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-site-rust">Founder console</p>
        <h1 className="mt-3 font-display text-[34px] leading-tight tracking-tight text-site-moss sm:text-[44px]">
          Pipeline, approvals and readiness
        </h1>
        <p className="mt-2 max-w-2xl text-[14px] leading-relaxed text-site-greige">
          Admin only. Counts are live from the database. Anything not connected yet says so instead of guessing.
        </p>
        <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
          <Link to="/contact-center" className="border-b border-site-line pb-0.5 text-[12.5px] font-semibold text-site-moss hover:border-site-rust">
            Contact center
          </Link>
          <Link to="/admin/queries" className="border-b border-site-line pb-0.5 text-[12.5px] font-semibold text-site-moss hover:border-site-rust">
            Query queues and document reviews
          </Link>
          <Link to="/partners/review" className="border-b border-site-line pb-0.5 text-[12.5px] font-semibold text-site-moss hover:border-site-rust">
            Partner review
          </Link>
          <Link to="/admin/connectors" className="border-b border-site-line pb-0.5 text-[12.5px] font-semibold text-site-moss hover:border-site-rust">
            Connectors
          </Link>
          <Link to="/admin/ugc" className="border-b border-site-line pb-0.5 text-[12.5px] font-semibold text-site-moss hover:border-site-rust">
            Creative slots
          </Link>
        </div>

        <div className="mt-6"><PhiNotice /></div>

        <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <Stat label="Clinician review queue" value={counts ? counts.rxPending : '—'} hint="Cases in review right now." />
          <Stat label="Approved cases" value={counts ? counts.rxApproved : '—'} hint="Checkout is unlocked only for these." />
          <Stat label="B2B leads" value={counts ? counts.leads : '—'} hint="Captured from the operator site." />
          <Stat label="Launches submitted" value={counts ? counts.appsSubmitted : '—'} hint="Awaiting onboarding." />
          <Stat label="Fully signed launches" value={counts ? counts.appsSigned : '—'} hint="Agreements executed." />
          <Stat label="Wholesale approved" value={counts ? counts.wholesale : '—'} hint="Operator accounts with access." />
        </div>

        <div className="mt-8 grid gap-4 lg:grid-cols-2">
          <section className="rounded-2xl border border-site-line bg-site-surface p-6">
            <h2 className="font-display text-[22px] tracking-tight text-site-moss">Review queue</h2>
            <div className="mt-3 divide-y divide-site-line">
              {queue === null && <div className="h-20 animate-pulse" />}
              {queue && queue.length === 0 && <p className="py-4 text-[12.5px] text-site-greige">Nothing in review.</p>}
              {queue?.map((r) => (
                <div key={r.id} className="flex items-center justify-between gap-3 py-3">
                  <div>
                    <p className="text-[13px] font-semibold text-site-moss">Case {r.id?.slice(-6)}</p>
                    <p className="text-[11.5px] text-site-greige">{r.state || 'state pending'} · {r.gfe_vendor || 'exam not scheduled'}</p>
                  </div>
                  <span className="text-[11px] font-semibold uppercase tracking-wide text-site-rust">{r.status}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-site-line bg-site-surface p-6">
            <h2 className="font-display text-[22px] tracking-tight text-site-moss">Partner pipeline</h2>
            <div className="mt-3 divide-y divide-site-line">
              {apps === null && <div className="h-20 animate-pulse" />}
              {apps && apps.length === 0 && <p className="py-4 text-[12.5px] text-site-greige">No applications yet.</p>}
              {apps?.map((a) => (
                <div key={a.id} className="flex items-center justify-between gap-3 py-3">
                  <div>
                    <p className="text-[13px] font-semibold text-site-moss">{a.legal_business_name || 'Unnamed business'}</p>
                    <p className="text-[11.5px] text-site-greige">{a.industry || 'Industry not set'} · {a.business_state || 'State not set'}</p>
                  </div>
                  <span className="text-[11px] font-semibold uppercase tracking-wide text-site-rust">{a.application_status}</span>
                </div>
              ))}
            </div>
          </section>
        </div>

        <section className="mt-4 rounded-2xl border border-site-line bg-site-surface p-6">
          <h2 className="font-display text-[22px] tracking-tight text-site-moss">Readiness checklist</h2>
          <p className="mt-1 text-[12px] text-site-greige">
            Maintained by hand until the certification and contracting portals are connected. Nothing here is marked
            complete without a document on file.
          </p>
          <ul className="mt-4 space-y-3">
            {CHECKLIST.map((c) => (
              <li key={c.item} className="flex flex-wrap items-start justify-between gap-2 border-t border-site-line pt-3">
                <div>
                  <p className="text-[13px] font-semibold text-site-moss">{c.item}</p>
                  <p className="text-[11.5px] leading-relaxed text-site-greige">{c.note}</p>
                </div>
                <span className="rounded-full border border-amber-300 bg-amber-50 px-3 py-1 text-[10.5px] font-semibold uppercase tracking-wide text-amber-900">
                  {c.state}
                </span>
              </li>
            ))}
          </ul>
        </section>

        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <section className="rounded-2xl border border-site-line bg-site-surface p-6">
            <h2 className="font-display text-[22px] tracking-tight text-site-moss">Security posture</h2>
            <ul className="mt-3 space-y-2.5 text-[12.5px] leading-relaxed text-site-greige">
              <li><span className="font-semibold text-site-moss">Roles.</span> Admin and user. Admin routes are gated and entity access is governed by row-level security.</li>
              <li><span className="font-semibold text-site-moss">MFA.</span> Enforced at the platform level in Settings → Authentication for app users. Not enforced in app code.</li>
              <li><span className="font-semibold text-site-moss">Audit trail.</span> Admin actions are written to the app audit log. Platform logs remain authoritative.</li>
              <li><span className="font-semibold text-site-moss">PHI egress.</span> No patient identifiers in analytics, CRM, email bodies or notes.</li>
            </ul>
          </section>

          <section className="rounded-2xl border border-site-line bg-site-surface p-6">
            <h2 className="font-display text-[22px] tracking-tight text-site-moss">Recent admin activity</h2>
            <div className="mt-3 divide-y divide-site-line">
              {audit === null && <div className="h-16 animate-pulse" />}
              {audit && audit.length === 0 && <p className="py-3 text-[12.5px] text-site-greige">No entries yet.</p>}
              {audit?.map((e) => (
                <div key={e.id} className="py-2.5">
                  <p className="text-[12.5px] font-semibold text-site-moss">{e.action} · {e.target_type || 'app'}</p>
                  <p className="text-[11px] text-site-greige">{e.actor_email} · {new Date(e.created_date).toLocaleString()}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

export default function FounderDashboard() {
  return (
    <RequireAuth portalName="Founder console" requiredRole="admin">
      <Inner />
    </RequireAuth>
  );
}