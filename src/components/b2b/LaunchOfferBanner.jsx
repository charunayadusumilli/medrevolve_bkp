import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { LAUNCH_OFFER, launchOfferActive, launchHref } from '@/lib/partner/offerings';

/** December launch offer strip. Renders nothing once the offer has ended. */
export default function LaunchOfferBanner({ serviceSlug }) {
  if (!launchOfferActive()) return null;

  return (
    <div className="border-b border-site-line bg-site-rust text-site-cream">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <p className="text-[13px] leading-snug">
          <span className="mr-2 font-mono text-[10px] font-semibold uppercase tracking-[0.18em]">
            {LAUNCH_OFFER.label}
          </span>
          {LAUNCH_OFFER.headline} <span className="opacity-80">{LAUNCH_OFFER.endsLabel}.</span>
        </p>
        <Link
          to={launchHref(serviceSlug)}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-site-cream px-4 py-2 text-[12px] font-semibold text-site-moss transition-opacity hover:opacity-90"
        >
          Claim the $4,999 offer <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
}
