import React from 'react';
import { Link } from 'react-router-dom';
import RoleContactCard from '@/components/contact/RoleContactCard';
import { PARTNER_ROLES } from '@/lib/partner/roles';

const ROLE_PERSONA = {
  medical_director: 'provider',
  provider: 'provider',
  pharmacy: 'pharmacy_vendor',
  clinic: 'clinic',
};

function Locked({ title, requirement }) {
  return (
    <div className="border-b border-site-line py-4">
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="text-[13.5px] font-medium text-site-moss">{title}</h3>
        <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-site-greige">Locked</span>
      </div>
      <p className="mt-1 text-[12px] leading-relaxed text-site-greige">{requirement}</p>
    </div>
  );
}

export default function WorkspaceGate({ application, gate }) {
  const role = application.partner_role;
  const persona = ROLE_PERSONA[role] || 'general';

  if (!gate?.unlocked) {
    return (
      <section className="border-t border-site-line pt-6">
        <h2 className="font-display text-[22px] font-light tracking-tight text-site-moss">Partner workspace</h2>
        <p className="mt-1 max-w-2xl text-[12.5px] leading-relaxed text-site-greige">
          Locked. No health information, patient-level records or clinical tools are available until the agreement,
          credentialing and BAA are verified.
        </p>

        {gate?.missing?.length > 0 && (
          <ul className="mt-4 border-t border-site-line">
            {gate.missing.map((m) => (
              <li key={m} className="border-b border-site-line py-2 text-[12.5px] text-site-moss">{m}</li>
            ))}
          </ul>
        )}

        <div className="mt-4">
          <Locked title="Role tools and tasks" requirement="Unlocks with a verified agreement and verified credentials." />
          <Locked title="Patients and orders (aggregate)" requirement="Unlocks only where the role and the signed agreements legally permit it. Patient-level and clinical access stays in the clinical system." />
          <Locked title="Payouts status" requirement="Unlocks when commercial terms are executed and a settlement channel is attached to this account." />
        </div>
      </section>
    );
  }

  return (
    <section className="border-t border-site-line pt-6">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h2 className="font-display text-[22px] font-light tracking-tight text-site-moss">Partner workspace</h2>
        <span className="rounded-full border border-emerald-300 bg-emerald-50 px-3 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-emerald-900">
          Unlocked
        </span>
      </div>
      <p className="mt-1 text-[12.5px] leading-relaxed text-site-greige">
        {PARTNER_ROLES[role]?.label} track. Agreement, credentials and BAA are verified.
      </p>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="rounded-2xl border border-site-line bg-site-surface p-5">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-site-greige">Onboarding tasks</p>
          <p className="mt-2 font-display text-[26px] leading-none text-site-moss">Complete</p>
          <p className="mt-2 text-[12px] leading-relaxed text-site-greige">
            Every required document and agreement on your checklist is verified and current.
          </p>
        </div>
        <div className="rounded-2xl border border-site-line bg-site-surface p-5">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-site-greige">Documents</p>
          <p className="mt-2 font-display text-[26px] leading-none text-site-moss">{(gate.docs || []).filter((d) => d.status === 'verified').length} verified</p>
          <p className="mt-2 text-[12px] leading-relaxed text-site-greige">
            Renew before the expiry on file. An expired item relocks the workspace automatically.
          </p>
        </div>
        <div className="rounded-2xl border border-site-line bg-site-surface p-5">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-site-greige">Patients and orders</p>
          <p className="mt-2 font-display text-[20px] leading-tight text-site-moss">Not connected</p>
          <p className="mt-2 text-[12px] leading-relaxed text-site-greige">
            No patient or order feed is linked to this account yet. Nothing is estimated in the meantime.
          </p>
        </div>
        <div className="rounded-2xl border border-site-line bg-site-surface p-5">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-site-greige">Payouts</p>
          <p className="mt-2 font-display text-[20px] leading-tight text-site-moss">Not configured</p>
          <p className="mt-2 text-[12px] leading-relaxed text-site-greige">
            No settlement account is attached to this partner yet.
          </p>
        </div>
      </div>

      <div className="mt-6">
        <RoleContactCard persona={persona} title="Partner support channel" note="Your support channel routes to the partner desk in the contact center." />
      </div>

      <p className="mt-4 text-[11px] leading-relaxed text-site-greige">
        Review the{' '}
        <Link to="/services" className="underline underline-offset-4">platform modules</Link>{' '}
        or message the partner desk above.
      </p>
    </section>
  );
}