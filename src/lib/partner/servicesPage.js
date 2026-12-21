import { PARTNER_SERVICES, PLATFORM_SERVICES, BUNDLE_SERVICE, QUOTE_ONLY_SERVICES } from './offerings';

const ALL = [...PARTNER_SERVICES, ...PLATFORM_SERVICES, BUNDLE_SERVICE, ...QUOTE_ONLY_SERVICES];

function pick(slugs) {
  return slugs.map((slug) => ALL.find((service) => service.slug === slug)).filter(Boolean);
}

/** /services renders the thirteen priced services, the optional package, then quote-only work. */
export const SERVICES_PAGE_GROUPS = [
  {
    label: 'Platform services',
    services: pick([
      'llc-formation',
      'website',
      'provider-setup',
      'pharmacy-integration',
      'payment-integration',
      'legitscript-buildout',
      'compliance',
      'marketing-engine',
      'portal-crm',
      'contact-center',
      'labs',
      'training',
    ]),
  },
  {
    label: 'Optional package',
    services: pick(['full-platform-bundle']),
  },
  {
    label: 'Quoted after intake',
    services: pick([
      'readiness-audit',
      'custom-development',
      'development-retainer',
      'product-integration',
      'marketing-integration',
    ]),
  },
];

/** The same services, flattened, used by the detail blocks and the media kits. */
export const SERVICES_PAGE_CATALOG = SERVICES_PAGE_GROUPS.flatMap((group) =>
  group.services.map((service) => ({ ...service, group: group.label }))
);

/** Short slugs used by /media-kit/<slug>. */
export const MEDIA_KIT_SLUGS = {
  'readiness-audit': 'audit',
  'custom-development': 'development',
  'development-retainer': 'retainer',
  'marketing-engine': 'marketing',
  'legitscript-buildout': 'legitscript',
  'pharmacy-integration': 'pharmacy-integration',
  'llc-formation': 'llc',
  'payment-integration': 'payment-integration',
  'product-integration': 'product-integration',
  'marketing-integration': 'marketing-integration',
  'full-platform-bundle': 'full-bundle',
};

export function getServiceByMediaSlug(mediaSlug) {
  const entry = Object.entries(MEDIA_KIT_SLUGS).find(([, short]) => short === mediaSlug);
  if (!entry) return null;
  return SERVICES_PAGE_CATALOG.find((service) => service.slug === entry[0]) || null;
}

export function mediaKitSlug(serviceSlug) {
  return MEDIA_KIT_SLUGS[serviceSlug] || serviceSlug;
}