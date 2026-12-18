import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import RequireAuth from '@/components/auth/RequireAuth';
import PhiNotice from '@/components/portal/PhiNotice';
import StageTracker from '@/components/partner/onboarding/StageTracker';
import AgreementPanel from '@/components/partner/onboarding/AgreementPanel';
import DocumentChecklist from '@/components/partner/onboarding/DocumentChecklist';
import WorkspaceGate from '@/components/partner/onboarding/WorkspaceGate';
import { PARTNER_ROLES, STATUS_COPY } from '@/lib/partner/roles';

function Inner() {
  const [state, setState] = useState({ loading: true, application: null, gate: null });

  const apply = (data) => setState({ loading: false, application: data.application, gate: data.gate });

  useEffect(() => {
    (async () => {
      try {
        const res = await base44.functions.invoke('partnerOnboarding', { action: 'gate' });
        apply({ application: res.data.application || null, gate: res.data.gate || null });
      } catch {
        setState({ loading: false, application: null, gate: null });
      }
    })();
  }, []);

  const { loading, application, gate } = state;

  return (
    <div className="min-h-screen bg-site-cream">
      <div className="mx-auto max-w-4xl px-5 py-12 sm:px-8">
        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-site-rust">Partner workspace</p>
        <h1 className="mt-3 font-display text-[34px] font-light leading-tight tracking-tight text-site-moss sm:text-[44px]">
          Your onboarding status
        </h1>
        <p className="mt-2 max-w-2xl text-[14px] leading-relaxed text-site-greige">
          Exactly where the application stands, what is missing, and what unlocks when. Nothing here is marked verified
          until a reviewer verifies it.
        </p>

        <div className="mt-6"><PhiNotice /></div>

        {loading && <div className="mt-8 h-40 animate-pulse rounded-2xl bg-site-surface" />}

        {!loading && !application && (
          <div className="mt-8 border-t border-site-line pt-6">
            <h2 className="font-display text-[22px] font-light tracking-tight text-site-moss">No application yet</h2>
            <p className="mt-2 max-w-xl text-[13px] leading-relaxed text-site-greige">
              Start an application and this page becomes your tracker.
            </p>
            <Link to="/partners/apply" className="mt-5 inline-flex rounded-full bg-site-moss px-5 py-2.5 text-[12.5px] font-semibold text-site-cream">
              Start the application
            </Link>
          </div>
        )}

        {!loading && application && (
          <>
            <div className="mt-8 flex flex-wrap items-baseline justify-between gap-3">
              <p className="text-[12.5px] text-site-greige">
                {PARTNER_ROLES[application.partner_role]?.label} · status{' '}
                <span className="font-semibold text-site-moss">{STATUS_COPY[application.status] || application.status}</span>
              </p>
              <Link to="/partners/apply" className="text-[12px] font-semibold text-site-moss underline underline-offset-4">
                Edit the application
              </Link>
            </div>

            <div className="mt-4">
              <StageTracker stage={gate?.stage || application.stage} status={application.status} />
            </div>

            {application.decision_reason && (
              <p className="mt-4 border-l-2 border-site-rust bg-site-surface p-3 text-[12.5px] leading-relaxed text-site-moss">
                Reviewer note: {application.decision_reason}
              </p>
            )}

            {gate?.expired?.length > 0 && (
              <div className="mt-4 border-l-2 border-red-500 bg-red-50 p-3">
                <p className="text-[12px] font-semibold uppercase tracking-wide text-red-800">Expired — workspace relocked</p>
                <ul className="mt-1 space-y-1 text-[12.5px] leading-relaxed text-red-900">
                  {gate.expired.map((e) => <li key={`${e.kind}-${e.label}`}>{e.label}{e.date ? ` · expired ${e.date}` : ''}</li>)}
                </ul>
              </div>
            )}

            <div className="mt-8">
              <AgreementPanel application={application} gate={gate} onChanged={apply} />
            </div>

            <div className="mt-8">
              <DocumentChecklist application={application} gate={gate} onChanged={apply} />
            </div>

            <div className="mt-8">
              <WorkspaceGate application={application} gate={gate} />
            </div>

            <p className="mt-8 text-[11px] leading-relaxed text-site-greige">
              Reviewers see the same records you do, plus internal notes. Verification, agreement status and expiry are
              set by the partner team and written to the audit log.
            </p>
          </>
        )}
      </div>
    </div>
  );
}

export default function PartnerWorkspace() {
  return (
    <RequireAuth portalName="Partner workspace">
      <Inner />
    </RequireAuth>
  );
}