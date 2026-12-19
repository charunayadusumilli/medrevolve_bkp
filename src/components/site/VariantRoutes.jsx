import React from 'react';
import { useSite } from '@/lib/siteContext';
import ConsumerLayout from '@/components/consumer/ConsumerLayout';
import PartnerLayout from '@/components/partner/PartnerLayout';
import ConsumerHome from '@/pages/consumer/ConsumerHome';
import ConsumerCheckout from '@/pages/consumer/ConsumerCheckout';
import PartnerHome from '@/pages/partner/PartnerHome';
import StoreCart from '@/pages/storefront/StoreCart';
import CheckoutSuccess from '@/pages/checkout/CheckoutSuccess';
import Contact from '@/pages/Contact';
import Layout from '@/Layout';

/** Hostname decides which site a shared route renders: patient site or operator site. */

export function SiteHome() {
  const { site } = useSite();
  if (site === 'PARTNER') return <PartnerLayout><PartnerHome /></PartnerLayout>;
  return <ConsumerLayout><ConsumerHome /></ConsumerLayout>;
}

export function SiteCart() {
  return <ConsumerLayout><StoreCart /></ConsumerLayout>;
}

export function SiteCheckout() {
  return <ConsumerLayout><ConsumerCheckout /></ConsumerLayout>;
}

export function SiteCheckoutSuccess() {
  const { site } = useSite();
  if (site === 'PARTNER') return <PartnerLayout><CheckoutSuccess /></PartnerLayout>;
  return <ConsumerLayout><CheckoutSuccess /></ConsumerLayout>;
}

export function SiteContact() {
  const { site } = useSite();
  if (site === 'PARTNER') return <PartnerLayout><Contact /></PartnerLayout>;
  return <ConsumerLayout><Contact /></ConsumerLayout>;
}

export function ConsumerShell({ children }) {
  return <ConsumerLayout>{children}</ConsumerLayout>;
}