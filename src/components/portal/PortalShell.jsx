import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ArrowLeft, LogOut, Phone, ShieldCheck, Menu, X } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import NovaWidget from '@/components/nova/NovaWidget';
import { PHONE_DISPLAY, PHONE_TEL } from '@/lib/contactConfig';

/**
 * Shared chrome for every signed-in portal: navigation, account, help line and the
 * segment's Nova agent. Each portal passes its own nav and Nova segment.
 */
export default function PortalShell({ segment, title, subtitle, nav = [], children }) {
  const [user, setUser] = useState(null);
  const [open, setOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    let cancelled = false;
    base44.auth
      .me()
      .then((u) => !cancelled && setUser(u))
      .catch(() => !cancelled && setUser(null));
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0 });
    setOpen(false);
  }, [location.pathname]);

  const links = (
    <nav className="grid gap-1">
      {nav.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.end}
          className={({ isActive }) =>
            `rounded-xl px-3 py-2.5 text-[13px] transition-colors ${
              isActive ? 'bg-site-moss text-site-cream' : 'text-site-greige hover:bg-site-surface hover:text-site-moss'
            }`
          }
        >
          {item.label}
        </NavLink>
      ))}
    </nav>
  );

  return (
    <div className="min-h-screen bg-site-cream font-body text-site-moss antialiased">
      <header className="sticky top-0 z-50 border-b border-site-line bg-site-cream/95 backdrop-blur">
        <div className="mx-auto flex h-[64px] max-w-[1400px] items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Link to="/" className="text-[17px] font-semibold tracking-tight">MedRevolve</Link>
            <span className="hidden rounded-full border border-site-line px-2.5 py-1 font-mono text-[9.5px] font-semibold uppercase tracking-[0.16em] text-site-greige sm:inline">
              {title}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <a
              href={PHONE_TEL}
              className="hidden items-center gap-1.5 rounded-full border border-site-line px-3 py-2 text-[12px] font-semibold text-site-moss sm:inline-flex"
            >
              <Phone className="h-3.5 w-3.5" /> {PHONE_DISPLAY}
            </a>
            {user?.email && (
              <span className="hidden max-w-[180px] truncate text-[12px] text-site-greige md:inline">{user.email}</span>
            )}
            <button
              type="button"
              onClick={() => base44.auth.logout()}
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-[12px] font-medium text-site-greige hover:text-site-moss"
            >
              <LogOut className="h-3.5 w-3.5" /> Sign out
            </button>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-label="Toggle portal menu"
              className="grid h-9 w-9 place-items-center rounded-full border border-site-line lg:hidden"
            >
              {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-[1400px] gap-8 px-4 py-6 sm:px-6 sm:py-8">
        <aside className="hidden w-[228px] shrink-0 lg:block">
          <div className="sticky top-24">
            <p className="px-3 font-mono text-[9.5px] font-semibold uppercase tracking-[0.18em] text-site-greige">
              {subtitle || 'Portal'}
            </p>
            <div className="mt-3">{links}</div>
            <div className="mt-6 rounded-2xl border border-site-line bg-white p-3.5">
              <p className="flex items-center gap-1.5 text-[11.5px] font-semibold text-site-moss">
                <ShieldCheck className="h-3.5 w-3.5" /> Your data, your access
              </p>
              <p className="mt-1.5 text-[11px] leading-relaxed text-site-greige">
                You only see your own records. Actions here are written to the audit log.
              </p>
            </div>
            <Link
              to="/"
              className="mt-4 inline-flex items-center gap-1.5 px-3 text-[12px] font-medium text-site-greige hover:text-site-moss"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Back to the site
            </Link>
          </div>
        </aside>

        {open && (
          <div className="fixed inset-x-0 top-[64px] z-40 border-b border-site-line bg-site-cream px-4 py-4 lg:hidden">
            {links}
            <a href={PHONE_TEL} className="mt-3 inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-site-moss">
              <Phone className="h-3.5 w-3.5" /> {PHONE_DISPLAY}
            </a>
          </div>
        )}

        <main className="min-w-0 flex-1 pb-16">{children}</main>
      </div>

      <NovaWidget segment={segment} />
    </div>
  );
}