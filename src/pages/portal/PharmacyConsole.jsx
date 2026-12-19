import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Circle, Clock, FileText, Lock, Pill, ShieldCheck, AlertCircle } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import PortalShell from '@/components/portal/PortalShell';
import { NOVA_SEGMENTS } from '@/lib/nova/segments';
import { PHONE_DISPLAY, PHONE_TEL } from '@/lib/contactConfig';

const STAGES = [
  { key: 'applied', label: 'Application received' },
  { key: 'agreement', label: 'Pharmacy agreement' },
  { key: 'documents', label: 'Licence and documents' },
  { key: 'credentialing_review', label: 'Credentialing review' },
  { key: 'baa', label: 'Business associate agreement' },
  { key: 'approved', label: 'Approved and routed' },
];

const DOC_STATUS = {
  verified: { label: 'Verified', tone: 'text-emerald-700 bg-emerald-50 border-emerald-200' },
  pending_review: { label: 'In review', tone: 'text-amber-700 bg-amber-50 border-amber-200' },
  rejected: { label: 'Needs replacement', tone: 'text-rose-700 bg-rose-50 border-rose-200' },
  expired: { label: 'Expired', tone: 'text-site-greige bg-site-surface border-site-line' },
};

export default function PharmacyConsole() {
  const [state, setState] = useState({ loading: true, app: null, agreements: [], documents: [] });

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const user = await base44.auth.me();
        const apps = await base44.entities.PartnerApplication.filter(
          { applicant_email: user.email, partner_role: 'pharmacy' },
          { sort: '-created_date', limit: 1 }
        );
        const app = (apps.items || [])[0] || null;
        if (!app) {
          if (!cancelled) setState({ loading: false, app: null, agreements: [], documents: [] });
          return;
        }
        const [agreements, documents] = await Promise.all([
          base44.entities.PartnerAgreement.filter({ application_id: app.id }, { limit: 20 }).catch(() => ({ items: [] })),
          base44.entities.PartnerDocument.filter({ application_id: app.id }, { limit: 40 }).catch(() => ({ items: [] })),
        ]);
        if (!cancelled) {
          setState({ loading: false, app, agreements: agreements.items || [], documents: documents.items || [] });
        }
      } catch {
        if (!cancelled) setState({ loading: false, app: null, agreements: [], documents: [] });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const { loading, app, agreements, documents } = state;
  const stageIndex = Math.max(0, STAGES.findIndex((s) => s.key === (app?.stage || 'applied')));
  const unlocked = Boolean(app?.workspace_unlocked);
  const baa = agreements.find((a) => a.agreement_type === 'baa');

  return (
    <PortalShell
      segment={NOVA_SEGMENTS.pharmacy}
      title="Pharmacy"
      subtitle="Fulfillment partner"
      nav={[
        { label: 'Overview', to: '/portal/pharmacy', end: true },
        { label: 'Application', to: '/PharmacyIntake' },
        { label: 'All portals', to: '/portal' },
        { label: 'Contact operations', to: '/Contact' },
      ]}
    >
      <div className="mx-auto max-w-5xl">
        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-site-rust">Pharmacy portal</p>
        <h1 className="mt-3 font-display text-[32px] leading-tight tracking-tight sm:text-[42px]">
          {loading ? 'Loading your partnership…' : app ? 'Your pharmacy partnership' : 'Start a pharmacy application'}
        </h1>

        {loading && <div className="mt-8 h-40 animate-pulse rounded-3xl border border-site-line bg-white" />}

        {!loading && !app && (
          <div className="mt-8 rounded-3xl border border-site-line bg-white p-7">
            <Pill className="h-6 w-6 text-site-moss" />
            <p className="mt-3 text-[15px] font-semibold">No pharmacy application on this account yet.</p>
            <p className="mt-2 max-w-lg text-[13px] leading-relaxed text-site-greige">
              Fulfillment routing opens only after a signed pharmacy agreement, verified licences and a BAA are on file.
              Start the application and you can track every step here.
            </p>
            <div className="mt-5 flex flex-wrap gap-2.5">
              <Link to="/PharmacyIntake" className="rounded-full bg-site-moss px-6 py-3 text-[13px] font-semibold text-site-cream">
                Start application
              </Link>
              <a href={PHONE_TEL} className="rounded-full border border-site-line px-6 py-3 text-[13px] font-semibold text-site-greige">
                {PHONE_DISPLAY}
              </a>
            </div>
          </div>
        )}

        {!loading && app && (
          <>
            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-site-line bg-white p-5">
                <p className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-site-greige">Stage</p>
                <p className="mt-1.5 text-[15px] font-semibold capitalize">{(app.stage || 'applied').replace(/_/g, ' ')}</p>
              </div>
              <div className="rounded-2xl border border-site-line bg-white p-5">
                <p className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-site-greige">Agreement</p>
                <p className="mt-1.5 text-[15px] font-semibold capitalize">{app.status === 'approved' ? 'Signed' : 'Pending'}</p>
              </div>
              <div className="rounded-2xl border border-site-line bg-white p-5">
                <p className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-site-greige">BAA</p>
                <p className="mt-1.5 text-[15px] font-semibold capitalize">{(baa?.status || 'pending configuration').replace(/_/g, ' ')}</p>
              </div>
            </div>

            <section className="mt-6 rounded-3xl border border-site-line bg-white p-6">
              <h2 className="text-[15px] font-semibold">Onboarding timeline</h2>
              <ol className="mt-4 space-y-3">
                {STAGES.map((s, i) => {
                  const done = i < stageIndex || app.status === 'approved';
                  const current = i === stageIndex && app.status !== 'approved';
                  return (
                    <li key={s.key} className="flex items-start gap-3">
                      {done ? (
                        <CheckCircle2 className="mt-0.5 h-4 w-4 text-emerald-600" />
                      ) : current ? (
                        <Clock className="mt-0.5 h-4 w-4 text-amber-600" />
                      ) : (
                        <Circle className="mt-0.5 h-4 w-4 text-site-line" />
                      )}
                      <div>
                        <p className={`text-[13px] ${current ? 'font-semibold text-site-moss' : 'text-site-greige'}`}>{s.label}</p>
                        {current && (app.missing_items || []).length > 0 && (
                          <p className="mt-1 text-[12px] leading-relaxed text-site-greige">
                            Still needed: {(app.missing_items || []).join(', ')}
                          </p>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ol>
            </section>

            <section className="mt-6 rounded-3xl border border-site-line bg-white p-6">
              <h2 className="text-[15px] font-semibold">Documents</h2>
              {documents.length === 0 ? (
                <p className="mt-2 text-[13px] text-site-greige">No documents uploaded yet.</p>
              ) : (
                <ul className="mt-3 divide-y divide-site-line">
                  {documents.map((d) => {
                    const tone = DOC_STATUS[d.status] || DOC_STATUS.pending_review;
                    return (
                      <li key={d.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                        <span className="flex items-center gap-2 text-[13px] text-site-moss">
                          <FileText className="h-3.5 w-3.5 text-site-greige" /> {d.label || d.checklist_key}
                        </span>
                        <span className={`rounded-full border px-2.5 py-1 text-[10.5px] font-semibold ${tone.tone}`}>{tone.label}</span>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>

            <section className="mt-6 rounded-3xl border border-site-line bg-site-surface p-6">
              <div className="flex items-start gap-3">
                {unlocked ? <ShieldCheck className="mt-0.5 h-5 w-5 text-emerald-600" /> : <Lock className="mt-0.5 h-5 w-5 text-site-greige" />}
                <div>
                  <h2 className="text-[15px] font-semibold">Fulfillment queue</h2>
                  <p className="mt-1.5 max-w-xl text-[13px] leading-relaxed text-site-greige">
                    {unlocked
                      ? 'Routing is active. Prescription queues are released by MedRevolve operations with the patient identifiers withheld from this view; fulfilment updates are confirmed against the prescription record.'
                      : 'Locked. The queue opens once the pharmacy agreement, licences and BAA are verified. Controlled prescriptions route only to a 503A pharmacy; non-controlled prescriptions route separately.'}
                  </p>
                  <p className="mt-2 flex items-center gap-1.5 text-[11.5px] text-site-greige">
                    <AlertCircle className="h-3.5 w-3.5" /> No patient clinical detail is shown in this portal.
                  </p>
                </div>
              </div>
            </section>
          </>
        )}
      </div>
    </PortalShell>
  );
}