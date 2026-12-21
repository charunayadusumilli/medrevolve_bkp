import React, { useEffect } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { ArrowUpRight, Building2, HeartPulse, Lock, Pill, ShieldCheck, Stethoscope } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import HealthVaultGate, { useHealthVaultAccess } from '@/components/auth/HealthVaultGate';
import { VAULT_ROLES } from '@/lib/healthVault';

const ROLE_ICONS = { patient: HeartPulse, provider: Stethoscope, pharmacy: Pill, clinic: Building2, admin: ShieldCheck };

/**
 * Health Vault — role-based login routing.
 *  /health-vault         after sign-in: single-role accounts are routed
 *                        straight to their workspace; multi-role and
 *                        super-admin accounts get a switcher hub listing
 *                        only the roles they hold (super admin: all).
 *  /health-vault/:role   that role's configured channels/windows/screens,
 *                        blocked for accounts without the role.
 * Renders no patient or record data — only the account's own email/roles
 * and links to the existing role screens.
 */
export default function HealthVault() {
  const { role } = useParams();
  const { loading, user, roles, superAdmin } = useHealthVaultAccess();

  useEffect(() => {
    if (!loading && !user) base44.auth.redirectToLogin(window.location.href);
  }, [loading, user]);

  if (loading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#070B0A] text-white">
        <div className="flex flex-col items-center gap-4">
          <div className="h-10 w-10 animate-pulse rounded-xl bg-gradient-to-br from-[#4A6741] to-[#6B8F5E]" />
          <p className="text-sm text-white/60">Opening your Health Vault…</p>
        </div>
      </div>
    );
  }

  // Login routing: one role goes straight to its workspace home.
  if (!role && roles.length === 1) return <Navigate to={VAULT_ROLES[roles[0]].home} replace />;
  if (role && !VAULT_ROLES[role]) return <Navigate to="/health-vault" replace />;

  const active = role ? VAULT_ROLES[role] : null;

  const body = (
    <div className="min-h-screen bg-[#070B0A] text-white" style={{ backgroundImage: 'radial-gradient(900px 480px at 15% -10%, rgba(74,103,65,.45), transparent 60%), radial-gradient(800px 420px at 95% 0%, rgba(201,162,39,.16), transparent 55%)' }}>
      <div className="mx-auto max-w-[1100px] px-4 py-10 sm:px-8 sm:py-14">
        <header>
          <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.24em] text-[#A8C99B]">
            <Lock className="h-4 w-4" /> MedRevolve · Health Vault
          </p>
          <h1 className="mt-3 text-4xl font-semibold tracking-tight sm:text-5xl">
            {active ? `${active.label} workspace` : 'Your workspaces'}
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/55">
            Signed in as {user.email}
            {superAdmin
              ? ' — super admin, with cumulative access to every role workspace below.'
              : ` — ${roles.map((r) => VAULT_ROLES[r].label).join(' + ')} access. You see only the channels and screens configured for your role.`}
          </p>
        </header>

        {roles.length > 1 && (
          <nav aria-label="Switch workspace" className="mt-8 flex flex-wrap gap-2">
            <Link to="/health-vault" className={`rounded-full px-4 py-2 text-[13px] font-semibold ${!role ? 'bg-white text-[#0B140D]' : 'border border-white/10 text-white/60 hover:bg-white/10 hover:text-white'}`}>All my workspaces</Link>
            {roles.map((r) => {
              const Icon = ROLE_ICONS[r];
              return (
                <Link key={r} to={VAULT_ROLES[r].home} className={`flex items-center gap-1.5 rounded-full px-4 py-2 text-[13px] font-semibold ${role === r ? 'bg-white text-[#0B140D]' : 'border border-white/10 text-white/60 hover:bg-white/10 hover:text-white'}`}>
                  <Icon className="h-3.5 w-3.5" /> {VAULT_ROLES[r].label}
                </Link>
              );
            })}
          </nav>
        )}

        {!active && (
          <main className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {roles.map((r) => {
              const cfg = VAULT_ROLES[r];
              const Icon = ROLE_ICONS[r];
              return (
                <Link key={r} to={cfg.home} className="group rounded-3xl border border-white/10 bg-white/[0.04] p-6 shadow-2xl shadow-black/20 backdrop-blur transition hover:bg-white/[0.07]">
                  <span className="grid h-11 w-11 place-items-center rounded-2xl bg-[#A8C99B]/15 text-[#A8C99B]">
                    <Icon className="h-5 w-5" />
                  </span>
                  <p className="mt-4 text-lg font-semibold">{cfg.label}</p>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-white/50">{cfg.blurb}</p>
                  <p className="mt-4 flex items-center gap-1.5 text-[13px] font-semibold text-[#A8C99B]">
                    Open workspace <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </p>
                </Link>
              );
            })}
          </main>
        )}

        {active && (
          <main className="mt-8">
            <p className="max-w-2xl text-sm leading-relaxed text-white/55">{active.blurb}</p>
            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {active.channels.map((c) => (
                <Link key={c.to + c.label} to={c.to} className="group rounded-3xl border border-white/10 bg-white/[0.04] p-6 shadow-2xl shadow-black/20 backdrop-blur transition hover:bg-white/[0.07]">
                  <p className="text-[15px] font-semibold">{c.label}</p>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-white/50">{c.body}</p>
                  <p className="mt-4 flex items-center gap-1.5 text-[13px] font-semibold text-[#A8C99B]">
                    Open <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </p>
                </Link>
              ))}
            </div>
          </main>
        )}

        <footer className="mt-10 flex flex-wrap items-center gap-2 text-xs text-white/35">
          <ShieldCheck className="h-3.5 w-3.5" />
          Role access is resolved from your account role and any partner application held by your email. Screens outside your role are hidden here and blocked on direct visit.
        </footer>
      </div>
    </div>
  );

  return role ? <HealthVaultGate role={role}>{body}</HealthVaultGate> : body;
}
