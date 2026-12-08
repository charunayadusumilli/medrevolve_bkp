import React, { useEffect } from 'react';
import { applyStoreSeo } from '@/lib/storefront/seo';
import PlatformHero from '@/components/b2b/PlatformHero';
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
      title: 'MedRevolve — complete telehealth support for your business',
      description:
        'Company setup, storefront, licensed providers, pharmacy, payments, compliance, marketing and support for your telehealth brand. One task or the full build.',
      path: '/',
    });
  }, []);

  return (
    <>
      <LaunchOfferBanner />
      <PlatformHero />
      <ServicesLanding />
      <TelehealthSupport />
      <ComplianceMonitoring />
      <RuoSection />
      <ProofPoints />
      <ContactBand />
    </>
  );
}