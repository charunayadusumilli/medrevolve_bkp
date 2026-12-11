import React, { useEffect } from 'react';
import { applyStoreSeo } from '@/lib/storefront/seo';
import PlatformHero from '@/components/b2b/PlatformHero';
import PlatformStatement from '@/components/b2b/PlatformStatement';
import PlatformIsIsNot from '@/components/b2b/PlatformIsIsNot';
import ServicesLanding from '@/components/b2b/ServicesLanding';
import ComplianceMonitoring from '@/components/b2b/ComplianceMonitoring';
import RuoSection from '@/components/b2b/RuoSection';
import ProofPoints from '@/components/b2b/ProofPoints';
import ContactBand from '@/components/b2b/ContactBand';
import LaunchOfferBanner from '@/components/b2b/LaunchOfferBanner';
import TelehealthSupport from '@/components/b2b/TelehealthSupport';

export default function PartnerHome() {
  useEffect(() => {
    applyStoreSeo({
      title: 'MedRevolve — the white-label telehealth platform for operator brands',
      description:
        'MedRevolve is a white-label telehealth platform: branded storefront and portal, licensed provider network, 503A pharmacy fulfillment, intake and EMR, healthcare-ready payments and compliance monitoring.',
      path: '/',
    });
  }, []);

  return (
    <>
      <LaunchOfferBanner />
      <PlatformHero />
      <PlatformStatement />
      <PlatformIsIsNot />
      <ServicesLanding />
      <TelehealthSupport />
      <ComplianceMonitoring />
      <RuoSection />
      <ProofPoints />
      <ContactBand />
    </>
  );
}