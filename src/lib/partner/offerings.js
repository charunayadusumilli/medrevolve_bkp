// Single source of truth for the medrevolveb2b.com offer.
// Prices are rendered as text on purpose so they stay searchable and readable.
// Checkout is hosted on Stripe — no card data touches this site.

export const RUO_CATALOG_URL = 'https://medrevolveruo.com/catalog';

export const RUO_DISCLAIMER =
  'All products are sold for research and laboratory use only. Not for human consumption. Not for diagnostic or therapeutic use. Not FDA-approved.';

export const STRIPE_DISCLOSURE =
  'Secure checkout hosted by Stripe. Prices in USD, excluding taxes. Cash-pay, insurance and hybrid businesses are all welcome.';

const PAY = {
  audit: 'https://buy.stripe.com/5kQ28r4vk89X7P6dN22ZO00',
  devBlock: 'https://buy.stripe.com/6oU8wP0f4ai52uM9wM2ZO01',
  retainer: 'https://buy.stripe.com/3cI5kD3rg2PDfhy10g2ZO02',
  marketingSetup: 'https://buy.stripe.com/3cIaEX2nc61P6L26kA2ZO03',
  marketingMonthly: 'https://buy.stripe.com/6oUaEXd1Q1Lz8Ta5gw2ZO04',
  legitScript: 'https://buy.stripe.com/28EeVdf9YcqdeduaAQ2ZO05',
  llc: 'https://buy.stripe.com/eVq14n2ncgGt5GYeR62ZO0a',
  paymentSetup: 'https://buy.stripe.com/5kQ3cv8LA3TH6L2cIY2ZO08',
  paymentMonthly: 'https://buy.stripe.com/14AdR94vk61PedufVa2ZO09',
  pharmacySetup: 'https://buy.stripe.com/dRmcN55zo4XL0mE9wM2ZO06',
  pharmacyMonthly: 'https://buy.stripe.com/6oUfZhe5U9e14CUdN22ZO07',
  productIntegration: 'https://buy.stripe.com/cNi4gz7Hw0Hvb1i7oE2ZO0b',
  marketingIntegrationSetup: 'https://buy.stripe.com/cNi4gzge23TH2uMdN22ZO0c',
  marketingIntegrationMonthly: 'https://buy.stripe.com/cNidR96Ds1Lz3yQ10g2ZO0d',
  bundleSetup: 'https://buy.stripe.com/14AfZh0f4bm9edu8sI2ZO0e',
  bundleMonthly: 'https://buy.stripe.com/dRm4gz0f489X8TabEU2ZO0f',
};

export const AUDIT_URL = PAY.audit;

/**
 * Evergreen launch offer. The amount charged is fixed server-side in the
 * b2bLaunchCheckout function; this object is display copy only.
 */
export const LAUNCH_OFFER = {
  code: 'launch-2026-12',
  price: '$4,999',
  label: 'Launch offer',
  path: '/launch',
  headline: 'Every platform feature. One setup fee of $4,999.',
  support: 'Ongoing terms are set out in your proposal.',
};

export function launchOfferActive() {
  return true;
}

export function launchHref(serviceSlug) {
  return serviceSlug ? `${LAUNCH_OFFER.path}?service=${serviceSlug}` : LAUNCH_OFFER.path;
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

export const PARTNER_SERVICES = [
  {
    slug: 'readiness-audit',
    name: 'Platform Readiness Audit',
    price: '$500 one-time',
    ballpark: 'Around $500, one time',
    summary:
      'The entry product: a written review of your storefront and checkout, done before you apply for card processing.',
    detail:
      'PCI configuration review, required policy and disclosure pages, checkout and cart review, and a written remediation report.',
    included: [
      'Checkout, cart and payment configuration review',
      'Required policy, disclosure and contact pages',
      'Refund, subscription and cancellation terms',
      'Written remediation report with prioritised fixes',
    ],
    caveat:
      'This is a readiness audit. It does not guarantee approval by any processor or acquirer.',
    payments: [{ label: 'Buy now - $500', url: PAY.audit, primary: true }],
  },
  {
    slug: 'custom-development',
    name: 'Custom Development',
    price: '$95 / hour',
    ballpark: 'About $380 per 4-hour block, roughly $95 an hour',
    summary: 'Hands-on build work on your storefront, integrations and internal tools.',
    detail: '4-hour minimum. Sold as a 4-hour block at $380, invoiced monthly.',
    included: [
      'Storefront and checkout changes',
      'Integration and API work',
      'Internal tools and automations',
      'Fixed 4-hour blocks, no retainer required',
    ],
    payments: [{ label: 'Buy now - $380', url: PAY.devBlock }],
  },
  {
    slug: 'development-retainer',
    name: 'Development Retainer',
    price: '$3,420 / month',
    ballpark: 'Around $3,420 per month for 40 hours',
    summary: 'A standing development team for operators shipping continuously.',
    detail: '40 hours per month, 10% off hourly. Priority queue and a monthly work report.',
    included: [
      '40 development hours every month',
      '10% off the hourly rate',
      'Priority queue ahead of project work',
      'Monthly work report',
    ],
    payments: [{ label: 'Buy now - $3,420/month', url: PAY.retainer }],
  },
  {
    slug: 'marketing-engine',
    name: 'Marketing Engine',
    price: '$1,500 setup + $2,500 / month',
    ballpark: '$1,500 setup, then about $2,500 a month',
    summary: 'We run acquisition for you: channels built, lifecycle flows shipped, results reported.',
    detail:
      'Setup includes channel build and lifecycle email flows. Then weekly market scan and monthly reporting.',
    included: [
      'Channel build for SMS, email and voice',
      'Lifecycle and drip email flows',
      'Weekly market and competitor scan',
      'Monthly performance reporting',
    ],
    payments: [
      { label: 'Start marketing engine', url: PAY.marketingSetup },
      { label: 'Monthly marketing', url: PAY.marketingMonthly },
    ],
  },
  {
    slug: 'legitscript-buildout',
    name: 'LegitScript Buildout',
    price: 'From $2,500',
    ballpark: 'From $2,500, quoted per client',
    summary: 'LegitScript and merchant-account buildout for regulated telehealth categories.',
    detail:
      '$2,500 deposit, quoted per client. Separate merchant account, pharmacy tie-ins, compliance registration.',
    included: [
      'Separate merchant account configuration',
      'Pharmacy tie-ins for verification',
      'Compliance registration and documentation',
      'Application support through review',
    ],
    payments: [{ label: 'Start LegitScript buildout', url: PAY.legitScript }],
  },
];

export const PLATFORM_SERVICES = [
  {
    slug: 'llc-formation',
    name: 'LLC Formation and Setup',
    price: '$1,500 one-time',
    ballpark: 'Around $1,500, one time',
    summary: 'Form the entity, then stand the platform up under your own brand.',
    detail: 'Entity formation and platform setup.',
    included: [
      'Entity formation filing',
      'Platform setup under your brand',
      'Account, access and domain configuration',
      'Entity documents ready to hand to a processor',
    ],
    payments: [{ label: 'Buy now - $1,500', url: PAY.llc }],
  },
  {
    slug: 'payment-integration',
    name: 'Payment Integration',
    price: '$1,000 setup + $100 / month',
    ballpark: 'About $1,000 setup, then $100 a month',
    summary: 'Card processing configured, tested and live on your own checkout.',
    detail: 'Merchant configuration and payment rails.',
    included: [
      'Merchant account configuration',
      'Payment rails and routing',
      'Test transactions and go-live support',
      'Refund and dispute workflow setup',
    ],
    payments: [
      { label: 'Setup - $1,000', url: PAY.paymentSetup },
      { label: 'Then $100/month', url: PAY.paymentMonthly },
    ],
  },
  {
    slug: 'pharmacy-integration',
    name: 'Pharmacy Integration',
    price: '$1,000 setup + $100 / month',
    ballpark: 'About $1,000 setup, then $100 a month',
    summary: 'Connected pharmacy supply so orders route themselves and catalogs stay in sync.',
    detail: 'Pharmacy connectivity, catalog sync and order routing.',
    included: [
      'Pharmacy connectivity',
      'Catalog and pricing sync',
      'Order routing and status callbacks',
      'Lot and inventory visibility',
    ],
    payments: [
      { label: 'Setup - $1,000', url: PAY.pharmacySetup },
      { label: 'Then $100/month', url: PAY.pharmacyMonthly },
    ],
  },
  {
    slug: 'product-integration',
    name: 'Product Integration',
    price: '$750 one-time',
    ballpark: 'Around $750, one time',
    summary: 'Your catalog built and imported, ready to sell on day one.',
    detail: 'Catalog build and product data import.',
    included: [
      'Catalog structure build',
      'Product data import',
      'Pricing tiers and availability rules',
      'Category and collection setup',
    ],
    payments: [{ label: 'Buy now - $750', url: PAY.productIntegration }],
  },
  {
    slug: 'marketing-integration',
    name: 'Marketing Integration',
    price: '$750 setup + $150 / month',
    ballpark: 'About $750 setup, then $150 a month',
    summary: 'Channels, tracking and lifecycle flows wired into your existing stack.',
    detail: 'Channels, tracking and lifecycle flows.',
    included: [
      'Channel connections and sending setup',
      'Tracking and attribution',
      'Lifecycle flows for leads and repeat buyers',
      'Consent capture for SMS and email',
    ],
    payments: [
      { label: 'Setup - $750', url: PAY.marketingIntegrationSetup },
      { label: 'Then $150/month', url: PAY.marketingIntegrationMonthly },
    ],
  },
  {
    slug: 'full-platform-bundle',
    name: 'Full Platform Bundle',
    price: '$4,999 one-time',
    ballpark: 'Around $4,999, one time. Ongoing terms are set out in your proposal.',
    summary: 'Every module above in one engagement: entity, storefront, providers, pharmacy, payments, catalog and marketing.',
    detail:
      'Every platform module for a single $4,999 launch fee. Ongoing terms are set out in your proposal.',
    included: [
      'Every platform module in one onboarding',
      'Single point of contact',
      'One setup fee instead of module-by-module',
      'A single onboarding schedule across modules',
      'Monthly support sized to your customer volume',
    ],
    payments: [
      { label: 'Claim launch offer - $4,999', url: '/launch?service=full-platform-bundle', primary: true, internal: true },
    ],
  },
];

/** Implementation work is sold alongside the platform, never as a platform module. */
const IMPLEMENTATION_SLUGS = ['custom-development', 'development-retainer'];

const groupFor = (service) =>
  IMPLEMENTATION_SLUGS.includes(service.slug) ? 'Implementation & development' : 'Platform modules';

/** Every module, platform modules first and implementation work last. */
export const SERVICE_CATALOG = [
  ...PARTNER_SERVICES.filter((service) => !IMPLEMENTATION_SLUGS.includes(service.slug)),
  ...PLATFORM_SERVICES,
  ...PARTNER_SERVICES.filter((service) => IMPLEMENTATION_SLUGS.includes(service.slug)),
].map((service) => ({ ...service, group: groupFor(service) }));

export function getService(slug) {
  return SERVICE_CATALOG.find((service) => service.slug === slug) || null;
}

export const PRICE_NOTE =
  'All prices in USD, excluding applicable taxes. Cash-pay, insurance and hybrid businesses are all welcome; your model never blocks a quote. Marketing ad spend is separate from service fees. Development and retainer work is billed against a card on file or invoiced per job.';

export const SERVICE_OPTIONS = [
  'Processing readiness audit',
  'Custom development',
  'Marketing engine',
  'LegitScript buildout',
  'Full platform',
  'RUO bulk supply',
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

export const SERVICE_PRICING_USD = {
  'readiness-audit': { setup: 500, monthly: 0 },
  'custom-development': { setup: 380, monthly: 0 },
  'development-retainer': { setup: 0, monthly: 3420 },
  'marketing-engine': { setup: 1500, monthly: 2500 },
  'legitscript-buildout': { setup: 2500, monthly: 0 },
  'llc-formation': { setup: 1500, monthly: 0 },
  'payment-integration': { setup: 1000, monthly: 100 },
  'pharmacy-integration': { setup: 1000, monthly: 100 },
  'product-integration': { setup: 750, monthly: 0 },
  'marketing-integration': { setup: 750, monthly: 150 },
  'full-platform-bundle': { setup: 4999, monthly: 0 },
};
