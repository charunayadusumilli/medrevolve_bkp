import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, HeartPulse, Store, Stethoscope, Pill, Megaphone, ShieldCheck, LogIn } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import PortalShell from '@/components/portal/PortalShell';
import NovaAvatar from '@/components/nova/NovaAvatar';
import { NOVA_SEGMENTS } from '@/lib/nova/segments';
import { PHONE_DISPLAY, PHONE_TEL } from '@/lib/contactConfig';
import { isSuperAdmin, resolveVaultRoles } from '@/lib/healthVault';

const PORTALS = [
  { key: 'patient', label: 'Patient portal', to: '/portal/patient', icon: HeartPulse, body: 'Intake status, provider review, approved treatments, appointments and documents.', segment: NOVA_SEGMENTS.patient, roles: ['patient', 'any'] },
  { key: 'clinic', label: 'Merchant / clinic portal', to: '/portal/clinic', icon: Store, body: 'Onboarding, storefront, services, orders, payouts and team.', segment: NOVA_SEGMENTS.merchant, roles: ['clinic'] },
  { key: 'provider', label: 'Provider portal', to: '/portal/provider', icon: Stethoscope, body: 'Review queue, consultations, schedule and credentials.', segment: NOVA_SEGMENTS.provider, roles: ['provider'] },
  { key: 'pharmacy', label: 'Pharmacy portal', to: '/portal/pharmacy', icon: Pill, body: 'Fulfillment queue, routing rules, agreements and compliance documents.', segment: NOVA_SEGMENTS.pharmacy, roles: ['pharmacy'] },
  { key: 'creator', label: 'Creator / partner portal', to: '/portal/creator', icon: Megaphone, body: 'Tracked links, referrals, commission status and brand assets.', segment: NOVA_SEGMENTS.creator, roles: ['creator'] },
  { key: 'admin', label: 'Admin portal', to: '/portal/admin', icon: ShieldCheck, body: 'Users and roles, approvals, compliance, domains and support queues.', segment: NOVA_SEGMENTS.admin, roles: ['admin'] },
];

/**
 * Portal front door. Reads the signed-in account, looks up any partner application
 * held by that email, and shows only the portals that account genuinely holds.
 */
export default function PortalHome() {
  const [state, setState] = useState({ loading: true, user: null, partnerRoles: [] });

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const ok = await base44.auth.isAuthenticated();
        if (!ok) {
          if (!cancelled) setState({ loading: false, user: null, partnerRoles: [] });
          return;
        }
        const user = await base44.auth.me();
        let partnerRoles = [];
        try {
          const apps = await base44.entities.PartnerApplication.filter({ applicant_email: user.email }, { limit: 10 });
          partnerRoles = resolveVaultRoles(user, apps.items || []);
        } catch {
          partnerRoles = resolveVaultRoles(user, []);
        }
        if (!cancelled) setState({ loading: false, user, partnerRoles });
      } catch {
        if (!cancelled) setState({ loading: false, user: null, partnerRoles: [] });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const { loading, user, partnerRoles } = state;
  // Health Vault roles: each account sees only its configured workspaces;
  // super admin (cumulative) sees all. Creator is outside the Vault and
  // keeps its existing role check.
  const available = PORTALS.filter((p) => {
    if (p.key === 'creator') return isSuperAdmin(user) || user?.role === 'creator';
    return partnerRoles.includes(p.key);
  });

  return (
    <PortalShell
      segment={NOVA_SEGMENTS.support}
      title="Portals"
      subtitle="Your workspace"
      nav={[
        { label: 'All portals', to: '/portal', end: true },
        { label: 'Health Vault', to: '/health-vault' },
        { label: 'Messages', to: '/message' },
        { label: 'Contact', to: '/Contact' },
      ]}
    >
      <div className="mx-auto max-w-4xl">
        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-site-rust">MedRevolve Corporation</p>
        <h1 className="mt-3 font-display text-[34px] leading-tight tracking-tight sm:text-[44px]">
          {loading ? 'Opening your workspace…' : user ? `Welcome back${user.full_name ? `, ${user.full_name.split(' ')[0]}` : ''}` : 'Sign in to your portal'}
        </h1>
        <p className="mt-3 max-w-xl text-[14px] leading-relaxed text-site-greige">
          Every role has its own workspace. You see the portals your account holds — nothing else.
        </p>

        {!loading && !user && (
          <div className="mt-8 rounded-3xl border border-site-line bg-white p-7">
            <p className="text-[15px] font-semibold">You are not signed in.</p>
            <p className="mt-2 text-[13px] leading-relaxed text-site-greige">
              Sign in to continue where you left off, or create an account to start intake or a partner application.
            </p>
            <div className="mt-5 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => base44.auth.redirectToLogin('/portal')}
                className="inline-flex items-center gap-2 rounded-full bg-site-moss px-6 py-3 text-[13px] font-semibold text-site-cream"
              >
                <LogIn className="h-4 w-4" /> Sign in
              </button>
              <button
                type="button"
                onClick={() => base44.auth.redirectToLogin('/portal')}
                className="inline-flex items-center gap-2 rounded-full border border-site-moss px-6 py-3 text-[13px] font-semibold text-site-moss"
              >
                Create account <ArrowUpRight className="h-4 w-4" />
              </button>
              <a href={PHONE_TEL} className="inline-flex items-center rounded-full border border-site-line px-6 py-3 text-[13px] font-semibold text-site-greige">
                {PHONE_DISPLAY}
              </a>
            </div>
          </div>
        )}

        {!loading && user && (
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {available.map((p) => {
              const Icon = p.icon;
              return (
                <Link
                  key={p.key}
                  to={p.to}
                  className="group rounded-3xl border border-site-line bg-white p-6 transition-colors hover:border-site-moss/40"
                >
                  <div className="flex items-start justify-between">
                    <span className="grid h-11 w-11 place-items-center rounded-2xl bg-site-cream text-site-moss">
                      <Icon className="h-5 w-5" />
                    </span>
                    <NovaAvatar segment={p.segment} size={34} />
                  </div>
                  <p className="mt-4 text-[16px] font-semibold">{p.label}</p>
                  <p className="mt-1.5 text-[12.5px] leading-relaxed text-site-greige">{p.body}</p>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-[12px] font-semibold text-site-rust">
                    Open <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </Link>
              );
            })}
          </div>
        )}

        {!loading && user && available.length === 1 && (
          <p className="mt-6 rounded-2xl border border-site-line bg-white p-4 text-[12.5px] leading-relaxed text-site-greige">
            Running a clinic, pharmacy or provider practice?{' '}
            <Link to="/PartnerSignup" className="font-semibold text-site-moss underline underline-offset-4">Apply as a partner</Link>{' '}
            and the matching portal appears here once your application is approved.
          </p>
        )}
      </div>
    </PortalShell>
  );
}