// Complete telehealth support catalog for medrevolveb2b.com. These services are quoted per client.
const svc = (slug, name, summary, includes) => ({ slug, name, summary, includes });

export const SUPPORT_FAMILIES = [
  {
    id: 'company',
    name: 'Company setup',
    blurb: 'A legal and operating base before anything goes live.',
    services: [
      svc('entity-checklist', 'Entity and structure checklist', 'A step-by-step checklist for forming your company and a management structure that fits telehealth, for review with your own attorney.', 'Entity options, state filings list, EIN steps, questions to ask counsel.'),
      svc('banking-records', 'Business banking and records pack', 'The bank, accounting and record-keeping setup a healthcare business needs on day one.', 'Account checklist, chart of accounts, document folders, renewal calendar.'),
      svc('company-setup', 'Company setup, end to end', 'A project manager tracks each filing and approval until your company is ready to operate.', 'Checklist, banking pack, registrations tracker, policy templates.'),
    ],
  },
  {
    id: 'brand',
    name: 'Brand and storefront',
    blurb: 'Your name on a storefront customers recognize.',
    services: [
      svc('brand-kit', 'Brand starter kit', 'Name check, logo files, colors, type and a one-page voice guide.', 'Brand sheet, social profile images, email signature.'),
      svc('white-label-storefront', 'White-label storefront', 'A storefront under your brand with product pages, intake entry and checkout.', 'Branded site, service pages, intake link, legal pages.'),
    ],
  },
  {
    id: 'clinical',
    name: 'Providers and patient intake',
    blurb: 'Licensed providers review each patient. Nothing is prescribed unless the provider decides it is appropriate.',
    services: [
      svc('intake-form', 'Intake questionnaire', 'A patient intake built for your services, with consent and identity steps.', 'Form, consent text for counsel review, data storage setup.'),
      svc('provider-network', 'Provider onboarding', 'Onboard licensed providers in the states you serve, with scheduling and visit notes, subject to credentialing and approvals.', 'Provider agreements, state coverage list, scheduling, visit flow.'),
      svc('medical-director', 'Medical director and protocols', 'Medical oversight and written protocols set by licensed clinicians.', 'Oversight agreement, protocol documents, review calendar.'),
    ],
  },
  {
    id: 'pharmacy',
    name: 'Pharmacy, labs and fulfillment',
    blurb: 'A licensed pharmacy fills each prescription and ships to the patient.',
    services: [
      svc('pharmacy-connection', 'Pharmacy connection', 'Prescriptions go from the provider to a licensed pharmacy, with order status you can see.', 'Pharmacy agreement, order handoff, shipping, tracking and refills.'),
      svc('backup-pharmacy', 'Backup pharmacy', 'A second licensed pharmacy ready to take orders if the first is unavailable.', 'Second agreement, routing rule, price and timeline comparison.'),
      svc('lab-testing', 'Lab testing partner', 'Lab orders and results for services that need them.', 'Lab partner link, order flow, results routing.'),
    ],
  },
  {
    id: 'portal',
    name: 'Your business portal',
    blurb: 'Your own login to see what is happening in your business.',
    services: [
      svc('portal-sales', 'Sales and orders view', 'Orders, revenue and refunds by day, product and channel.', 'Dashboard, filters, spreadsheet export.'),
      svc('portal-customers', 'Customers view', 'Customer list with order history and status. Clinical details stay with the provider.', 'Customer table, status, search, access controls.'),
      svc('portal-products', 'Products and pricing manager', 'Set products, prices and availability within what your providers and pharmacy allow.', 'Product list, price rules, availability toggles.'),
      svc('portal-team', 'Team access and reports', 'Add staff with the right access level and get regular summaries.', 'User roles, reports.'),
    ],
  },
  {
    id: 'payments',
    name: 'Payments',
    blurb: 'A merchant account and checkout suited to your business model. Approval is decided by the processor and bank.',
    services: [
      svc('merchant-application', 'Merchant account application help', 'We help assemble the application for a processor that reviews healthcare businesses.', 'Application package, document list, risk questions.'),
      svc('billing-setup', 'Checkout, subscriptions and refunds', 'Checkout, recurring billing, refunds and dispute handling set up and tested.', 'Checkout, billing rules, refund policy, dispute steps.'),
    ],
  },
  {
    id: 'compliance',
    name: 'Compliance',
    blurb: 'Telehealth, pharmacy, privacy and advertising rules change often.',
    services: [
      svc('compliance-review', 'Launch compliance review', 'A review of your site, ads and forms before you go live. Not legal advice.', 'Written findings, fix list, template updates.'),
      svc('compliance-program', 'Ongoing compliance program', 'Regular checks, rule-change alerts and updated templates, with a record of what was checked.', 'Check schedule, alerts, fix tracking, record.'),
      svc('certification-support', 'Certification support', 'Help preparing for third-party certification programs that processors and ad platforms may require. Approval is up to them.', 'Readiness checklist, document pack, submission support.'),
    ],
  },
  {
    id: 'marketing',
    name: 'Marketing',
    blurb: 'Marketing that stays inside the rules for your services.',
    services: [
      svc('social-setup', 'Social profile setup', 'Business profiles on the channels that fit your audience, with bios reviewed for claims.', 'Profiles, bios, link page.'),
      svc('content-calendar', 'Content calendar and posts', 'Regular posts on your best channels, reviewed for claims before they go out.', 'Calendar, post copy, graphics, review step.'),
      svc('lead-follow-up', 'Lead capture and follow-up', 'Forms and follow-up for people who ask for more information.', 'Landing form, email sequence, booking link.'),
    ],
  },
  {
    id: 'support',
    name: 'Operations and customer support',
    blurb: 'Someone to call when something needs fixing.',
    services: [
      svc('project-manager', 'Launch project manager', 'One named contact from kickoff to go-live.', 'Plan, weekly check-in, status updates.'),
      svc('customer-support', 'Customer support desk', 'Order, shipping and account questions answered for your customers, sized to your volume.', 'Support inbox, scripts, escalation to provider or pharmacy.'),
    ],
  },
];

export const SUPPORT_SERVICES = SUPPORT_FAMILIES.flatMap((f) => f.services);

export const SUPPORT_NOTE =
  'Quoted services. Availability, partners, states covered and timelines are confirmed in your written quote. Clinical care is delivered by independent licensed providers and prescriptions are filled by licensed pharmacies.';