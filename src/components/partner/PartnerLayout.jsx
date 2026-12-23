import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowRight, Menu, X } from 'lucide-react';
import SocialRow from '@/components/site/SocialRow';
import WhatsAppFloat from '@/components/site/WhatsAppFloat';
import NovaWidget from '@/components/nova/NovaWidget';
import { base44 } from '@/api/base44Client';
import { B2B_CONTACT } from '@/lib/partner/offerings';
import { BOOKING_URL } from '@/lib/contactConfig';
import JoinNetworkMenu from '@/components/b2b/JoinNetworkMenu';
import useFadingNav from '@/hooks/useFadingNav';

const NAV_LEAD = [
  { label: 'Home', to: '/' },
  { label: 'Platform modules', to: '/services' },
  { label: 'Pharmacy integration', to: '/services/pharmacy-integration' },
  { label: 'Marketing services', to: '/marketing' },
  { label: 'Partners', to: '/partners' },
];

const NAV_JOIN = [
  { label: 'For providers', to: '/ProviderIntake' },
  { label: 'For pharmacies', to: '/PharmacyIntake' },
];

const NAV_TAIL = [
  { label: 'Contact', to: '/Contact' },
  { label: 'Who we help', to: '/choose' },
];

const NAV_MOBILE = [...NAV_LEAD, ...NAV_JOIN, ...NAV_TAIL];

const FOOTER_COLUMNS = [
  {
    title: 'Start',
    links: [
      { label: 'Start intake', to: '/quote' },
      { label: 'Book a demo', href: BOOKING_URL, external: true },
      { label: 'Ask Nova / contact the team', to: '/Contact' },
    ],
  },
  {
    title: 'Platform',
    links: [
      { label: 'Platform modules', to: '/services' },
      { label: 'Pricing', to: '/pricing' },
      { label: 'Pharmacy integration', to: '/services/pharmacy-integration' },
      { label: 'Marketing services', to: '/marketing' },
    ],
  },
  {
    title: 'Join the network',
    links: [
      { label: 'Provider intake', to: '/ProviderIntake' },
      { label: 'Pharmacy intake', to: '/PharmacyIntake' },
      { label: 'Who we help', to: '/choose' },
      { label: 'Partners', to: '/partners' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'Patient site: medrevolve.com', href: 'https://medrevolve.com' },
      { label: B2B_CONTACT.phoneDisplay, href: `tel:${B2B_CONTACT.phoneTel}` },
      { label: B2B_CONTACT.email, href: `mailto:${B2B_CONTACT.email}` },
    ],
  },
];

const FOOTER_LEGAL = [
  { label: 'Terms', to: '/Terms' },
  { label: 'Privacy', to: '/Privacy' },
  { label: 'Privacy Practices (HIPAA)', to: '/HIPAANotice' },
  { label: 'Refund Policy', to: '/RefundPolicy' },
  { label: 'Medical Disclaimer', to: '/MedicalDisclaimer' },
];

export default function PartnerLayout({ children }) {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const { headerProps, headerClass } = useFadingNav();

  useEffect(() => {
    window.scrollTo({ top: 0 });
    setOpen(false);
  }, [location.pathname]);

  return (
    <div className="flex min-h-screen flex-col bg-site-cream font-body text-site-moss antialiased">
      <div className="bg-site-moss text-site-cream">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-5 py-2.5 text-[12px] sm:px-8">
          <span className="uppercase tracking-[0.08em] text-site-cream/70">Partner HQ</span>
          <a href="https://medrevolve.com" className="inline-flex items-center gap-1.5 font-semibold hover:text-white">
            Shopping as a patient? Go to medrevolve.com <ArrowRight className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      <header {...headerProps} className={`sticky top-0 z-50 border-b border-site-moss/10 bg-site-cream/80 backdrop-blur-xl ${headerClass}`}>
        <div className="mx-auto flex h-[68px] max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
          <Link to="/" className="font-display text-[24px] font-light tracking-tight">MedRevolve</Link>

          <nav className="hidden items-center gap-4 lg:flex">
            {NAV_LEAD.map((item) => (
              <Link
                key={item.label}
                to={item.to}
                className={`whitespace-nowrap text-[13px] transition-colors duration-200 hover:text-site-moss ${
                  location.pathname === item.to ? 'font-semibold text-site-moss' : 'text-site-greige'
                }`}
              >
                {item.label}
              </Link>
            ))}
            <span className="hidden items-center gap-4 xl:flex">
              {NAV_JOIN.map((item) => (
                <Link
                  key={item.label}
                  to={item.to}
                  className={`whitespace-nowrap text-[13px] transition-colors duration-200 hover:text-site-moss ${
                    location.pathname === item.to ? 'font-semibold text-site-moss' : 'text-site-greige'
                  }`}
                >
                  {item.label}
                </Link>
              ))}
            </span>
            <span className="xl:hidden">
              <JoinNetworkMenu />
            </span>
            {NAV_TAIL.map((item) => (
              <Link
                key={item.label}
                to={item.to}
                className={`whitespace-nowrap text-[13px] transition-colors duration-200 hover:text-site-moss ${
                  location.pathname === item.to ? 'font-semibold text-site-moss' : 'text-site-greige'
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <a
              href={`tel:${B2B_CONTACT.phoneTel}`}
              className="hidden font-mono text-[12px] font-semibold text-site-moss md:inline-flex lg:hidden xl:inline-flex"
            >
              {B2B_CONTACT.phoneDisplay}
            </a>
            <Link to="/quote"
              className="hidden rounded-full border border-site-moss/30 px-5 py-2.5 text-[13px] font-medium text-site-moss transition-colors duration-500 hover:border-site-moss sm:inline-flex"
            >
              Start intake
            </Link>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-label="Toggle menu"
              className="grid h-9 w-9 place-items-center rounded-full border border-site-line lg:hidden"
            >
              {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {open && (
          <div className="border-t border-site-line bg-site-surface px-5 py-4 lg:hidden">
            <div className="grid gap-3">
              {NAV_MOBILE.map((item) => (
                <Link key={item.label} to={item.to} onClick={() => setOpen(false)} className="text-[14px]">{item.label}</Link>
              ))}
              <Link
                to="/quote"
                onClick={() => setOpen(false)}
                className="rounded-full bg-site-moss px-4 py-2.5 text-center text-[13px] font-semibold text-site-cream"
              >
                Start intake
              </Link>
              <Link
                to="/services"
                onClick={() => setOpen(false)}
                className="rounded-full border border-site-moss/30 px-4 py-2.5 text-center text-[13px] font-semibold text-site-moss"
              >
                See pricing
              </Link>
              <a href={`tel:${B2B_CONTACT.phoneTel}`} className="text-[14px] font-semibold">Call {B2B_CONTACT.phoneDisplay}</a>
              <Link to="/faq" onClick={() => setOpen(false)} className="text-[14px]">Operator FAQ</Link>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-site-line bg-site-surface">
        <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8 md:py-16">
          <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1fr_1fr]">
            <div>
              <p className="font-display text-[24px]">MedRevolve Corporation</p>
              <p className="mt-3 max-w-sm text-[13px] leading-relaxed text-site-greige">
                White-label telehealth infrastructure: clinical, pharmacy, compliance and payments under
                your brand.
              </p>
              <div className="mt-5"><SocialRow /></div>
              <Link
                to="/quote"
                className="mt-5 inline-flex rounded-full bg-site-moss px-5 py-2.5 text-[12.5px] font-semibold text-site-cream"
              >
                Start intake
              </Link>
            </div>

            {FOOTER_COLUMNS.map((column) => (
              <div key={column.title}>
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-site-greige">{column.title}</p>
                <ul className="mt-3 space-y-2 text-[13px]">
                  {column.links.map((link) => (
                    <li key={link.label}>
                      {link.to ? (
                        <Link to={link.to} className="text-site-moss transition-colors hover:text-site-rust">
                          {link.label}
                        </Link>
                      ) : (
                        <a
                          href={link.href}
                          target={link.external ? '_blank' : undefined}
                          rel={link.external ? 'noopener noreferrer' : undefined}
                          className="text-site-moss transition-colors hover:text-site-rust"
                        >
                          {link.label}
                        </a>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <ul className="mt-10 flex flex-wrap gap-x-5 gap-y-2 border-t border-site-line pt-5">
            {FOOTER_LEGAL.map((item) => (
              <li key={item.label}>
                <Link to={item.to} className="text-[12px] text-site-greige underline decoration-transparent underline-offset-4 hover:decoration-site-greige">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-5 text-[11px] leading-relaxed text-site-greige">
            Consultations and prescribing go through Qualiphy, a LegitScript-certified telehealth platform. Pharmacy Hub and Strive Pharmacy are also LegitScript-certified.
          </p>
          <p className="mt-2 text-[11px] text-site-greige">
            © {new Date().getFullYear()} MedRevolve Corporation. Clinical services are delivered by
            independently licensed providers; pharmacy fulfillment by state-licensed partners.
          </p>
        </div>
      </footer>

      <NovaWidget />
      <WhatsAppFloat />
    </div>
  );
}