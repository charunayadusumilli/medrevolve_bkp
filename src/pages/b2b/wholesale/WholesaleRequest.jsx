import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import useB2BAccess from '@/lib/b2b/useB2BAccess';
import { STATUS_LABEL } from '@/lib/b2b/pricing';
import RequestAccessForm from '@/components/b2b/wholesale/RequestAccessForm';

const STATUS_COPY = {
  new: 'Your MR Personal Onboarding Specialist has your request and will review it against your registration and licenses.',
  reviewing: 'Your request is being reviewed. We may reach out for a license copy or a short call.',
  declined: 'This request was not approved. Reply to our email if your details have changed.',
  suspended: 'Wholesale access on this account is paused. Contact your onboarding specialist.',
};

export default function WholesaleRequest() {
  const { data, isLoading } = useB2BAccess();
  const [me, setMe] = useState(null);
  const qc = useQueryClient();

  useEffect(() => {
    base44.auth.isAuthenticated().then((ok) => {
      if (!ok) base44.auth.redirectToLogin(window.location.href);
      else base44.auth.me().then(setMe);
    });
  }, []);

  if (isLoading || !me) {
    return <p className="font-mono text-[11px] text-ruo-muted">Loading…</p>;
  }

  if (data?.access === 'approved') {
    return (
      <div className="max-w-xl border border-ruo-accent p-6">
        <h1 className="text-[20px] font-semibold">Your account is approved</h1>
        <p className="mt-2 text-[13px] text-ruo-muted">Pricing, certificates of analysis and ordering are open.</p>
        <Link to="/wholesale/portal" className="mt-5 inline-block bg-ruo-ink px-6 py-3 font-mono text-[10px] uppercase tracking-[0.16em] text-ruo-bg">
          Open your portal
        </Link>
      </div>
    );
  }

  const request = data?.request;
  if (request && request.status !== 'declined') {
    return (
      <div className="max-w-xl border border-ruo-line bg-ruo-surface p-6">
        <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-ruo-accent">
          {STATUS_LABEL[request.status] || request.status}
        </p>
        <h1 className="mt-2 text-[20px] font-semibold">{request.business_name}</h1>
        <p className="mt-3 text-[13px] leading-relaxed text-ruo-muted">{STATUS_COPY[request.status]}</p>
      </div>
    );
  }

  return (
    <div className="grid gap-10 lg:grid-cols-[1.4fr_0.6fr]">
      <div>
        <h1 className="text-[26px] font-semibold tracking-tight">Request wholesale access</h1>
        <p className="mt-2 max-w-xl text-[13px] leading-relaxed text-ruo-muted">
          Tell us about your business. Your MR Personal Onboarding Specialist reviews every request by hand, and approval
          opens pricing, certificates of analysis and ordering on this sign-in ({me.email}).
        </p>
        {request?.status === 'declined' && (
          <p className="mt-3 text-[12px] text-ruo-warn">{STATUS_COPY.declined}</p>
        )}
        <div className="mt-6">
          <RequestAccessForm userEmail={me.email} onDone={() => qc.invalidateQueries({ queryKey: ['b2b-access'] })} />
        </div>
      </div>
      <aside className="h-fit border border-ruo-line p-6 text-[12px] leading-relaxed text-ruo-muted">
        <p className="font-mono text-[9px] uppercase tracking-[0.16em]">Good to know</p>
        <ul className="mt-3 space-y-3">
          <li>Approval usually takes one to two business days.</li>
          <li>Pricing is shown only to approved accounts.</li>
          <li>Orders ship only to the registered business address.</li>
          <li>Pharmacies: have your state license and NPI ready.</li>
        </ul>
      </aside>
    </div>
  );
}
