/** Which routes belong to which hostname.
 * medrevolve.com = CONSUMER (patients). medrevolveb2b.com = PARTNER (clinics/operators).
 * medrevolveruo.com = sunset. Boundary applies on live hostnames only; preview stays open.
 * Shared: home (hostname variant), contact, legal pages, portal front door, /choose.
 */
export const CONSUMER_PREFIXES = ['/shop','/product','/care','/assessment','/intake','/tools','/ask','/subscribe','/message','/start','/dtc-cart','/cart','/checkout','/patient-faq','/patientportal','/patientonboarding','/customerintake','/bookappointment','/myappointments','/visittypeSelector'.toLowerCase(),'/waitingroom','/videocall','/questionnaire','/portal/patient','/labs','/menopause'];
export const PARTNER_PREFIXES = ['/pharmacy-integration', '/services','/pricing','/launch','/quote','/payment-intake','/free-audit','/partners','/audit','/marketing','/media-kit','/faq','/for-med-spas','/trt-clinic-platform','/weight-loss-clinic-platform','/iv-therapy-clinic-platform','/for-creators','/for-entrepreneurs','/telehealth-services-for-medspa','/white-label-telehealth-platform','/unified-crm','/payment-processing','/telehealth-franchise','/openloop-alternative','/mytelemedicine-alternative','/forbusiness','/businessinquiry','/merchantonboarding','/merchantonboardingintake','/merchantdocuments','/merchantdemo','/university','/home','/socialkit','/creatorapplication','/partnersignup','/partnerships','/partnerprogram','/blog','/clinic','/vendor','/portal/clinic','/portal/provider','/portal/pharmacy','/portal/creator','/portal/admin','/white-label-lab-testing-med-spas','/telehealth-payment-legitscript-readiness'];
export const RUO_PREFIXES = ['/ruo','/catalog','/lab-results','/bulk-orders','/how-to-order','/track-order','/researchproducts','/research-products','/ruooverview','/ruocatalog','/ruoproduct','/ruocart','/ruocheckout','/ruocontact','/ruoinfo','/wholesale'];
export const SITE_URLS = { CONSUMER: 'https://medrevolve.com', PARTNER: 'https://medrevolveb2b.com' };
function matches(pathname, prefixes) { const p = String(pathname || '/').toLowerCase(); return prefixes.some((x) => p === x || p.startsWith(x + '/')); }
export function routeSite(pathname) { if (matches(pathname, RUO_PREFIXES)) return 'RUO'; if (String(pathname).toLowerCase() === '/checkout/success') return 'SHARED'; if (matches(pathname, CONSUMER_PREFIXES)) return 'CONSUMER'; if (matches(pathname, PARTNER_PREFIXES)) return 'PARTNER'; return 'SHARED'; }
export function boundaryViolation(site, pathname, liveDomain) {
  if (!liveDomain) return null;
  const owner = routeSite(pathname);
  if (owner === 'RUO') return { home: site === 'PARTNER' ? SITE_URLS.PARTNER : SITE_URLS.CONSUMER, title: 'That catalog is closed', message: 'MedRevolve Corporation does not sell research-use-only products on any site. Nothing here is for sale as a research material. Patient care and clinic services are available instead.', cta: 'Go to the home page' };
  if (site === 'PARTNER' && owner === 'CONSUMER') return { home: SITE_URLS.CONSUMER + pathname, title: 'This is the patient site', message: 'Treatment, intake and patient accounts live on medrevolve.com. This site is for clinics and operators.', cta: 'Continue on medrevolve.com' };
  if (site === 'CONSUMER' && owner === 'PARTNER') return { home: SITE_URLS.PARTNER + pathname, title: 'This is the clinic site', message: 'Platform services, launches and the operator portal live on medrevolveb2b.com. This site is for patients.', cta: 'Continue on medrevolveb2b.com' };
  return null;
}