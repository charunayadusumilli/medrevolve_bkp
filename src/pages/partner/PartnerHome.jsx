import React, { useEffect } from 'react';
import { applyStoreSeo } from '@/lib/storefront/seo';
import ScrollFilm from '@/components/film/ScrollFilm';

/**
 * medrevolveb2b.com home: full-screen chapters only.
 * Opening → Storefront → Clinicians → Pharmacy → Payments → Compliance
 * → Operations (B2B portal owns customers & services; medrevolve.com
 * intake flows back into one unified, resumable record) → Contact.
 * The previous stacked sections live in src/components/b2b and can be
 * restored from the checkpoint "Before mood-board chapters redesign".
 */
export default function PartnerHome() {
  useEffect(() => {
    applyStoreSeo({
      title: 'MedRevolve — the white-label telehealth platform for operator brands',
      description:
        'MedRevolve is a white-label telehealth platform: branded storefront, providers onboarded through credentialing, pharmacy onboarding, healthcare-ready payments and compliance — with a B2B portal that owns your customers and services, unified records and resumable patient journeys.',
      path: '/',
    });
  }, []);

  return <ScrollFilm variant="partner" />;
}