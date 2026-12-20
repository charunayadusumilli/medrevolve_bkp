import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { applyStoreSeo } from '@/lib/storefront/seo';
import { AUDIT_CAVEAT, B2B_CONTACT, STRIPE_DISCLOSURE } from '@/lib/partner/offerings';

const SCOPE = [
  'PCI configuration review of the current checkout and payment setup.',
  'Required policy and disclosure pages reviewed against processor requirements.',
  'Checkout and cart review, including subscription and refund logic.',
  'A written remediation report you can hand to a processor or acquirer.',
];

const CAVEAT = AUDIT_CAVEAT;

export default function Audit() {
  useEffect(() => {
    applyStoreSeo({
      title: 'Platform readiness review — quoted after intake | MedRevolve',
      description:
        'A readiness review of PCI configuration, policy and disclosure pages, checkout and cart, with a written remediation report. Scoped and quoted after intake.',
      path: '/audit',
    });
  }, []);

  return (
    <section className="mx-auto max-w-7xl px-5 py-12 sm:px-8 md:py-20">
      <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-site-rust">
        Fixed price
      </p>
      <h1 className="mt-3 max-w-3xl font-display text-[36px] leading-[1.08] tracking-tight sm:text-[48px]">
        Website and Processing Readiness Audit
      </h1>
      <p className="mt-3 font-mono text-[20px] tracking-tight text-site-rust">Quoted after intake</p>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1.4fr_1fr]">
        <div>
          <h2 className="text-[15px] font-semibold text-site-moss">What is reviewed</h2>
          <ul className="mt-3 divide-y divide-site-line border-y border-site-line">
            {SCOPE.map((item) => (
              <li key={item} className="flex gap-3 py-3.5">
                <span className="font-mono text-[10px] text-site-rust">&#8226;</span>
                <span className="text-[14px] leading-relaxed text-site-greige">{item}</span>
              </li>
            ))}
          </ul>
          <p className="mt-5 border-l-2 border-site-rust pl-4 text-[12px] leading-relaxed text-site-greige">
            {CAVEAT}
          </p>
        </div>

        <div className="border border-site-line bg-site-surface p-6">
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-site-rust">Next step</p>
          <h3 className="mt-3 font-display text-[24px] leading-tight text-site-moss">
            Start with intake.
          </h3>
          <p className="mt-2 text-[13px] leading-relaxed text-site-greige">
            Referred by a partner? Say so in the referral form and the review is scheduled first. No card is
            required to complete intake.
          </p>
          <a
            href="/quote?service=readiness-audit"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 inline-flex w-full justify-center rounded-lg bg-site-rust px-6 py-4 text-[15px] font-semibold text-site-cream transition-opacity hover:opacity-90"
          >
            Complete intake - quote the review first
          </a>
          <p className="mt-2 text-[11px] leading-relaxed text-site-greige">{CAVEAT}</p>
          <p className="mt-2 text-[10px] leading-relaxed text-site-greige">{STRIPE_DISCLOSURE}</p>
          <Link
            to="/partners"
            className="mt-5 inline-flex text-[12px] font-semibold text-site-moss underline decoration-site-line underline-offset-4 hover:decoration-site-moss"
          >
            Go to the referral form
          </Link>
          <p className="mt-3 text-[12px] text-site-greige">
            Or call{' '}
            <a href={`tel:${B2B_CONTACT.phoneTel}`} className="font-semibold text-site-moss underline underline-offset-4">
              {B2B_CONTACT.phoneDisplay}
            </a>
          </p>
        </div>
      </div>
    </section>
  );
}