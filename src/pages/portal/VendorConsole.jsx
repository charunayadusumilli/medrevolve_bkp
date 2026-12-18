import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import RequireAuth from '@/components/auth/RequireAuth';
import PhiNotice from '@/components/portal/PhiNotice';
import SecureUpload from '@/components/portal/SecureUpload';
import RoleContactCard from '@/components/contact/RoleContactCard';

function Locked({ title, reason }) {
  return (
    <div className="border-b border-site-line py-4">
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="text-[13.5px] font-medium text-site-moss">{title}</h3>
        <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-site-greige">Locked</span>
      </div>
      <p className="mt-1 text-[12px] leading-relaxed text-site-greige">{reason}</p>
    </div>
  );
}

function Inner() {
  const [app, setApp] = useState(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    (async () => {
      const me = await base44.auth.me();
      const page = await base44.entities.PharmacyIntake.filter({ email: me.email }, { sort: '-created_date', limit: 1 });
      setApp((page.items || [])[0] || null);
      setLoaded(true);
    })();
  }, []);

  return (
    <div className="min-h-screen bg-site-cream">
      <div className="mx-auto max-w-4xl px-5 py-12 sm:px-8">
        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-site-rust">Vendor console</p>
        <h1 className="mt-3 font-display text-[34px] font-light leading-tight tracking-tight text-site-moss sm:text-[44px]">
          Onboarding, documents and keys
        </h1>
        <p className="mt-2 max-w-2xl text-[14px] leading-relaxed text-site-greige">
          For pharmacies, exam vendors, labs and processors. Your own status only.
        </p>

        <div className="mt-6"><PhiNotice /></div>

        <section className="mt-8 border-t border-site-line pt-6">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <h2 className="font-display text-[22px] font-light tracking-tight text-site-moss">Onboarding</h2>
            <span className="text-[11px] text-site-greige">{app ? `Status: ${app.status}` : 'No onboarding on file'}</span>
          </div>

          {loaded && !app && (
            <p className="mt-4 text-[13px] leading-relaxed text-site-greige">
              Nothing on file yet.{' '}
              <Link to="/PharmacyIntake" className="font-semibold text-site-moss underline underline-offset-4">
                Start vendor onboarding
              </Link>
              .
            </p>
          )}

          {app && (
            <dl className="mt-4 grid gap-3 border-t border-site-line pt-4 text-[12.5px] sm:grid-cols-2">
              <div><dt className="text-site-greige">Organisation</dt><dd className="text-site-moss">{app.pharmacy_name || '—'}</dd></div>
              <div><dt className="text-site-greige">Type</dt><dd className="text-site-moss">{app.pharmacy_type || '—'}</dd></div>
              <div><dt className="text-site-greige">Licence</dt><dd className="text-site-moss">{app.license_number || 'Not provided'}</dd></div>
              <div><dt className="text-site-greige">Shipping</dt><dd className="text-site-moss">{app.shipping_capabilities || '—'}</dd></div>
            </dl>
          )}
        </section>

        <SecureUpload
          role="vendor"
          title="Onboarding documents"
          kinds={['Pharmacy licence', 'NPI confirmation', 'Certificate of insurance', 'W-9', 'API scope request', 'Other']}
        />

        <section className="mt-8">
          <h2 className="font-display text-[22px] font-light tracking-tight text-site-moss">Access and orders</h2>
          <div className="mt-3 border-t border-site-line">
            <div className="border-b border-site-line py-4">
              <div className="flex items-baseline justify-between gap-3">
                <h3 className="text-[13.5px] font-medium text-site-moss">API key</h3>
                <span className="rounded-full border border-amber-300 bg-amber-50 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-900">
                  Not issued
                </span>
              </div>
              <p className="mt-1 text-[12px] leading-relaxed text-site-greige">
                Keys are issued by the platform team after a signed agreement and a security review. This console shows
                status only — secret values are never displayed here, and never sent by email.
              </p>
            </div>
            <Locked
              title="Order feed"
              reason="Unlocks when an order-routing connection is live for your account. No orders are simulated before that."
            />
            <Locked
              title="Settlement and remittance"
              reason="Unlocks when the commercial terms are executed and a merchant or remittance channel is attached."
            />
          </div>
        </section>

        <div className="mt-10">
          <RoleContactCard persona="pharmacy_vendor" title="Vendor and integration desk" />
        </div>

        <p className="mt-8 text-[11px] leading-relaxed text-site-greige">
          Administrative documents only. Do not upload patient records or anything containing health information.
        </p>
      </div>
    </div>
  );
}

export default function VendorConsole() {
  return (
    <RequireAuth portalName="Vendor console">
      <Inner />
    </RequireAuth>
  );
}