import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Copy, Link2, Megaphone, Wallet, Check } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import PortalShell from '@/components/portal/PortalShell';
import { NOVA_SEGMENTS } from '@/lib/nova/segments';
import { PHONE_DISPLAY, PHONE_TEL } from '@/lib/contactConfig';

const STATUS_TONE = {
  new: 'bg-site-surface text-site-greige border-site-line',
  pending: 'bg-amber-50 text-amber-700 border-amber-200',
  qualified: 'bg-sky-50 text-sky-700 border-sky-200',
  paid: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  cancelled: 'bg-rose-50 text-rose-700 border-rose-200',
};

export default function CreatorConsole() {
  const [state, setState] = useState({ loading: true, user: null, referrals: [] });
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const user = await base44.auth.me();
        const res = await base44.entities.PartnerReferral.filter({ email: user.email }, { sort: '-created_date', limit: 50 });
        if (!cancelled) setState({ loading: false, user, referrals: res.items || [] });
      } catch {
        if (!cancelled) setState({ loading: false, user: null, referrals: [] });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const { loading, user, referrals } = state;
  const code = user?.email ? `MR-${String(user.email).split('@')[0].slice(0, 8).toUpperCase()}` : 'MR-PARTNER';
  const link = `https://medrevolveb2b.com/?ref=${code}`;
  const paid = referrals.filter((r) => r.status === 'paid');
  const qualified = referrals.filter((r) => r.status === 'qualified');

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <PortalShell
      segment={NOVA_SEGMENTS.creator}
      title="Creator"
      subtitle="Partner program"
      nav={[
        { label: 'Overview', to: '/portal/creator', end: true },
        { label: 'Program', to: '/PartnerProgram' },
        { label: 'Assets', to: '/SocialKit' },
        { label: 'All portals', to: '/portal' },
      ]}
    >
      <div className="mx-auto max-w-5xl">
        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-site-rust">Creator and partner portal</p>
        <h1 className="mt-3 font-display text-[32px] leading-tight tracking-tight sm:text-[42px]">
          {loading ? 'Loading your referrals…' : 'Your tracked link and referrals'}
        </h1>
        <p className="mt-3 max-w-xl text-[14px] leading-relaxed text-site-greige">
          Commission is paid under your written partner agreement. Qualification and payout timing are set by that
          agreement, not by this page.
        </p>

        <section className="mt-6 rounded-3xl border border-site-line bg-white p-6">
          <p className="flex items-center gap-2 font-mono text-[9.5px] font-semibold uppercase tracking-[0.16em] text-site-greige">
            <Link2 className="h-3.5 w-3.5" /> Your tracked link
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <code className="min-w-0 flex-1 truncate rounded-xl bg-site-cream px-3.5 py-2.5 font-mono text-[12px] text-site-moss">{link}</code>
            <button
              type="button"
              onClick={copy}
              className="inline-flex items-center gap-1.5 rounded-full border border-site-moss px-4 py-2.5 text-[12px] font-semibold text-site-moss"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />} {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
          <p className="mt-2 text-[11.5px] text-site-greige">
            Referral code <span className="font-semibold text-site-moss">{code}</span> · every click is attributed before the visitor lands.
          </p>
        </section>

        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-site-line bg-white p-5">
            <p className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-site-greige">Referrals</p>
            <p className="mt-1.5 text-[24px] font-semibold">{referrals.length}</p>
          </div>
          <div className="rounded-2xl border border-site-line bg-white p-5">
            <p className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-site-greige">Qualified</p>
            <p className="mt-1.5 text-[24px] font-semibold">{qualified.length}</p>
          </div>
          <div className="rounded-2xl border border-site-line bg-white p-5">
            <p className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-site-greige">Paid</p>
            <p className="mt-1.5 text-[24px] font-semibold">{paid.length}</p>
          </div>
        </div>

        <section className="mt-6 rounded-3xl border border-site-line bg-white p-6">
          <h2 className="flex items-center gap-2 text-[15px] font-semibold">
            <Wallet className="h-4 w-4 text-site-moss" /> Referral status
          </h2>
          {loading && <div className="mt-4 h-24 animate-pulse rounded-2xl bg-site-surface" />}
          {!loading && referrals.length === 0 && (
            <div className="mt-3 rounded-2xl border border-dashed border-site-line p-5">
              <p className="text-[13px] font-medium">No referrals recorded yet.</p>
              <p className="mt-1 text-[12.5px] leading-relaxed text-site-greige">
                Share your link. Each referral appears here with its qualification state.
              </p>
              <div className="mt-4 flex flex-wrap gap-2.5">
                <Link to="/PartnerProgram" className="rounded-full bg-site-moss px-5 py-2.5 text-[12.5px] font-semibold text-site-cream">
                  Read the program
                </Link>
                <Link to="/SocialKit" className="rounded-full border border-site-line px-5 py-2.5 text-[12.5px] font-semibold text-site-moss">
                  Brand assets
                </Link>
              </div>
            </div>
          )}
          {!loading && referrals.length > 0 && (
            <ul className="mt-3 divide-y divide-site-line">
              {referrals.map((r) => (
                <li key={r.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-[13px] font-medium text-site-moss">{r.business_name || r.name || 'Referral'}</p>
                    <p className="text-[11.5px] text-site-greige">{r.service_interest || 'Program enquiry'}</p>
                  </div>
                  <span className={`rounded-full border px-2.5 py-1 text-[10.5px] font-semibold capitalize ${STATUS_TONE[r.status] || STATUS_TONE.new}`}>
                    {r.status || 'new'}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-site-line bg-site-surface p-6">
          <div className="flex items-start gap-3">
            <Megaphone className="mt-0.5 h-5 w-5 text-site-moss" />
            <div>
              <p className="text-[14px] font-semibold">Need a bespoke asset or a payout question answered?</p>
              <p className="mt-1 text-[12.5px] text-site-greige">Operations answers under your agreement. {PHONE_DISPLAY}</p>
            </div>
          </div>
          <div className="flex gap-2">
            <a href={PHONE_TEL} className="rounded-full border border-site-moss px-5 py-2.5 text-[12.5px] font-semibold text-site-moss">
              Call
            </a>
            <Link to="/Contact" className="inline-flex items-center gap-1.5 rounded-full bg-site-moss px-5 py-2.5 text-[12.5px] font-semibold text-site-cream">
              Contact <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </section>
      </div>
    </PortalShell>
  );
}