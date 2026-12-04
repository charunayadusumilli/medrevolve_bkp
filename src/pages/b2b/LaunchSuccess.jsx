import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { trackEvent } from '@/lib/tracking';
import { B2B_CONTACT } from '@/lib/partner/offerings';

export default function LaunchSuccess() {
  useEffect(() => {
    document.title = 'Launch confirmed — MedRevolve';
    trackEvent('form_submit', { service_interest: 'launch-paid' });
  }, []);

  return (
    <section className="bg-site-cream">
      <div className="mx-auto max-w-2xl px-5 py-20 text-center sm:px-8">
        <CheckCircle2 className="mx-auto h-10 w-10 text-site-rust" />
        <h1 className="mt-5 font-display text-[32px] leading-tight tracking-tight text-site-moss sm:text-[40px]">
          Your launch is confirmed
        </h1>
        <p className="mt-4 text-[15px] leading-relaxed text-site-greige">
          A receipt is on its way to your email. Our onboarding team will contact you within one business day to
          schedule your kickoff call and size your monthly support.
        </p>
        <p className="mt-6 text-[13px] text-site-greige">
          Questions now? Call {B2B_CONTACT.phoneDisplay} or email {B2B_CONTACT.email}.
        </p>
        <Link
          to="/services"
          className="mt-8 inline-flex rounded-lg border border-site-moss px-5 py-2.5 text-[13px] font-semibold text-site-moss hover:bg-site-moss hover:text-site-cream"
        >
          Back to services
        </Link>
      </div>
    </section>
  );
}
