import React, { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';

const unwrap = (page) => page?.items ?? page ?? [];

// Partners to approach. Status is tracked here until a signed agreement exists.
const NETWORKS = [
  { name: 'Qualiphy', role: 'Pay-per-exam network + API ($27.99 listed)', status: 'Emailed Dec 9 and Dec 15 with draft agreement; clinic account exists; no reply' },
  { name: 'MD Integrations', role: 'White-label network + API', status: 'Quoted $5,000 onboarding + $3,000 minimum: fails no-upfront rule' },
  { name: 'OpenLoop Health', role: 'Clinician network + platform', status: 'Sales replied; waiting on launch and funding answers' },
  { name: 'Beluga Health', role: 'Async physician network (code already built)', status: 'Form and email sent Dec 15; scoping call pending' },
  { name: 'DrCare247', role: 'Platform with open APIs', status: 'Email with draft agreement sent Dec 15' },
  { name: 'Wheel', role: 'Clinician network + platform', status: 'Skipped: enterprise form, poor fit' },
  { name: 'DoseSpot / Weno', role: 'E-prescribing API (own prescribers only)', status: 'Not started' },
];

const READINESS = [
  ['Signed prescriber-network agreement', 'contract'],
  ['BAA signed with the network', 'contract'],
  ['API key and partner ID stored as Base44 secrets', 'secret'],
  ['Visit types enabled for covered states', 'visit'],
  ['Pay-per-completed-consult terms confirmed in writing', 'contract'],
  ['Pharmacy routing confirmed (next phase)', 'pharmacy'],
];

const RULES = [
  ['Licensure', 'Clinician must be licensed in the patient’s state at the visit. Route by state.'],
  ['Clinical judgment', 'The network or practice decides every prescription. MedRevolve never directs care.'],
  ['Payment', 'Partner is paid a fixed fee only after a completed, documented consult. No fee per prescription or product.'],
  ['Controlled substances', 'Off until the partner confirms DEA registration, EPCS and state rules. TRT stays inactive.'],
  ['HIPAA', 'BAA with each vendor. No health answers in leads, analytics, ad pixels or email.'],
  ['Claims', 'Say a licensed provider reviews requests only after a contract is live. Name no partner before signature.'],
];

function Stat({ label, value, note }) {
  return (
    <div className="border border-slate-200 p-4">
      <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-slate-400">{label}</p>
      <p className="mt-2 text-[26px] font-semibold text-slate-900">{value}</p>
      {note && <p className="mt-1 text-[11px] text-slate-500">{note}</p>}
    </div>
  );
}

export default function ProvidersDashboard() {
  const [contracts, setContracts] = useState(null);
  const [visitTypes, setVisitTypes] = useState(null);
  const [consults, setConsults] = useState(null);
  const [leads, setLeads] = useState(null);

  useEffect(() => {
    const load = (entity, set, args) =>
      base44.entities[entity].list(...args).then((p) => set(unwrap(p))).catch(() => set([]));
    load('ProviderContract', setContracts, ['-created_date', 200]);
    load('BelugaVisitType', setVisitTypes, ['sort_order', 200]);
    load('ProviderConsultation', setConsults, ['-created_date', 200]);
    load('PartnershipOutreach', setLeads, ['-created_date', 300]);
  }, []);

  const active = (contracts || []).filter((c) => c.status === 'active');
  const enabled = (visitTypes || []).filter((v) => v.beluga_enabled && v.is_active);
  const completed = (consults || []).filter((c) => c.status === 'completed');
  const providerLeads = (leads || []).filter((l) => l.partner_type === 'white_label_provider');
  const checks = {
    contract: active.length > 0,
    secret: false,
    visit: enabled.length > 0,
    pharmacy: false,
  };
  const loading = contracts === null || visitTypes === null;

  return (
    <div className="mx-auto max-w-6xl px-5 py-10">
      <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-slate-400">Admin</p>
      <h1 className="mt-2 text-[26px] font-semibold tracking-tight text-slate-900">Providers</h1>
      <p className="mt-2 max-w-2xl text-[13px] leading-relaxed text-slate-500">
        Prescriber partners, contract status and launch readiness. No provider is paid until a consult is
        completed. Pharmacy and customer dashboards follow.
      </p>

      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Active contracts" value={loading ? '…' : active.length} />
        <Stat label="Visit types enabled" value={loading ? '…' : enabled.length} note="of those switched on for partners" />
        <Stat label="Completed consults" value={consults === null ? '…' : completed.length} note="the billable event" />
        <Stat label="Unvetted provider leads" value={leads === null ? '…' : providerLeads.length} note="in partnership outreach" />
      </div>

      <section className="mt-10">
        <h2 className="font-mono text-[10px] uppercase tracking-[0.18em] text-slate-400">Partner pipeline</h2>
        <div className="mt-3 overflow-x-auto border border-slate-200">
          <table className="w-full text-left text-[12px]">
            <thead className="bg-slate-50 text-slate-500">
              <tr><th className="p-3">Partner</th><th className="p-3">Role</th><th className="p-3">Status</th></tr>
            </thead>
            <tbody>
              {NETWORKS.map((n) => (
                <tr key={n.name} className="border-t border-slate-200">
                  <td className="p-3 font-medium text-slate-900">{n.name}</td>
                  <td className="p-3 text-slate-600">{n.role}</td>
                  <td className="p-3 text-slate-600">{n.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-[11px] text-slate-400">Status here is edited in code until a contract record exists.</p>
      </section>

      <section className="mt-10">
        <h2 className="font-mono text-[10px] uppercase tracking-[0.18em] text-slate-400">Launch readiness</h2>
        <ul className="mt-3 divide-y divide-slate-200 border border-slate-200">
          {READINESS.map(([label, key]) => (
            <li key={label} className="flex items-center justify-between p-3 text-[12px]">
              <span className="text-slate-800">{label}</span>
              <span className={checks[key] ? 'text-emerald-700' : 'text-amber-700'}>
                {checks[key] ? 'Done' : 'Open'}
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-2 text-[11px] text-slate-400">Secrets and BAA status are confirmed by hand; they are not readable from the app.</p>
      </section>

      <section className="mt-10">
        <h2 className="font-mono text-[10px] uppercase tracking-[0.18em] text-slate-400">Contracts</h2>
        {(contracts || []).length === 0 ? (
          <p className="mt-3 border border-slate-200 bg-slate-50 p-6 text-[12px] text-slate-500">
            No provider contracts yet. Add one only after an agreement is signed.
          </p>
        ) : (
          <div className="mt-3 overflow-x-auto border border-slate-200">
            <table className="w-full text-left text-[12px]">
              <thead className="bg-slate-50 text-slate-500">
                <tr><th className="p-3">Provider</th><th className="p-3">Type</th><th className="p-3">Rate</th><th className="p-3">Status</th></tr>
              </thead>
              <tbody>
                {contracts.map((c) => (
                  <tr key={c.id} className="border-t border-slate-200">
                    <td className="p-3 font-medium text-slate-900">{c.provider_name}</td>
                    <td className="p-3 text-slate-600">{c.contract_type}</td>
                    <td className="p-3 text-slate-600">{c.rate_per_consultation ? `$${c.rate_per_consultation} per consult` : '—'}</td>
                    <td className="p-3 text-slate-600">{c.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="mt-10">
        <h2 className="font-mono text-[10px] uppercase tracking-[0.18em] text-slate-400">Rules that apply</h2>
        <dl className="mt-3 divide-y divide-slate-200 border border-slate-200">
          {RULES.map(([k, v]) => (
            <div key={k} className="grid gap-1 p-3 text-[12px] sm:grid-cols-[180px_1fr]">
              <dt className="font-medium text-slate-900">{k}</dt>
              <dd className="text-slate-600">{v}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-2 text-[11px] text-slate-400">Working rules, not legal advice. Have health-care counsel confirm before launch.</p>
      </section>
    </div>
  );
}
