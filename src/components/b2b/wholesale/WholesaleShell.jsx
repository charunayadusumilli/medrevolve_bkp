import React, { useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import useB2BAccess from '@/lib/b2b/useB2BAccess';

const linkClass = ({ isActive }) =>
  `font-mono text-[10px] uppercase tracking-[0.14em] ${isActive ? 'text-ruo-ink underline underline-offset-4' : 'text-ruo-muted hover:text-ruo-ink'}`;

export default function WholesaleShell({ children }) {
  const { data } = useB2BAccess();
  const location = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [location.pathname]);

  const approved = data?.access === 'approved';

  return (
    <div className="min-h-screen bg-ruo-bg font-body text-ruo-ink antialiased">
      <header className="border-b border-ruo-line bg-ruo-surface">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4">
          <Link to="/wholesale" className="flex items-baseline gap-2">
            <span className="text-[17px] font-semibold tracking-tight">MedRevolve</span>
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-ruo-accent">B2B</span>
          </Link>
          <nav className="flex flex-wrap items-center gap-5">
            <NavLink to="/wholesale" end className={linkClass}>Overview</NavLink>
            {approved ? (
              <NavLink to="/wholesale/portal" className={linkClass}>Portal</NavLink>
            ) : (
              <NavLink to="/wholesale/request" className={linkClass}>Request access</NavLink>
            )}
            {data?.is_admin && <NavLink to="/wholesale/admin" className={linkClass}>Admin</NavLink>}
            {data?.signed_in ? (
              <button
                type="button"
                onClick={() => base44.auth.logout('/wholesale')}
                className="font-mono text-[10px] uppercase tracking-[0.14em] text-ruo-muted hover:text-ruo-ink"
              >
                Sign out
              </button>
            ) : (
              <button
                type="button"
                onClick={() => base44.auth.redirectToLogin(window.location.href)}
                className="bg-ruo-ink px-4 py-2 font-mono text-[10px] uppercase tracking-[0.14em] text-ruo-bg"
              >
                Sign in
              </button>
            )}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-10">{children}</main>

      <footer className="border-t border-ruo-line">
        <div className="mx-auto max-w-6xl space-y-2 px-4 py-6 text-[11px] leading-relaxed text-ruo-muted">
          <p>
            Wholesale access is by approval only. Pricing, certificates of analysis and ordering are shown to approved
            business accounts after sign-in.
          </p>
          <p>Research-use-only products are not for human or veterinary use.</p>
        </div>
      </footer>
    </div>
  );
}
