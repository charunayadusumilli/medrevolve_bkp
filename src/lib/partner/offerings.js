// Single source of truth for the medrevolveb2b.com offer.
//
// Intake first: no service is bought from a link on this site. Every service
// button starts /quote, and payment is only ever offered after a completed
// intake and a written quote. There are no hosted checkout URLs in this file.
//
// The twelve individual services below are the only priced offerings. Anything
// else is quoted after intake and carries no price. The $4,999 whole-platform
// package is optional: never the default, never pre-selected, never required.

export const QUOTE_PATH = '/quote';

export const quoteHref = (serviceSlug) =>
  serviceSlug ? `${QUOTE_PATH}?service=${serviceSlug}` : QUOTE_PATH;

export const RUO_CATALOG_URL = 'https://medrevolveruo.com/catalog';

export const RUO_DISCLAIMER =
  'All products are sold for research and laboratory use only. Not for human consumption. Not for diagnostic or therapeutic use. Not FDA-approved.';

export const STRIPE_DISCLOSURE =
  'Intake first, no card required. Payment is offered only after your intake is complete and your written quote is confirmed. Prices in USD, excluding taxes. Cash-pay, insurance and hybrid businesses are all welcome.';

/**
 * The optional whole-platform package. Display copy only: nothing is charged
 * from this site, and it is never selected for the visitor.
 */
export const LAUNCH_OFFER = {
  code: 'launch-2026-12',
  price: '$4,999',
  label: 'Optional package',
  path: QUOTE_PATH,
  headline: 'Every platform service in one engagement, optional at $4,999.',
  support: 'Optional only: never the default and never required. Ongoing terms are set out in your proposal.',
};

export function launchOfferActive() {
  return true;
}

export function launchHref(serviceSlug) {
  return quoteHref(serviceSlug);
}

export const RUO_CATEGORIES = [
  {
    name: 'GLP-1 compounds',
    blurb: 'Reference-standard GLP-1 materials supplied as lyophilized powder in sealed vials, per lot.',
  },
  {
    name: 'Peptide compounds',
    blurb: 'Research peptides with identity and purity documentation issued against each batch.',
  },
  {
    name: 'Longevity compounds',
    blurb: 'Materials used in cellular, metabolic and aging research models. Laboratory supply only.',
  },
  {
    name: 'Lab supplies',
    blurb: 'Bacteriostatic water, vials and preparation consumables for laboratory handling.',
  },
];

/** Volume ladder shown on the B2B site. The RUO storefront prices per SKU tier. */
export const VOLUME_TIERS = [
  { qty: '1-4 vials', discount: 'List price', note: 'Standard catalog price' },
  { qty: '5-9 vials', discount: '10% off', note: 'Applies per order, per compound' },
  { qty: '10-24 vials', discount: '15% off', note: 'Applies per order, per compound' },
  { qty: '25+ vials', discount: '20% off', note: 'Applies per order, per compound' },
];

export const COA_CONTENTS = [
  'Lot number',
  'Purity percentage',
  'Test method',
  'Testing lab',
  'Date of analysis',
];

export const AUDIT_CAVEAT =
  'This is a readiness review. It does not guarantee approval by any processor or acquirer.';

/** Intake first: every service button starts the quote journey. */
const quoteButton = (slug) => [
  { label: 'Start intake - quote this first', url: quoteHref(slug), internal: true },
];

const svc = (slug, name, price, ballpark, summary, detail, included) => ({
  slug,
  name,
  price,
  ballpark,
  summary,
  detail,
  included,
  payments: quoteButton(slug),
});

/** The first six individual services. */
export const PARTNER_SERVICES = [
  svc(
    'llc-formation',
    'LLC formation',
    '$699 + state fees',
    'About $699 plus state filing fees',
    'Form the entity and stand the platform up under your own brand.',
    'Entity formation filing and platform setup. State filing fees are billed at cost.',
    [
      'Entity formation filing',
      'Platform setup under your brand',
      'Account, access and domain configuration',
      'Entity documents ready to hand to a processor',
    ]
  ),
  svc(
    'website',
    'Website',
    '$1,499',
    'About $1,499, one time',
    'Your branded storefront, built and live on your own domain.',
    'Branded storefront build: pages, service pages, intake entry and the required policy pages.',
    [
      'Branded site on your own domain',
      'Service and product pages',
      'Intake entry and consent steps',
      'Policy, disclosure and contact pages',
    ]
  ),
  svc(
    'provider-setup',
    'Provider / PC setup',
    '$1,299',
    'About $1,299, one time',
    'Provider onboarding and the professional corporation structure that delivers the care.',
    'Provider agreements, PC structure and the state coverage list your operation is confirmed for.',
    [
      'Provider agreements and onboarding',
      'PC structure and clinical oversight setup',
      'State coverage confirmed before a patient is booked',
      'Scheduling and visit flow configuration',
    ]
  ),
  svc(
    'pharmacy-integration',
    'Pharmacy integration',
    '$799',
    'About $799, one time',
    'Connected pharmacy supply so orders route themselves and catalogs stay in sync.',
    'Pharmacy connectivity, catalog sync and order routing with a licensed pharmacy partner.',
    [
      'Pharmacy connectivity',
      'Catalog and pricing sync',
      'Order routing and status callbacks',
      'Lot and inventory visibility',
    ]
  ),
  svc(
    'payment-integration',
    'Payments',
    '$599',
    'About $599, one time',
    'Card processing configured, tested and live on your own checkout.',
    'Merchant configuration, payment rails and go-live support. Approval is decided by the processor.',
    [
      'Merchant account configuration',
      'Payment rails and routing',
      'Test transactions and go-live support',
      'Refund and dispute workflow setup',
    ]
  ),
  svc(
    'legitscript-buildout',
    'LegitScript readiness',
    '$799 + fees',
    'About $799 plus third-party fees',
    'LegitScript and merchant-account readiness for regulated telehealth categories.',
    'Readiness build for a regulated category: documentation, registration and application support. Third-party fees are billed at cost and approval is not guaranteed.',
    [
      'Separate merchant account readiness',
      'Pharmacy tie-ins for verification',
      'Compliance registration and documentation',
      'Application support through review',
    ]
  ),
];

/** The remaining six individual services. */
export const PLATFORM_SERVICES = [
  svc(
    'compliance',
    'Compliance',
    '$999',
    'About $999, one time',
    'A launch compliance review of your site, forms and ads, with a written fix list.',
    'Review of site, intake forms, disclosures and ad copy against telehealth, privacy and advertising rules. Not legal advice.',
    [
      'Written findings with the page each one sits on',
      'Required disclosures and policy pages',
      'Intake consent and age-gate review',
      'Prioritised fix list for your team',
    ]
  ),
  svc(
    'marketing-engine',
    'Marketing launch',
    '$799',
    'About $799, one time',
    'Launch marketing built and running: channels set up, creative and lifecycle flows shipped.',
    'Channel setup, creative and lifecycle flows for your launch. Ad spend is paid to the platforms and kept separate from the service fee.',
    [
      'Channel setup for the platforms you choose',
      'Launch creative and copy, reviewed for claims',
      'Lifecycle and follow-up flows',
      'Reporting in plain English',
    ]
  ),
  svc(
    'portal-crm',
    'Portal / CRM',
    '$999',
    'About $999, one time',
    'Your own login for sales, customers, products and team access in one place.',
    'Operator portal: orders, revenue, refunds, customers, products and team roles.',
    [
      'Sales, orders and refunds view',
      'Customer list with order history',
      'Products, prices and availability controls',
      'Team access and reports',
    ]
  ),
  svc(
    'contact-center',
    'Contact center',
    '$699',
    'About $699, one time',
    'One inbox and one queue for calls, messages and follow-up, routed by persona.',
    'Contact center setup: channels, queues, routing rules and the handoff to a person.',
    [
      'Channel and queue configuration',
      'Routing by persona and topic',
      'Human handoff rules',
      'Interaction timeline per contact',
    ]
  ),
  svc(
    'labs',
    'Labs',
    '$699',
    'About $699, one time',
    'Lab ordering and results routing for the services that need them.',
    'Lab partner connection, order flow and results routing into the patient record.',
    [
      'Lab partner connection',
      'Order flow for the services that need it',
      'Results routing',
      'Patient and provider visibility',
    ]
  ),
  svc(
    'training',
    'Training',
    '$499',
    'About $499, one time',
    'Team training on the platform, intake handling and claim-safe communication.',
    'Training modules and a walkthrough for the people running your operation day to day.',
    [
      'Platform walkthrough for your team',
      'Intake and escalation handling',
      'Claim-safe communication guidance',
      'Written reference material',
    ]
  ),
];

/** Optional, never required, never pre-selected. */
export const BUNDLE_SERVICE = {
  slug: 'full-platform-bundle',
  name: 'Whole-platform package (optional)',
  price: '$4,999 one-time',
  ballpark: 'Optional. $4,999 one time; ongoing terms are set out in your proposal.',
  summary:
    'Every platform service in one engagement, if you would rather not buy them one by one. Optional.',
  detail:
    'One onboarding across every platform service for a single optional $4,999 fee. Ongoing terms are set out in your proposal.',
  included: [
    'Every platform service in one onboarding',
    'Single point of contact',
    'One onboarding schedule across services',
    'Optional: individual services are quoted separately',
  ],
  payments: quoteButton('full-platform-bundle'),
  optional: true,
};

/**
 * Services that are no longer individually priced. They stay resolvable so old
 * links keep working, but they carry no price and are quoted after intake.
 */
const quoteOnly = (slug, name, summary, detail, included) => ({
  slug,
  name,
  price: 'Quoted after intake',
  ballpark: 'Quoted after intake',
  summary,
  detail,
  included,
  payments: quoteButton(slug),
  quoteOnly: true,
});

export const QUOTE_ONLY_SERVICES = [
  quoteOnly(
    'readiness-audit',
    'Platform readiness review',
    'A written review of your storefront and checkout, scoped and quoted after intake.',
    'PCI configuration review, required policy and disclosure pages, checkout and cart review, and a written remediation report.',
    [
      'Checkout, cart and payment configuration review',
      'Required policy, disclosure and contact pages',
      'Refund, subscription and cancellation terms',
      'Written remediation report with prioritised fixes',
    ]
  ),
  quoteOnly(
    'custom-development',
    'Custom development',
    'Hands-on build work on your storefront, integrations and internal tools.',
    'Scoped and quoted after intake, against your written requirements.',
    [
      'Storefront and checkout changes',
      'Integration and API work',
      'Internal tools and automations',
      'Scoped before any work begins',
    ]
  ),
  quoteOnly(
    'development-retainer',
    'Development retainer',
    'A standing development team for operators shipping continuously.',
    'Scoped and quoted after intake, against your roadmap.',
    [
      'A standing monthly development capacity',
      'Priority queue ahead of project work',
      'Monthly work report',
      'Scoped before any work begins',
    ]
  ),
  quoteOnly(
    'product-integration',
    'Product integration',
    'Your catalog built and imported, ready to sell on day one.',
    'Scoped and quoted after intake, once the catalog size is known.',
    [
      'Catalog structure build',
      'Product data import',
      'Pricing tiers and availability rules',
      'Category and collection setup',
    ]
  ),
  quoteOnly(
    'marketing-integration',
    'Marketing integration',
    'Channels, tracking and lifecycle flows wired into your existing stack.',
    'Scoped and quoted after intake, once your current stack is reviewed.',
    [
      'Channel connections and sending setup',
      'Tracking and attribution',
      'Lifecycle flows for leads and repeat buyers',
      'Consent capture for SMS and email',
    ]
  ),
];

const groupFor = (service) => {
  if (service.slug === BUNDLE_SERVICE.slug) return 'Optional package';
  if (service.quoteOnly) return 'Quoted after intake';
  return 'Platform services';
};

/** The twelve priced services, then the optional package, then quote-only work. */
export const SERVICE_CATALOG = [
  ...PARTNER_SERVICES,
  ...PLATFORM_SERVICES,
  BUNDLE_SERVICE,
  ...QUOTE_ONLY_SERVICES,
].map((service) => ({ ...service, group: groupFor(service) }));

export function getService(slug) {
  return SERVICE_CATALOG.find((service) => service.slug === slug) || null;
}

export const PRICE_NOTE =
  'Intake first, no card required: every service starts with a quote, never a checkout. All prices in USD, excluding applicable taxes and third-party state or filing fees. Cash-pay, insurance and hybrid businesses are all welcome; your model never blocks a quote. Marketing ad spend is separate from service fees. Anything not priced above is quoted after intake.';

/** Service interests offered on the referral and partner forms. */
export const SERVICE_OPTIONS = [
  'LLC formation',
  'Website',
  'Provider / PC setup',
  'Pharmacy integration',
  'Payments',
  'LegitScript readiness',
  'Compliance',
  'Marketing launch',
  'Portal / CRM',
  'Contact center',
  'Labs',
  'Training',
  'Whole-platform package (optional)',
];

export const PROOF_POINTS = [
  {
    title: 'Independent licensed providers',
    detail: 'Every encounter is delivered by a provider licensed in the patient state of record.',
  },
  {
    title: 'State-licensed 503A compounding pharmacies',
    detail: 'Compounding is fulfilled by licensed 503A pharmacies, never by an unlicensed reseller.',
  },
  {
    title: 'Your business model, your choice',
    detail: 'Cash-pay, insurance and hybrid businesses are all welcome. Your model never blocks intake or a quote.',
  },
  {
    title: 'Written agreements, documented audit trail',
    detail: 'Service agreements, BAAs and compliance records are signed and retained per engagement.',
  },
];

export const B2B_CONTACT = {
  phoneDisplay: '833-MED-REV5',
  phoneTel: '+18336337385',
  email: 'rned@medrevolve.com',
};

/* Marketing is the main service, by channel. Ad spend per selected channel, separate from service fees. */
export const AD_SPEND_PER_CHANNEL_USD = 100;
export const MARKETING_CHANNELS = [
  { slug: 'meta', name: 'Meta', summary: 'Facebook and Instagram campaigns, audiences and creative testing.' },
  { slug: 'google', name: 'Google', summary: 'Search and YouTube campaigns for people actively looking.' },
  { slug: 'tiktok', name: 'TikTok', summary: 'Short-form video campaigns and creator-style creative.' },
  { slug: 'threads', name: 'Threads', summary: 'Threads posts, conversation and profile growth.' },
  { slug: 'x', name: 'X', summary: 'X posts, campaigns and conversation.' },
  { slug: 'email', name: 'Email', summary: 'Lifecycle email flows, campaigns and list follow-up.' },
  { slug: 'sms', name: 'SMS', summary: 'Consented text campaigns and follow-up flows.' },
  { slug: 'seo', name: 'SEO', summary: 'Search pages, local visibility and content that ranks.' },
  { slug: 'creative', name: 'Creative', summary: 'Ad creative, copy, graphics and landing-page assets.' },
];

/**
 * The approved one-time rate for every priced service. Quote totals are
 * computed from this map and nothing else.
 */
export const SERVICE_PRICING_USD = {
  'llc-formation': { setup: 699, monthly: 0 },
  website: { setup: 1499, monthly: 0 },
  'provider-setup': { setup: 1299, monthly: 0 },
  'pharmacy-integration': { setup: 799, monthly: 0 },
  'payment-integration': { setup: 599, monthly: 0 },
  'legitscript-buildout': { setup: 799, monthly: 0 },
  compliance: { setup: 999, monthly: 0 },
  'marketing-engine': { setup: 799, monthly: 0 },
  'portal-crm': { setup: 999, monthly: 0 },
  'contact-center': { setup: 699, monthly: 0 },
  labs: { setup: 699, monthly: 0 },
  training: { setup: 499, monthly: 0 },
  'full-platform-bundle': { setup: 4999, monthly: 0 },
};