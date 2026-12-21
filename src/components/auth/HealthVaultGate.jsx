import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Lock } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { VAULT_ROLES, isSuperAdmin, resolveVaultRoles } from '@/lib/healthVault';

/**
 * Loads the signed-in account and the partner applications it holds, then
 * resolves its Health Vault roles (see src/lib/healthVault.js).
 * Super admin resolves to every role; everyone else to only their own.
 */
export function useHealthVaultAccess() {
  const [state, setState] = useState({ loading: true, user: null, roles: [], superAdmin: false });
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const ok = await base44.auth.isAuthenticated();
        if (!ok) {
          if (!cancelled) setState({ loading: false, user: null, roles: [], superAdmin: false });
          return;
        }
        const user = await base44.auth.me();
        let partnerApplications = [];
        try {
          const apps = await base44.entities.PartnerApplication.filter(
            { applicant_email: user.email },
            { limit: 10 }
          );
          partnerApplications = apps.items || apps || [];
        } catch {
          partnerApplications = [];
        }
        if (!cancelled) {
          setState({
            loading: false,
            user,
            roles: resolveVaultRoles(user, partnerApplications),
            superAdmin: isSuperAdmin(user),
          });
        }
      } catch {
        if (!cancelled) setState({ loading: false, user: null, roles: [], superAdmin: false });
      }
    })();
    return () => { cancelled = true; };
  }, []);
  return state;
}

const shell = 'min-h-screen bg-[#070B0A] flex items-center justify-center px-6 text-white';

/**
 * Blocks a screen unless the account holds `role` in the Health Vault.
 * Unauthenticated visitors are sent to sign in and returned here; signed-in
 * accounts without the role see a restricted notice naming only their own
 * workspace — other roles' channels are never listed.
 */
export default function HealthVaultGate({ role, children }) {
  const { loading, user, roles } = useHealthVaultAccess();

  useEffect(() => {
    if (!loading && !user) base44.auth.redirectToLogin(window.location.href);
  }, [loading, user]);

  if (loading || !user) {
    return (
      <div className={shell}>
        <div className="flex flex-col items-center gap-4">
          <div className="h-10 w-10 animate-pulse rounded-xl bg-gradient-to-br from-[#4A6741] to-[#6B8F5E]" />
          <p className="text-sm text-white/60">Opening your Health Vault…</p>
        </div>
      </div>
    );
  }

  if (!roles.includes(role)) {
    const own = roles[0] ? VAULT_ROLES[roles[0]] : null;
    return (
      <div className={shell}>
        <div className="w-full max-w-md rounded-3xl border border-white/10 bg-white/[0.04] p-10 text-center">
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-red-400/15">
            <Lock className="h-8 w-8 text-red-300" />
          </div>
          <h2 className="mb-2 text-2xl font-bold">Access Restricted</h2>
          <p className="mb-2 text-sm leading-relaxed text-white/60">
            The {VAULT_ROLES[role]?.label || role} workspace is not configured for {user.email}.
          </p>
          <p className="mb-6 text-sm leading-relaxed text-white/60">
            Each Health Vault role sees only its own channels and screens.
          </p>
          {own && (
            <Link to={own.home} className="inline-flex rounded-full bg-[#A8C99B] px-6 py-3 text-sm font-bold text-[#0B140D]">
              Go to my {own.label} Health Vault
            </Link>
          )}
        </div>
      </div>
    );
  }

  return children;
}
