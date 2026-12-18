import React, { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { CheckCircle2, AlertTriangle, CircleSlash, ExternalLink } from 'lucide-react';

/**
 * Connector + vendor registry for the MSO.
 * Statuses describe what the CODE is configured to use. They are not a live
 * vendor dashboard reading — a credential can still be rejected upstream.
 */
const REGISTRY = [
  {
    group: 'Platform',
    items: [
      { name: 'Base44 (app, auth, database)', status: 'connected', note: 'Hosts this portal, patient accounts and RBAC roles.' },
    ],
  },
  {
    group: 'Money',
    items: [
      { name: 'Stripe', status: 'connected', note: 'Live mode. Platform launch fee and storefront commerce checkout.' },
      { name: 'EasyPayDirect', status: 'needs_credentials', note: 'Each clinic and PC needs its own MID. No aggregation across entities.' },
    ],
  },
  {
    group: 'Communications',
    items: [
      { name: 'Gmail (mailbox)', status: 'connected', note: 'Inbound triage and transactional sending.' },
      { name: 'WhatsApp Business', status: 'needs_credentials', note: 'Patient support channel pending activation in the agent dashboard.' },
      { name: 'Calendly', status: 'link_only', note: 'Demo booking links only. No API sync yet.' },
      { name: 'Support inbox', status: 'connected', note: 'Shared support address routes to the inbox dashboard.' },
    ],
  },
  {
    group: 'Clinical',
    items: [
      { name: 'Good-faith exam (SpaKinect / GoodFaithExams / GFEase)', status: 'needs_credentials', note: 'Adapter and webhook are built. Vendor account decides which one goes live.' },
      { name: 'Provider / prescriber API', status: 'needs_credentials', note: 'Lead NP under the physician-owned PC. Credentials pending.' },
      { name: 'Labs', status: 'needs_credentials', note: 'Order and result routing pending a lab agreement.' },
      { name: 'Pharmacy — 503A (controlled)', status: 'needs_credentials', note: 'Testosterone routes here only. No controlled items to AffinityRx.' },
      { name: 'Pharmacy — AffinityRx (non-controlled)', status: 'needs_credentials', note: 'Non-controlled prescriptions only.' },
      { name: 'eRx / EPCS', status: 'needs_credentials', note: 'EPCS enrollment required before any controlled e-prescribing.' },
    ],
  },
  {
    group: 'Documents',
    items: [
      { name: 'DocuSeal (e-sign)', status: 'not_configured', note: 'Consents and BAAs still collected as acknowledgements.' },
    ],
  },
];

const STATUS = {
  connected: { label: 'Connected', icon: CheckCircle2, className: 'text-emerald-700 bg-emerald-50 border-emerald-200' },
  link_only: { label: 'Link only', icon: ExternalLink, className: 'text-amber-800 bg-amber-50 border-amber-200' },
  needs_credentials: { label: 'Needs credentials', icon: AlertTriangle, className: 'text-amber-800 bg-amber-50 border-amber-200' },
  not_configured: { label: 'Not configured', icon: CircleSlash, className: 'text-site-greige bg-site-cream border-site-line' },
};

export default function ConnectorsRegistry() {
  const [me, setMe] = useState(null);

  useEffect(() => {
    base44.auth.me().then(setMe).catch(() => setMe(null));
  }, []);

  return (
    <div className="mx-auto max-w-5xl px-5 py-12 sm:px-8">
      <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-site-rust">
        Founder / admin
      </p>
      <h1 className="mt-3 font-display text-[34px] leading-tight text-site-moss">Connectors</h1>
      <p className="mt-3 max-w-2xl text-[14px] leading-relaxed text-site-greige">
        Every outside service this platform depends on, and whether the code is ready for it.
        Nothing is marked live until a signed agreement and real credentials are in place.
        {me?.email ? ` Signed in as ${me.email}.` : ''}
      </p>

      <div className="mt-8 space-y-8">
        {REGISTRY.map((section) => (
          <section key={section.group}>
            <h2 className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-site-greige">
              {section.group}
            </h2>
            <div className="mt-3 divide-y divide-site-line rounded-2xl border border-site-line bg-site-surface">
              {section.items.map((item) => {
                const s = STATUS[item.status];
                const Icon = s.icon;
                return (
                  <div key={item.name} className="flex flex-col gap-2 p-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0">
                      <p className="text-[14px] font-semibold text-site-moss">{item.name}</p>
                      <p className="mt-1 text-[12px] leading-relaxed text-site-greige">{item.note}</p>
                    </div>
                    <span className={`inline-flex shrink-0 items-center gap-1.5 self-start rounded-full border px-2.5 py-1 text-[11px] font-semibold ${s.className}`}>
                      <Icon className="h-3.5 w-3.5" />
                      {s.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </section>
        ))}
      </div>

      <p className="mt-8 max-w-2xl border-l-2 border-site-line pl-4 text-[11px] leading-relaxed text-site-greige">
        Status reflects this application's configuration, not a live vendor check. Before any
        prescription sale goes live, the good-faith exam, prescriber and pharmacy agreements must
        be signed and their credentials entered here.
      </p>
    </div>
  );
}