import { detectSite } from '@/lib/siteContext';
import { routeSite, SITE_URLS } from '@/lib/siteBoundary';

/** Human titles/meta per hostname and route. MedRevolve Corporation everywhere.
 * Consumer content canonicalises to medrevolve.com, clinic content to
 * medrevolveb2b.com, wrong-host and private routes are noindex. */
const ORG = 'MedRevolve Corporation';
const CONSUMER_HOME = { title: 'Online care, explained before you start | ' + ORG, description: 'Weight, longevity, men and women health, hair and skin care programs. Start with an intake; a prescriber decides what, if anything, is appropriate, and pricing is discussed after that review. A prescription is never guaranteed. Call 833-MED-REV5 or ask Nova.' };
const PARTNER_HOME = { title: 'Your brand. Your telehealth business. | ' + ORG, description: 'White-label telehealth infrastructure for clinics, med spas and pharmacies, subject to signed agreements, licensing and state coverage confirmed before launch. Call 833-MED-REV5 or ask Nova.' };
const META_MAP = {
  '/shop': { title: 'Treatment categories and how intake works | ' + ORG, description: 'Browse care categories, then start an intake. Prescription products require prescriber review, pricing is discussed after that review, and a prescription is never guaranteed.' },
  '/care': { title: 'Care programs | ' + ORG, description: 'Weight, longevity, hormone, hair and skin programs. Every program starts with an intake; a prescriber decides what is appropriate and pricing follows that review.' },
  '/patient-faq': { title: 'Patient questions, answered | ' + ORG, description: 'How online care works, what a clinician decides, pricing, delivery and follow-up at MedRevolve Corporation. Call 833-MED-REV5.' },
  '/choose': { title: 'Who we help | ' + ORG, description: 'Patients, clinics, pharmacies and partners: find the right MedRevolve Corporation door.' },
  '/ask': { title: 'Ask Nova | ' + ORG, description: 'Ask Nova, the MedRevolve Corporation assistant, or call a person at 833-MED-REV5.' },
  '/subscribe': { title: 'Care notes by email or text | ' + ORG, description: 'Subscribe to MedRevolve Corporation care notes. Separate consent for email and texts; unsubscribe any time.' },
  '/services': { title: 'Platform modules for clinics | ' + ORG, description: 'Storefront, intake, clinician, pharmacy, payments and compliance modules for operator brands, scoped in a signed proposal before anything is promised.' },
  '/services/pharmacy-integration': { title: 'Pharmacy integration for telehealth brands: $799 one-time | ' + ORG, description: 'Pharmacy connectivity, catalog and pricing sync, order routing with status callbacks, and lot and inventory visibility for telehealth brands. $799 one-time, intake first, scoped in writing before anything is built.', robots: 'index, follow' },
  '/ProviderIntake': { title: 'Join the provider network | ' + ORG, description: 'Apply to join the MedRevolve Corporation provider network. Our team reviews every application, and licensing and state coverage are confirmed before any patient is booked.', robots: 'index, follow' },
  '/PharmacyIntake': { title: 'Pharmacy partnership intake | ' + ORG, description: 'Share your pharmacy details, licensing and services. Routing is set up only after a written partner agreement.', robots: 'index, follow' },
  '/launch': { title: 'Launch path for your telehealth brand | ' + ORG, description: 'How a launch is scoped, checked state by state, and timed. Timing depends on licensing, signed partners and approvals.' },
  '/quote': { title: 'Get a setup quote | ' + ORG, description: 'Tell us about your clinic or brand and get a written setup quote. No capability is promised before it is scoped and signed.' },
  '/partners': { title: 'Partner with MedRevolve Corporation | ' + ORG, description: 'Clinics, pharmacies, providers and creators: how partnering works and how to apply.' },
  '/audit': { title: 'Readiness audit | ' + ORG, description: 'A readiness review of claims, privacy, prescribing and advertising. It does not guarantee approval by any processor, pharmacy or regulator.' },
  '/free-audit': { title: 'Free clinic audit - $999 value, $0 until January 1, 2027 | ' + ORG, description: 'Free clinic audit intake for operators: entity and LLC formation status, payments and customers, services to include or skip. $999 value, $0 until January 1, 2027. Call 833-MED-REV5.' },
  '/marketing': { title: 'Marketing services for telehealth brands | ' + ORG, description: 'Campaign and content support within prescription advertising rules, with claim limits checked before anything runs.' },
  '/media-kit': { title: 'Media kit | ' + ORG, description: 'Brand assets and facts about MedRevolve Corporation for partners and press.' },
  '/faq': { title: 'Operator questions, answered | ' + ORG, description: 'For clinic and operator brands: scope, timing, licensing, pharmacy, payments and compliance readiness, confirmed in writing before launch.' },
  '/for-med-spas': { title: 'Add a weight care program to your med spa | ' + ORG, description: 'A clinician-supervised weight care program under your med spa brand, subject to licensing, signed partners and state coverage.' },
  '/trt-clinic-platform': { title: 'Start a TRT telehealth service | ' + ORG, description: 'Infrastructure for a clinician-led TRT service, with lab, licensing and pharmacy requirements confirmed before launch.' },
  '/weight-loss-clinic-platform': { title: 'Start a medical weight care clinic | ' + ORG, description: 'White-label infrastructure for a clinician-supervised weight care clinic, scoped and signed before capabilities are promised.' },
  '/iv-therapy-clinic-platform': { title: 'Add telehealth to your IV therapy clinic | ' + ORG, description: 'Add clinician-supervised programs to an IV therapy clinic, subject to licensing and state coverage.' },
  '/for-creators': { title: 'For creators with a health audience | ' + ORG, description: 'Launch a clinician-led program under your brand, with advertising claims checked and terms signed before launch.' },
  '/for-entrepreneurs': { title: 'For founders building a telehealth brand | ' + ORG, description: 'Scoped infrastructure for a new telehealth brand: storefront, intake, clinicians, pharmacy and payments where signed and licensed.' },
  '/telehealth-services-for-medspa': { title: 'Telehealth services for med spas | ' + ORG, description: 'Clinician-supervised programs for med spa brands, confirmed state by state before launch.' },
  '/Blog': { title: 'Notes for clinic operators | ' + ORG, description: 'Plain-language notes on launching and running a telehealth brand.' },
  '/Contact': { title: 'Contact MedRevolve Corporation | ' + ORG, description: 'Call 833-MED-REV5 Monday to Friday, 9 AM to 5 PM ET, ask Nova, or send a message.' },
  '/contact': { title: 'Contact MedRevolve Corporation | ' + ORG, description: 'Call 833-MED-REV5 Monday to Friday, 9 AM to 5 PM ET, ask Nova, or send a message.' },
  '/Privacy': { title: 'Privacy policy | ' + ORG, description: 'How MedRevolve Corporation handles personal and health information.' },
  '/Terms': { title: 'Terms of service | ' + ORG, description: 'The terms that apply to MedRevolve Corporation sites and services.' },
  '/HIPAANotice': { title: 'Notice of privacy practices | ' + ORG, description: 'Your privacy rights and how protected health information is used.' },
  '/MedicalDisclaimer': { title: 'Medical disclaimer | ' + ORG, description: 'Important limits: online care is not emergency care, prescriptions are not guaranteed, and compounded medicines are not FDA-approved.' },
  '/CookiePolicy': { title: 'Cookie policy | ' + ORG, description: 'How MedRevolve Corporation uses cookies and similar tools.' },
  '/RefundPolicy': { title: 'Refund policy | ' + ORG, description: 'When refunds apply at MedRevolve Corporation.' },
  '/TelehealthConsent': { title: 'Telehealth consent | ' + ORG, description: 'Review telehealth informed consent before a consultation.' },
};
const NOINDEX = ['/portal','/admin','/audiencecrm','/cart','/checkout','/dtc-cart','/message','/assessment','/intake','/oauth','/go/','/partners/workspace','/partners/review','/clinic','/vendor','/provider','/founder','/contact-center','/accountsettings','/merchantdashboard','/personalizeddemo','/phoneintake','/waitingroom','/videocall','/messages','/consultations','/myappointments','/patientportal','/questionnaire','/ruo','/catalog','/wholesale','/research'];
const NOINDEX_WORDS = ['dashboard','crm','inbox','mailbox','ads','campaignstudio','systemarchitecture','complianceaudit','projectmanagement','telephony','merchantinventory','merchantdomain','providercontracts','pharmacycontracts','provideroutreach','emailaudit','integrations','beluga','qualiphy','partnerportal','partnercompliance','payment-intake','launch/success'];
function humanize(pathname) { const last = String(pathname || '/').split('/').filter(Boolean).pop() || 'Home'; const words = last.replace(/[-_]+/g, ' ').replace(/([a-z])([A-Z])/g, '$1 $2').trim(); return words.charAt(0).toUpperCase() + words.slice(1); }
export function isNoindexPath(pathname) { const p = String(pathname || '/').toLowerCase(); return NOINDEX.some((x) => p === x || p.startsWith(x + '/') || p.startsWith(x)) || NOINDEX_WORDS.some((x) => p.includes(x)); }
export function injectSEO(pathname, overrides) {
  overrides = overrides || {};
  const site = detectSite();
  const owner = routeSite(pathname);
  const home = pathname === '/' ? (site === 'PARTNER' ? PARTNER_HOME : CONSUMER_HOME) : {};
  const meta = { ...home, ...(META_MAP[pathname] || {}), ...overrides };
  if (!meta.title) meta.title = humanize(pathname) + ' | ' + ORG;
  if (!meta.description) meta.description = site === 'PARTNER' ? PARTNER_HOME.description : CONSUMER_HOME.description;
  meta.title = String(meta.title).replace(/MedRevolve(?! Corporation)/g, ORG);
  const wrongHost = (site === 'PARTNER' && owner === 'CONSUMER') || (site === 'CONSUMER' && owner === 'PARTNER') || site === 'RUO' || owner === 'RUO';
  if (wrongHost) { meta.title = (owner === 'RUO' || site === 'RUO' ? 'Catalog closed' : owner === 'PARTNER' ? 'This is the clinic site' : 'This is the patient site') + ' | ' + ORG; meta.description = 'MedRevolve Corporation keeps patient care on medrevolve.com and clinic services on medrevolveb2b.com.'; }
  const robots = meta.robots || (wrongHost || isNoindexPath(pathname) ? 'noindex, nofollow' : 'index, follow');
  const canonicalBase = owner === 'PARTNER' ? SITE_URLS.PARTNER : owner === 'CONSUMER' ? SITE_URLS.CONSUMER : (site === 'PARTNER' ? SITE_URLS.PARTNER : SITE_URLS.CONSUMER);
  const canonical = meta.canonical || canonicalBase + (pathname === '/' ? '/' : pathname);
  document.title = meta.title;
  const setMeta = (name, content, prop) => { if (!content) return; let el = document.querySelector('meta[' + (prop || 'name') + '="' + name + '"]'); if (!el) { el = document.createElement('meta'); el.setAttribute(prop || 'name', name); document.head.appendChild(el); } el.setAttribute('content', content); };
  setMeta('description', meta.description); setMeta('robots', robots); setMeta('author', ORG);
  setMeta('og:title', meta.title, 'property'); setMeta('og:description', meta.description, 'property'); setMeta('og:url', canonical, 'property'); setMeta('og:site_name', ORG, 'property');
  if (meta.og_image) { setMeta('og:image', meta.og_image, 'property'); setMeta('twitter:image', meta.og_image); }
  setMeta('twitter:title', meta.title); setMeta('twitter:description', meta.description);
  let link = document.querySelector('link[rel="canonical"]'); if (!link) { link = document.createElement('link'); link.setAttribute('rel', 'canonical'); document.head.appendChild(link); } link.setAttribute('href', canonical);
  if (overrides.title || overrides.description) window.__mrSeoOverridePath = pathname;
  return { title: meta.title, description: meta.description, canonical, robots, site, owner };
}
export default { injectSEO, META_MAP, isNoindexPath };