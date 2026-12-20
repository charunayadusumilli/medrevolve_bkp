import React, { useEffect, useMemo } from 'react';
import ServicesHero from '@/components/b2b/ServicesHero';
import PlatformStatement from '@/components/b2b/PlatformStatement';
import PlatformIsIsNot from '@/components/b2b/PlatformIsIsNot';
import ServicePricingRows from '@/components/b2b/ServicePricingRows';
import ServiceDetailBlock from '@/components/b2b/ServiceDetailBlock';
import ServicesCloseOut from '@/components/b2b/ServicesCloseOut';
import ContactBand from '@/components/b2b/ContactBand';
import LaunchOfferBanner from '@/components/b2b/LaunchOfferBanner';
import TelehealthSupport from '@/components/b2b/TelehealthSupport';
import { SERVICES_PAGE_GROUPS, SERVICES_PAGE_CATALOG } from '@/lib/partner/servicesPage';
import { PRICE_NOTE } from '@/lib/partner/offerings';
import { applyStoreSeo } from '@/lib/storefront/seo';
import useServiceCatalog, { withCatalogPrice } from '@/hooks/useServiceCatalog';

export default function Services() {
  const catalog = useServiceCatalog();

  // Prices render from the ServiceCatalog entity, never from a literal.
  const groups = useMemo(
    () =>
      SERVICES_PAGE_GROUPS.map((group) => ({
        ...group,
        services: group.services.map((service) => withCatalogPrice(service, catalog)),
      })),
    [catalog]
  );
  const detailCatalog = useMemo(
    () => SERVICES_PAGE_CATALOG.map((service) => withCatalogPrice(service, catalog)),
    [catalog]
  );

  useEffect(() => {
    applyStoreSeo({
      title: 'Platform modules and prices — MedRevolve',
      description:
        'Every MedRevolve platform service, priced in full from $499: LLC formation, website, provider setup, pharmacy integration, payments, LegitScript readiness, compliance, marketing launch, portal, contact center, labs and training. The whole-platform package is optional at $4,999. Intake first, no card required.',
      path: '/services',
    });
  }, []);

  useEffect(() => {
    if (!window.location.hash) return;
    const target = document.querySelector(window.location.hash);
    if (target) target.scrollIntoView({ behavior: 'smooth' });
  }, []);

  return (
    <>
      <LaunchOfferBanner />
      <ServicesHero />
      <PlatformStatement />
      <PlatformIsIsNot />

      <section className="bg-site-cream">
        <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8 md:py-16">
          <div className="space-y-10">
            {groups.map((group) => (
              <ServicePricingRows key={group.label} label={group.label} services={group.services} />
            ))}
          </div>

          <p className="mt-6 max-w-3xl text-[12px] leading-relaxed text-site-greige">{PRICE_NOTE}</p>
        </div>
      </section>

      <section className="border-t border-site-line bg-site-cream">
        <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8 md:py-16">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-site-rust">
            Service detail
          </p>
          <h2 className="mt-3 max-w-2xl font-display text-[30px] leading-tight tracking-tight text-site-moss sm:text-[38px]">
            What each one actually includes.
          </h2>

          <div className="mt-8 space-y-6">
            {detailCatalog.map((service) => (
              <ServiceDetailBlock key={service.slug} service={service} />
            ))}
          </div>
        </div>
      </section>

      <TelehealthSupport />

      <ServicesCloseOut />
      <ContactBand />
    </>
  );
}