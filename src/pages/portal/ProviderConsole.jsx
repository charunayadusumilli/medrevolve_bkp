import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import RequireAuth from '@/components/auth/RequireAuth';
import PhiNotice from '@/components/portal/PhiNotice';
import SecureUpload from '@/components/portal/SecureUpload';
import RoleContactCard from '@/components/contact/RoleContactCard';

const STAGES = ['Applied', 'Credentialing', 'Agreement', 'Active'];
const STAGE_OF = { pending: 0, under_review: 1, approved: 2, rejected: 0 };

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
      const page = await base44.entities.ProviderIntake.filter({ email: me.email }, { sort: '-created_date', limit: 1 });
      setApp((page.items || [])[0] || null);
      setLoaded(true);
    })();
  }, []);

  const stage = app ? STAGE_OF[app.status] ?? 0 : -1;
  const approved = app?.status === 'approved';

  return (
    <div className="min-h-screen bg-site-cream">
      <div className="mx-auto max-w-4xl px-5 py-12 sm:px-8">
        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-site-rust">Provider console</p>
        <h1 className="mt-3 font-display text-[34px] font-light leading-tight tracking-tight text-site-moss sm:text-[44px]">
          Credentialing, queue and routing
        </h1>
        <p className="mt-2 max-w-2xl text-[14px] leading-relaxed text-site-greige">
          Your own status only. Patient records stay in the clinical system, not on this screen.
        </p>

        <div className="mt-6"><PhiNotice /></div>

        <section className="mt-8 border-t border-site-line pt-6">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <h2 className="font-display text-[22px] font-light tracking-tight text-site-moss">Credentialing</h2>
            <span className="text-[11px] text-site-greige">{app ? `Application status: ${app.status}` : 'No application on file'}</span>
          </div>

          <ol className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {STAGES.map((s, i) => (
              <li key={s} className={`border-t pt-3 ${i <= stage ? 'border-site-rust' : 'border-site-line'}`}>
                <span className={`font-mono text-[10px] font-semibold tracking-[0.16em] ${i <= stage ? 'text-site-rust' : 'text-site-greige'}`}>
                  {String(i + 1).padStart(2, '0')}
                </span>
                <p className={`mt-1 text-[12.5px] ${i <= stage ? 'text-site-moss' : 'text-site-greige'}`}>{s}</p>
              </li>
            ))}
          </ol>

          {loaded && !app && (
            <p className="mt-5 text-[13px] leading-relaxed text-site-greige">
              Nothing on file yet.{' '}
              <Link to="/ProviderIntake" className="font-semibold text-site-moss underline underline-offset-4">
                Start the network application
              </Link>
              . Credentialing opens once that is submitted.
            </p>
          )}

          {app && (
            <dl className="mt-5 grid gap-3 border-t border-site-line pt-4 text-[12.5px] sm:grid-cols-2">
              <div><dt className="text-site-greige">Licence</dt><dd className="text-site-moss">{app.license_number || 'Not provided'}</dd></div>
              <div><dt className="text-site-greige">States</dt><dd className="text-site-moss">{(app.states_licensed || []).join(', ') || 'Not provided'}</dd></div>
              <div><dt className="text-site-greige">Title</dt><dd className="text-site-moss">{app.title || '—'}</dd></div>
              <div><dt className="text-site-greige">Specialty</dt><dd className="text-site-moss">{app.specialty || '—'}</dd></div>
            </dl>
          )}
        </section>

        <SecureUpload role="provider" title="Credentialing documents" kinds={['State licence', 'DEA registration', 'Malpractice insurance', 'W-9', 'Other']} />

        <section className="mt-8">
          <h2 className="font-display text-[22px] font-light tracking-tight text-site-moss">Tools</h2>
          <div className="mt-3 border-t border-site-line">
            <Locked
              title="Consult queue"
              reason={
                approved
                  ? 'Unlocks when a professional corporation agreement is signed and your case assignment is set. No cases are shown before that.'
                  : 'Unlocks after credentialing is approved. No cases are shown to uncredentialed accounts.'
              }
            />
            <Locked title="Schedule" reason="Unlocks when a calendar connection is authorised for your account. No availability is invented in the meantime." />
            <Locked title="Chart" reason="Unlocks when a clinical system of record is connected under a signed BAA. This console never stores patient notes." />
            <Locked title="Prescription routing status" reason="Unlocks when a licensed pharmacy agreement and e-prescribing connection exist. No routing is simulated." />
          </div>
        </section>

        <div className="mt-10">
          <RoleContactCard persona="provider" title="Provider network desk" />
        </div>

        <p className="mt-8 text-[11px] leading-relaxed text-site-greige">
          Locked tools say what is missing rather than showing placeholder data. Credentialing is reviewed by the
          platform team; nothing here shortens that review.
        </p>
      </div>
    </div>
  );
}

export default function ProviderConsole() {
  return (
    <RequireAuth portalName="Provider console">
      <Inner />
    </RequireAuth>
  );
}