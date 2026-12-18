import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { useSite } from '@/lib/siteContext';
import { boundaryViolation, SITE_URLS } from '@/lib/siteBoundary';

/** True only on the real production hostnames — preview and localhost stay open. */
export function isLiveDomain(hostname = window.location.hostname) {
  const h = String(hostname || '').toLowerCase();
  return h === 'medrevolve.com' || h.endsWith('.medrevolve.com') ||
    h === 'medrevolveb2b.com' || h.endsWith('.medrevolveb2b.com') ||
    h === 'medrevolveruo.com' || h.endsWith('.medrevolveruo.com');
}

export function WrongDoor({ title, message, home, cta }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-site-cream px-5">
      <div className="w-full max-w-md rounded-2xl border border-site-line bg-site-surface p-8 text-center">
        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-site-rust">
          MedRevolve Corporation
        </p>
        <h1 className="mt-3 font-display text-[28px] leading-tight text-site-moss">{title}</h1>
        <p className="mt-3 text-[14px] leading-relaxed text-site-greige">{message}</p>
        <a
          href={home}
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-site-moss px-6 py-3 text-[13px] font-semibold text-site-cream"
        >
          {cta}
          <ArrowUpRight className="h-4 w-4" />
        </a>
      </div>
    </div>
  );
}

/** Blocks a route that belongs to the other site, on live hostnames only. */
export default function SiteBoundary({ pathname, children }) {
  const { site } = useSite();
  const violation = boundaryViolation(site, pathname, isLiveDomain());
  if (!violation) return children;
  return <WrongDoor {...violation} />;
}

export { SITE_URLS };