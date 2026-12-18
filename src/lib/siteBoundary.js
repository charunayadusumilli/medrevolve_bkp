/**
 * Which routes belong to which site.
 *
 * medrevolve.com            → CONSUMER (patient front door)
 * medrevolveb2b.com         → PARTNER  (clinic / operator portal)
 * medrevolveruo.com         → sunset (no research store is served)
 *
 * The boundary only applies on the real hostnames. Builder preview, localhost and
 * the base44 host stay open so every page can still be previewed.
 */

export const CONSUMER_PREFIXES = [
  '/shop', '/product', '/care', '/assessment', '/intake', '/tools',
  '/cart', '/checkout', '/dtc-cart', '/start',
  '/PatientPortal', '/PatientOnboarding', '/BookAppointment', '/MyAppointments',
  '/VisitTypeSelector', '/WaitingRoom', '/VideoCall', '/Questionnaire',
  '/Messages', '/Consultations', '/patient-faq', '/portal', '/provider',
];

export const PARTNER_PREFIXES = [
  '/services', '/launch', '/quote', '/payment-intake', '/partners', '/audit',
  '/marketing', '/media-kit', '/wholesale',
  '/for-med-spas', '/trt-clinic-platform', '/weight-loss-clinic-platform',
  '/mytelemedicine-alternative', '/iv-therapy-clinic-platform',
  '/for-creators', '/for-entrepreneurs', '/telehealth-services-for-medspa',
  '/MerchantOnboardingIntake', '/MerchantDocuments', '/clinic', '/vendor',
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
 * { home, message } describing where the visitor should go instead.
 */
export function boundaryViolation(site, pathname, liveDomain) {
  if (!liveDomain) return null;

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