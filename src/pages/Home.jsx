import React from 'react';
import SEOHead from '@/components/SEOHead';
import LaunchHome from '@/components/home/launch/LaunchHome';

// Previous homepage sections (PlatformHero, WhatWeRun, BuiltFor, WhyOperators, PlatformCTABand)
// still live in src/components/home/b2b and can be restored from the checkpoint
// "Before homepage redesign (previous launch homepage)".
export default function Home() {
  return (
    <>
      <SEOHead
        title="Your brand. Your telehealth business. | MedRevolve Corporation"
        description="White-label telehealth infrastructure for clinics, med spas and pharmacies: your branded site, provider and pharmacy arrangements, healthcare-ready payments and compliance readiness. Every arrangement depends on signed agreements, credentialing and licensing, and timing is confirmed in writing. Book a call for your setup quote."
        ogImage="https://medrevolve.com/social/03-patient-journey.png"
      />
      <LaunchHome />
    </>
  );
}