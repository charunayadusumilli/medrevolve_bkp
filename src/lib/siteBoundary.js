/**
 * Which routes belong to which site.
 *
 * medrevolve.com      → CONSUMER (patient front door)
 * medrevolveb2b.com   → PARTNER  (clinic / operator portal)
 * medrevolveruo.com   → sunset (no research store is served on any domain)
 *
 * The boundary only applies on the real hostnames. Builder preview, localhost and
 * the base44 host stay open so every page can still be previewed.
 *
 * Signed-in portals (/portal/*) are shared: each account only sees the portals it holds.
 */

export const CONSUMER_PREFIXES = [
  '/shop', '/product', '/care', '/assessment', '/intake', '/tools',
  '/cart', '/checkout', '/dtc-cart', '/start',
  '/PatientPortal', '/PatientOnboarding', '/BookAppointment', '/MyAppointments',
  '/VisitTypeSelector', '/WaitingRoom', '/VideoCall', '/Questionnaire',
  '/Messages', '/Consultations', '/patient-faq',
];

export const PARTNER_PREFIXES = [
  '/services', '/launch', '/quote', '/payment-intake', '/partners', '/audit',
  '/marketing', '/media-kit', '/wholesale',
  '/for-med-spas', '/trt-clinic-platform', '/weight-loss-clinic-platform',
  '/mytelemedicine-alternative', '/iv-therapy-clinic-platform',
  '/for-creators', '/for-entrepreneurs', '/telehealth-services-for-medspa',
  '/MerchantOnboardingIntake', '/MerchantDocuments', '/clinic', '/vendor',
  '/portal/clinic', '/portal/provider', '/portal/pharmacy', '/portal/creator', '/portal/admin',
];

/** Research-use-only paths: retired everywhere, on every live hostname. */
export const RUO_PREFIXES = [
  '/ruo', '/catalog', '/lab-results', '/bulk-orders', '/how-to-order',
  '/track-order', '/ResearchProducts', '/research-products',
];

export const SITE_URLS = {
  CONSUMER: 'https://medrevolve.com',
  PARTNER: 'https://medrevolveb2b.com',
};

function matches(pathname, prefixes) {
  return prefixes.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}

/**
 * Returns null when the path is allowed on this site, otherwise
 * { home, title, message, cta } describing where the visitor should go instead.
 */
export function boundaryViolation(site, pathname, liveDomain) {
  if (!liveDomain) return null;

  if (matches(pathname, RUO_PREFIXES)) {
    return {
      home: site === 'PARTNER' ? SITE_URLS.PARTNER : SITE_URLS.CONSUMER,
      title: 'That catalog is closed',
      message:
        'MedRevolve does not offer research-use-only products on any site. Clinical care and partner services are available instead.',
      cta: 'Go to the home page',
    };
  }

  if (site === 'PARTNER' && matches(pathname, CONSUMER_PREFIXES)) {
    return {
      home: SITE_URLS.CONSUMER,
      title: 'This is the patient site',
      message: 'Treatment, intake and patient accounts live on medrevolve.com. This portal is for clinics and operators.',
      cta: 'Go to medrevolve.com',
    };
  }

  if (site === 'CONSUMER' && matches(pathname, PARTNER_PREFIXES)) {
    return {
      home: SITE_URLS.PARTNER,
      title: 'This is the clinic site',
      message: 'Platform pricing, launches and the operator portal live on medrevolveb2b.com. This site is for patients.',
      cta: 'Go to medrevolveb2b.com',
    };
  }

  return null;
}