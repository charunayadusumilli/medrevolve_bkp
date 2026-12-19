import React, { createContext, useContext, useMemo } from 'react';
import { WHATSAPP_URL } from '@/lib/contactConfig';

const WHATSAPP_NUMBER = '';
function waLink() { return WHATSAPP_URL; }

export const SITES = {
  CONSUMER: { key: 'CONSUMER', brand: 'MedRevolve Corporation', domain: 'medrevolve.com', whatsapp: waLink(), whatsappMessage: 'I need help with my order', cartNamespace: 'consumer' },
  PARTNER: { key: 'PARTNER', brand: 'MedRevolve Corporation', domain: 'medrevolveb2b.com', whatsapp: waLink(), whatsappMessage: 'I want a demo', cartNamespace: 'partner' },
  RUO: { key: 'RUO', brand: 'MedRevolve Corporation', domain: 'medrevolveruo.com', whatsapp: waLink(), whatsappMessage: 'I need help', cartNamespace: 'ruo' },
};

/** Hostname decides the site. The ?site= preview override works only off the
 * live hostnames, so it can never smuggle the other site across a live domain. */
export function detectSite(hostname, search) {
  const h = String(hostname || window.location.hostname || '').toLowerCase();
  const live = h.endsWith('medrevolve.com') || h.endsWith('medrevolveb2b.com') || h.endsWith('medrevolveruo.com');
  if (!live) {
    const override = new URLSearchParams(search || window.location.search || '').get('site');
    if (override && SITES[override.toUpperCase()]) return override.toUpperCase();
  }
  if (h === 'medrevolveruo.com' || h.endsWith('.medrevolveruo.com') || h.startsWith('ruo.')) return 'RUO';
  if (h === 'medrevolveb2b.com' || h.endsWith('.medrevolveb2b.com') || h.startsWith('b2b.')) return 'PARTNER';
  return 'CONSUMER';
}

const SiteContext = createContext({ site: 'CONSUMER', ...SITES.CONSUMER });
export function SiteProvider({ children }) {
  const value = useMemo(() => { const site = detectSite(); return { site, ...SITES[site] }; }, []);
  return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>;
}
export function useSite() { return useContext(SiteContext); }
export { WHATSAPP_NUMBER, waLink };
