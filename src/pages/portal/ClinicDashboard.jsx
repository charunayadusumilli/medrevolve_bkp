import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import RequireAuth from '@/components/auth/RequireAuth';
import PhiNotice from '@/components/portal/PhiNotice';
import RoleContactCard from '@/components/contact/RoleContactCard';

const ACCESS_COPY = {
  approved: { label: 'Approved', body: 'Your operator access is approved. Launches and ordering are open.' },
  suspended: { label: 'Suspended', body: 'Access is suspended. Contact your account manager before ordering.' },
  none: { label: 'Not yet approved', body: 'Request access to unlock ordering, pricing and the clinic console.' },
};

function Panel({ title, value, body, locked = false }) {
  return (
    <div className="rounded-2xl border border-site-line bg-site-surface p-5">
      <div className="flex items-baseline justify-between">
        <h3 className="text-[13px] font-semibold text-site-moss">{title}</h3>
        {locked && <span className="text-[10px] font-semibold uppercase tracking-wide text-site-greige">Locked</span>}
      </div>
      <p className="mt-2 font-display text-[26px] leading-none text-site-moss">{value}</p>
      <p className="mt-2 text-[12px] leading-relaxed text-site-greige">{body}</p>
    </div>
  );
}

function Inner() {
  const [access, setAccess] = useState(null);
  const [apps, setApps] = useState(null);

  useEffect(() => {
    (async () => {
      const res = await base44.functions.invoke('b2bMyAccess', {});
      setAccess(res?.data ?? res);
      const me = await base44.auth.me();
      const page = await base44.entities.MerchantApplication.filter(
        { merchant_email: me.email },
        { sort: '-created_date', limit: 5 },
      );
      setApps(page.items || []);
    })();
  }, []);

  const state = access?.access || 'none';
  const copy = ACCESS_COPY[state] || ACCESS_COPY.none;

  return (
    <div className="min-h-screen bg-site-cream">
      <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-site-rust">Clinic console</p>
        <h1 className="mt-3 font-display text-[34px] leading-tight tracking-tight text-site-moss sm:text-[44px]">
          Your launches, patients and orders
        </h1>
        <p className="mt-2 max-w-2xl text-[14px] leading-relaxed text-site-greige">
          Aggregate workflow status for your operation. Clinical records stay in the clinical system, not here.
        </p>

        <div className="mt-6"><PhiNotice /></div>

        <div className="mt-8 rounded-2xl border border-site-line bg-site-surface p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-site-greige">Operator access</p>
              <h2 className="mt-1 font-display text-[26px] leading-tight text-site-moss">{copy.label}</h2>
              <p className="mt-1 text-[13px] text-site-greige">{copy.body}</p>
            </div>
            {state !== 'approved' && (
              <Link to="/launch" className="rounded-full bg-site-moss px-5 py-2.5 text-[12.5px] font-semibold text-site-cream">
                Request access
              </Link>
            )}
          </div>
          {access?.request && (
            <p className="mt-4 border-t border-site-line pt-4 text-[12px] text-site-greige">
              Latest request: <span className="font-semibold text-site-moss">{access.request.business_name || 'Unnamed business'}</span>
              {' · '}{access.request.status}
            </p>
          )}
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Panel title="Launches" value={apps === null ? '—' : apps.length} body="Onboarding applications tied to your account." />
          <Panel
            title="Aggregate patients"
            value="—"
            locked
            body="Unlocks once a signed clinic agreement and BAA are on file. Patient counts are never shown before that."
          />
          <Panel
            title="Orders"
            value="—"
            locked
            body="Order volume appears after your pharmacy and payment connections are live."
          />
          <Panel
            title="Payouts"
            value="Not configured"
            locked
            body="Each clinic settles to its own merchant ID. None is attached to this workspace yet."
          />
        </div>

        <section className="mt-8">
          <h2 className="font-display text-[24px] tracking-tight text-site-moss">Your launches</h2>
          <div className="mt-3 divide-y divide-site-line border-y border-site-line">
            {apps === null && <div className="h-20 animate-pulse bg-site-surface" />}
            {apps && apps.length === 0 && (
              <p className="py-6 text-[13px] text-site-greige">
                No launch on file. The complete package is a single flat fee, and checkout requires an account first.
              </p>
            )}
            {apps?.map((a) => (
              <div key={a.id} className="flex flex-wrap items-center justify-between gap-2 py-4">
                <div>
                  <p className="text-[14px] font-semibold text-site-moss">{a.legal_business_name || a.dba_name || 'Unnamed business'}</p>
                  <p className="text-[12px] text-site-greige">{a.industry || 'Industry not set'} · {a.business_state || 'State not set'}</p>
                </div>
                <span className="rounded-full border border-site-line px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-site-greige">
                  {a.application_status}
                </span>
              </div>
            ))}
          </div>
        </section>

        <div className="mt-10">
          <RoleContactCard persona="clinic" title="Your account team" />
        </div>

        <p className="mt-8 text-[11px] leading-relaxed text-site-greige">
          Locked panels are locked on purpose. They fill in from signed agreements and connected systems, not from
          estimates.
        </p>
      </div>
    </div>
  );
}

export default function ClinicDashboard() {
  return (
    <RequireAuth portalName="Clinic console">
      <Inner />
    </RequireAuth>
  );
}