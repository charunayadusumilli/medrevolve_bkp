import React from 'react';

/**
 * Plain statement of what the product is, high on the B2B site.
 * The platform is the product; the modules are how it is sold.
 */
export default function PlatformStatement() {
  return (
    <section className="border-b border-site-line bg-site-surface">
      <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8 md:py-12">
        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-site-rust">
          The platform
        </p>
        <p className="mt-3 max-w-4xl font-display text-[22px] leading-snug tracking-tight text-site-moss sm:text-[28px]">
          MedRevolve is a white-label telehealth platform. Operator brands run on our infrastructure: a
          branded patient storefront and portal, provider onboarding through credentialing, pharmacy
          onboarding, intake and EMR workflows, healthcare-ready payments, and compliance monitoring.
        </p>
      </div>
    </section>
  );
}