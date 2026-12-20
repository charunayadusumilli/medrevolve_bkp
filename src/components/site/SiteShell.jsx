import React from 'react';
import { useSite } from '@/lib/siteContext';
import ConsumerLayout from '@/components/consumer/ConsumerLayout';
import PartnerLayout from '@/components/partner/PartnerLayout';

/** Hostname decides the header and footer for a shared route (provider / pharmacy intake). */
export default function SiteShell({ children }) {
  const { site } = useSite();
  if (site === 'PARTNER') return <PartnerLayout>{children}</PartnerLayout>;
  return <ConsumerLayout>{children}</ConsumerLayout>;
}