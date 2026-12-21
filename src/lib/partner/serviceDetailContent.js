/**
 * Long-form service detail used on /services and the media kits.
 * Keyed by the service slug in the catalog.
 */
export const SERVICE_DETAILS = {
  'llc-formation': {
    audience: 'Founders who have not formed the entity yet and need the platform stood up.',
    timeline: 'Entity filed within 5 business days of a complete intake; platform setup the same week.',
  },
  website: {
    audience: 'Operators who need a branded storefront on their own domain, built once and built right.',
    timeline: 'Scoped in the first call; build runs two to three weeks after intake.',
  },
  'provider-setup': {
    audience: 'Operators who need licensed providers and the PC structure that delivers the care.',
    timeline: 'Agreements and coverage confirmed before the first patient is booked.',
  },
  'pharmacy-integration': {
    audience: 'Operators with a product line that has to route to pharmacy fulfilment.',
    timeline: 'Connected within 10 business days of pharmacy approval.',
  },
  'payment-integration': {
    audience: 'Operators with a formed entity and a site that needs live card processing.',
    timeline: 'Configured, tested and live within 7 business days of processor approval.',
  },
  'legitscript-buildout': {
    audience: 'Operators in regulated categories who need a separate compliant merchant account.',
    timeline: 'Scoped within 3 days of intake; application support runs 2 to 6 weeks.',
  },
  compliance: {
    audience: 'Operators about to launch who want the site, forms and ads reviewed first.',
    timeline: 'Written findings within 5 business days of intake.',
  },
  'marketing-engine': {
    audience: 'Operators with a live storefront who need demand, not more build.',
    timeline: 'Channels set up in week one; campaigns live inside 14 days.',
  },
  'portal-crm': {
    audience: 'Operators who need one login for sales, customers, products and team access.',
    timeline: 'Portal configured inside 7 business days of intake.',
  },
  'contact-center': {
    audience: 'Operators who need calls, messages and follow-up in one queue, routed by persona.',
    timeline: 'Channels and routing configured inside 7 business days of intake.',
  },
  labs: {
    audience: 'Operators whose services need lab orders and results routed into the record.',
    timeline: 'Connected inside 10 business days of intake.',
  },
  training: {
    audience: 'Teams that need to run the platform and the intake without guessing.',
    timeline: 'Sessions scheduled inside 5 business days of intake.',
  },
  'ruo-safeguard-audit': {
    audience: 'Operators who want an audit service covering research-use-only handling.',
    timeline: 'Scoped and scheduled after intake, confirmed in writing.',
  },
  'full-platform-bundle': {
    audience: 'Operators launching from zero who want one vendor and one onboarding.',
    timeline: 'Onboarding starts inside a week; first services live in 14 days.',
  },
  'readiness-audit': {
    audience: 'Operators about to apply for card processing who want the site reviewed first.',
    timeline: 'Scoped and quoted after intake.',
  },
  'custom-development': {
    audience: 'Operators with one specific build task and no in-house developer.',
    timeline: 'Scoped and quoted after intake.',
  },
  'development-retainer': {
    audience: 'Operators shipping continuously who need a standing development team.',
    timeline: 'Scoped and quoted after intake.',
  },
  'product-integration': {
    audience: 'Operators holding a catalog spreadsheet and no structured product data.',
    timeline: 'Scoped and quoted after intake.',
  },
  'marketing-integration': {
    audience: 'Operators who already market and need the channels wired into the platform.',
    timeline: 'Scoped and quoted after intake.',
  },
};

export function getServiceDetail(slug) {
  return SERVICE_DETAILS[slug] || { audience: '', timeline: '' };
}