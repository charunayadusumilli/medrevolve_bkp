import React from 'react';
import { Link } from 'react-router-dom';
import { withTracking } from '@/lib/tracking';

/** Intake first: service buttons start the quote journey, never direct checkout. */
export default function PayButtons({ payments = [], serviceSlug, compact = false }) {
  if (!payments.length) return null;
  const to = serviceSlug === 'full-platform-bundle' ? '/launch?service=full-platform-bundle' : `/quote?service=${serviceSlug || 'marketing-engine'}`;
  return (
    <div>
      <Link to={withTracking(to)} data-service={serviceSlug} className="inline-flex min-h-[48px] items-center justify-center rounded-lg bg-site-rust px-4 py-2.5 text-[13px] font-semibold text-site-cream transition-opacity hover:opacity-90">
        Start intake — quote this first
      </Link>
      {!compact && <p className="mt-2 max-w-[34ch] text-[10px] leading-relaxed text-site-greige">Intake first, no payment yet. Cash-pay, insurance and hybrid businesses are all welcome.</p>}
    </div>
  );
}
