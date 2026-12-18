import React from 'react';
import { Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import useB2BAccess from '@/lib/b2b/useB2BAccess';
import { STATUS_LABEL } from '@/lib/b2b/pricing';

const OFFERS = [
  {
    title: 'Wholesale pricing',
    body: 'Case pricing on the MedRevolve catalog, with volume tiers applied automatically on every line.',
  },
  {
    title: 'Bulk ordering',
    body: 'Build a purchase order by the case, track it from confirmation to delivery, and keep every invoice and lot in one place.',
  },
  {
    title: 'Pharmacy integrations',
    body: 'Licensed pharmacies can connect to MedRevolve to receive and fulfill orders. Coverage is confirmed state by state with each pharmacy partner before any order routes.',
  },
];

const STEPS = [
  'Create a sign-in and tell us about your business.',
  'Your MR Personal Onboarding Specialist reviews the request against your registration and licenses.',
  'Once approved, pricing, certificates of analysis and ordering open in your portal.',
];

export default function WholesaleLanding() {
  const { data } = useB2BAccess();
  const access = data?.access;
  const request = data?.request;

  const start = () => {
    if (data?.signed_in) return;
    base44.auth.redirectToLogin(`${window.location.origin}/wholesale/request`);
  };

  return (
    <div className="space-y-14">
      <section className="max-w-3xl">
        <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-ruo-muted">MedRevolve B2B</p>
        <h1 className="mt-3 text-[30px] font-semibold leading-tight tracking-tight sm:text-[40px]">
          Wholesale and pharmacy integrations, by approval
        </h1>
        <p className="mt-4 text-[14px] leading-relaxed text-ruo-muted">
          One service for pharmacies, distributors, clinics and research buyers. Share a few details about your business,
          and once your account is approved you see wholesale pricing, certificates of analysis and bulk ordering.
        </p>
        <div className="mt-7 flex flex-wrap items-center gap-3">
          {access === 'approved' ? (
            <Link to="/wholesale/portal" className="bg-ruo-ink px-6 py-3 font-mono text-[10px] uppercase tracking-[0.16em] text-ruo-bg">
              Open your portal
            </Link>
          ) : data?.signed_in ? (
            <Link to="/wholesale/request" className="bg-ruo-ink px-6 py-3 font-mono text-[10px] uppercase tracking-[0.16em] text-ruo-bg">
              {request ? 'View your request' : 'Request access'}
            </Link>
          ) : (
            <button type="button" onClick={start} className="bg-ruo-ink px-6 py-3 font-mono text-[10px] uppercase tracking-[0.16em] text-ruo-bg">
              Request access
            </button>
          )}
          {request && access !== 'approved' && (
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-ruo-muted">
              Request status: {STATUS_LABEL[request.status] || request.status}
            </span>
          )}
        </div>
      </section>

      <section className="grid gap-px border border-ruo-line bg-ruo-line sm:grid-cols-3">
        {OFFERS.map((o) => (
          <div key={o.title} className="bg-ruo-surface p-6">
            <h2 className="text-[16px] font-semibold">{o.title}</h2>
            <p className="mt-2 text-[12px] leading-relaxed text-ruo-muted">{o.body}</p>
          </div>
        ))}
      </section>

      <section className="grid gap-10 lg:grid-cols-2">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-ruo-muted">How access works</p>
          <ol className="mt-4 space-y-4">
            {STEPS.map((s, i) => (
              <li key={s} className="flex gap-4">
                <span className="font-mono text-[12px] text-ruo-accent">0{i + 1}</span>
                <span className="text-[13px] leading-relaxed">{s}</span>
              </li>
            ))}
          </ol>
        </div>
        <div className="border border-ruo-line bg-ruo-surface p-6">
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-ruo-muted">What we ask for</p>
          <ul className="mt-4 space-y-2 text-[13px] leading-relaxed">
            <li>Legal business name, EIN and registered address</li>
            <li>State license number and NPI, if you are a pharmacy</li>
            <li>Expected monthly volume and the products you need</li>
            <li>For integrations: how you want to receive orders</li>
          </ul>
          <p className="mt-4 text-[11px] leading-relaxed text-ruo-muted">
            Every request is reviewed by hand. Orders ship only to the registered business address on file.
          </p>
        </div>
      </section>
    </div>
  );
}