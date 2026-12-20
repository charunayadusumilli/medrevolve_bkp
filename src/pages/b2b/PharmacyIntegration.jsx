import React, { useEffect } from 'react';
import PharmacyHero from '@/components/b2b/pharmacy/PharmacyHero';
import PharmacyCoverage from '@/components/b2b/pharmacy/PharmacyCoverage';
import PharmacyArchitecture from '@/components/b2b/pharmacy/PharmacyArchitecture';
import PharmacyFees from '@/components/b2b/pharmacy/PharmacyFees';
import PharmacySteps from '@/components/b2b/pharmacy/PharmacySteps';
import PharmacyRelated from '@/components/b2b/pharmacy/PharmacyRelated';
import PharmacyFaq from '@/components/b2b/pharmacy/PharmacyFaq';
import PharmacyClose from '@/components/b2b/pharmacy/PharmacyClose';
import { PHARMACY_FAQS } from '@/lib/partner/pharmacyIntegration';
import { applyStoreSeo } from '@/lib/storefront/seo';

/** $799 pharmacy integration landing page — one fixed setup fee, intake before payment. */
export default function PharmacyIntegration() {
  useEffect(() => {
    applyStoreSeo({
      title: 'Pharmacy integration for telehealth brands: $799 one-time | MedRevolve',
      description:
        'Pharmacy connectivity, catalog and pricing sync, order routing with status callbacks, and lot and inventory visibility for telehealth brands. $799 one-time, intake first, no card required for a quote.',
      path: '/services/pharmacy-integration',
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: PHARMACY_FAQS.map((item) => ({
          '@type': 'Question',
          name: item.q,
          acceptedAnswer: { '@type': 'Answer', text: item.a },
        })),
      },
    });
  }, []);

  return (
    <>
      <PharmacyHero />
      <PharmacyCoverage />
      <PharmacyArchitecture />
      <PharmacyFees />
      <PharmacySteps />
      <PharmacyRelated />
      <PharmacyFaq />
      <PharmacyClose />
    </>
  );
}