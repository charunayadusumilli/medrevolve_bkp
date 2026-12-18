import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import RequireAuth from '@/components/auth/RequireAuth';
import ApplicationForm from '@/components/partner/onboarding/ApplicationForm';
import StageTracker from '@/components/partner/onboarding/StageTracker';
import { STATUS_COPY } from '@/lib/partner/roles';

function Inner() {
  const [state, setState] = useState({ loading: true, application: null, gate: null });

  useEffect(() => {
    (async () => {
      try {
        const res = await base44.functions.invoke('partnerOnboarding', { action: 'gate' });
        setState({ loading: false, application: res.data.application || null, gate: res.data.gate || null });
      } catch {
        setState({ loading: false, application: null, gate: null });
      }
    })();
  }, []);

  const { loading, application, gate } = state;
  const editable = !application || application.status === 'draft' || application.status === 'needs_information';

  return (
    <div className="min-h-screen bg-site-cream">
      <div className="mx-auto max-w-4xl px-5 py-12 sm:px-8">
        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-site-rust">Partner application</p>
        <h1 className="mt-3 font-display text-[34px] font-light leading-tight tracking-tight text-site-moss sm:text-[44px]">
          Join the MedRevolve network
        </h1>
        <p className="mt-2 max-w-2xl text-[14px] leading-relaxed text-site-greige">
          You are signed in, so this application is tied to your account and saves as you go. Medical directors,
          providers, pharmacies and clinics all use the same path.
        </p>

        {loading && <div className="mt-8 h-40 animate-pulse rounded-2xl bg-site-surface" />}

        {!loading && application && (
          <div className="mt-8">
            <div className="flex flex-wrap items-baseline justify-between gap-3">
              <p className="text-[12.5px] text-site-greige">Status: <span className="font-semibold text-site-moss">{STATUS_COPY[application.status] || application.status}</span></p>
              <Link to="/partners/workspace" className="text-[12px] font-semibold text-site-moss underline underline-offset-4">
                Open the workspace tracker
              </Link>
            </div>
            <div className="mt-4">
              <StageTracker stage={gate?.stage || application.stage} status={application.status} />
            </div>
          </div>
        )}

        {!loading && editable && (
          <div className="mt-8">
            <ApplicationForm
              application={application}
              onSaved={({ application: app, gate: g }) => setState({ loading: false, application: app, gate: g })}
            />
          </div>
        )}

        {!loading && application && !editable && (
          <div className="mt-8 border-t border-site-line pt-6">
            <h2 className="font-display text-[22px] font-light tracking-tight text-site-moss">Submitted</h2>
            <p className="mt-2 max-w-xl text-[13px] leading-relaxed text-site-greige">
              Your application is with the partner team. The workspace tracker shows the exact stage, the documents
              still open, and the agreement status.
            </p>
            <Link
              to="/partners/workspace"
              className="mt-5 inline-flex rounded-full bg-site-moss px-5 py-2.5 text-[12.5px] font-semibold text-site-cream"
            >
              Continue in the workspace
            </Link>
          </div>
        )}

        {!loading && !application && (
          <p className="mt-8 border-t border-site-line pt-5 text-[11.5px] leading-relaxed text-site-greige">
            Choosing a track creates your draft. Nothing is submitted until you review it and acknowledge the access
            conditions.
          </p>
        )}
      </div>
    </div>
  );
}

export default function PartnerApply() {
  return (
    <RequireAuth portalName="Partner application">
      <Inner />
    </RequireAuth>
  );
}