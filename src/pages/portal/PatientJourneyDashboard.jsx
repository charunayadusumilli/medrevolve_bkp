import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import RequireAuth from '@/components/auth/RequireAuth';
import PhiNotice from '@/components/portal/PhiNotice';
import RoleContactCard from '@/components/contact/RoleContactCard';
import { LANES } from '@/lib/consumer/lanes';

const STAGES = [
  'Intake',
  'Exam or labs',
  'Provider review',
  'Decision',
  'Pharmacy order',
  'Refill',
  'Support',
];

const REACHED = {
  pending_gfe: 1,
  gfe_complete: 2,
  in_review: 2,
  approved: 3,
  declined: 3,
  expired: 3,
};

const STATUS_COPY = {
  pending_gfe: 'Waiting on your exam',
  gfe_complete: 'Exam done — waiting on a clinician',
  in_review: 'A clinician is reviewing your case',
  approved: 'Approved — checkout unlocked for the approved items',
  declined: 'Not approved — the reason is below',
  expired: 'Approval expired — a new review is needed',
};

function CaseCard({ approval }) {
  const reached = REACHED[approval.status] ?? 0;
  return (
    <article className="rounded-2xl border border-site-line bg-site-surface p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-site-rust">
            Case {approval.id?.slice(-6) || '—'}
          </p>
          <h3 className="mt-2 font-display text-[22px] leading-tight text-site-moss">
            {STATUS_COPY[approval.status] || approval.status}
          </h3>
        </div>
        <span className="rounded-full border border-site-line px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-site-greige">
          {approval.state || 'state pending'}
        </span>
      </div>

      <ol className="mt-6 space-y-3">
        {STAGES.map((s, i) => {
          const state = i <= reached ? 'done' : i === reached + 1 ? 'next' : 'locked';
          return (
            <li key={s} className="flex items-center gap-3">
              <span
                className={`flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full text-[11px] font-semibold ${
                  state === 'done'
                    ? 'bg-site-moss text-site-cream'
                    : state === 'next'
                      ? 'border border-site-rust text-site-rust'
                      : 'border border-site-line text-site-greige'
                }`}
              >
                {i + 1}
              </span>
              <span className={`text-[13px] ${state === 'locked' ? 'text-site-greige/60' : 'text-site-moss'}`}>{s}</span>
            </li>
          );
        })}
      </ol>

      <dl className="mt-6 grid gap-3 border-t border-site-line pt-4 text-[12.5px] sm:grid-cols-2">
        <div>
          <dt className="text-site-greige">Reviewing clinician</dt>
          <dd className="text-site-moss">{approval.prescriber_name || 'Not assigned yet'}</dd>
        </div>
        <div>
          <dt className="text-site-greige">Practice</dt>
          <dd className="text-site-moss">{approval.pc_entity || 'Pending agreement'}</dd>
        </div>
        <div>
          <dt className="text-site-greige">Exam vendor</dt>
          <dd className="text-site-moss">{approval.gfe_vendor || 'Not scheduled'}</dd>
        </div>
        <div>
          <dt className="text-site-greige">Approved items</dt>
          <dd className="text-site-moss">
            {approval.status === 'approved' ? (approval.approved_skus || []).join(', ') || 'See your clinician' : '—'}
          </dd>
        </div>
      </dl>

      {approval.decline_reason && (
        <p className="mt-4 rounded-xl border border-site-line bg-site-cream p-3 text-[12.5px] leading-relaxed text-site-greige">
          <span className="font-semibold text-site-moss">Reason:</span> {approval.decline_reason}
        </p>
      )}

      {approval.status === 'approved' && (
        <Link
          to="/shop"
          className="mt-5 inline-flex rounded-full bg-site-moss px-5 py-2.5 text-[12.5px] font-semibold text-site-cream"
        >
          Continue to the approved items
        </Link>
      )}
    </article>
  );
}

function Inner() {
  const [me, setMe] = useState(null);
  const [approvals, setApprovals] = useState(null);

  useEffect(() => {
    (async () => {
      const user = await base44.auth.me();
      setMe(user);
      const page = await base44.entities.RxApproval.filter(
        { patient_email: user.email },
        { sort: '-created_date', limit: 5 },
      );
      setApprovals(page.items || []);
    })();
  }, []);

  return (
    <div className="min-h-screen bg-site-cream">
      <div className="mx-auto max-w-5xl px-5 py-12 sm:px-8">
        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-site-rust">Patient portal</p>
        <h1 className="mt-3 font-display text-[34px] leading-tight tracking-tight text-site-moss sm:text-[44px]">
          {me?.full_name ? `Hello, ${me.full_name.split(' ')[0]}` : 'Your care'}
        </h1>
        <p className="mt-2 max-w-xl text-[14px] leading-relaxed text-site-greige">
          Intake, exam, clinician review, decision, pharmacy, refills and support — in one place.
        </p>

        <div className="mt-6"><PhiNotice /></div>

        <div className="mt-8 grid gap-4">
          {approvals === null && <div className="h-40 animate-pulse rounded-2xl bg-site-surface" />}

          {approvals && approvals.length === 0 && (
            <div className="rounded-2xl border border-site-line bg-site-surface p-8">
              <h2 className="font-display text-[24px] tracking-tight text-site-moss">No case open yet</h2>
              <p className="mt-2 text-[13.5px] leading-relaxed text-site-greige">
                Start with the lane that fits. A clinician reviews your answers before anything is charged.
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                {LANES.slice(0, 5).map((l) => (
                  <Link
                    key={l.slug}
                    to={`/care/${l.slug}`}
                    className="rounded-full border border-site-line px-4 py-2 text-[12.5px] font-medium text-site-moss hover:border-site-rust"
                  >
                    {l.label}
                  </Link>
                ))}
              </div>
            </div>
          )}

          {approvals?.map((a) => <CaseCard key={a.id} approval={a} />)}
        </div>

        <div className="mt-10 grid gap-3 sm:grid-cols-3">
          {[
            { to: '/Messages', title: 'Message the care team', body: 'Questions about your plan or a side effect.' },
            { to: '/patient-faq', title: 'Read the FAQ', body: 'How review, labs and refills work.' },
            { to: '/BookAppointment', title: 'Book a visit', body: 'A scheduled consultation with a clinician.' },
          ].map((c) => (
            <Link key={c.to} to={c.to} className="rounded-2xl border border-site-line bg-site-surface p-5 hover:border-site-rust">
              <h3 className="text-[14px] font-semibold text-site-moss">{c.title}</h3>
              <p className="mt-1 text-[12.5px] leading-relaxed text-site-greige">{c.body}</p>
            </Link>
          ))}
        </div>

        <div className="mt-10">
          <RoleContactCard persona="patient" title="Message the care team" />
        </div>

        <p className="mt-8 text-[11px] leading-relaxed text-site-greige">
          Order tracking and refill history come from the dispensing pharmacy. They appear here once the pharmacy
          integration is connected, and are not invented in the meantime.
        </p>
      </div>
    </div>
  );
}

export default function PatientJourneyDashboard() {
  return (
    <RequireAuth portalName="Patient portal">
      <Inner />
    </RequireAuth>
  );
}