/**
 * Personas are the entry doors for people, not care lanes.
 * Each one ends in a real next step: a lane, an application, a console or a captured query.
 */

export const MOTTO = 'Clinician-led care, run on licensed infrastructure.';

export const PERSONAS = [
  {
    id: 'patient',
    label: 'I am here for care',
    line: 'Weight, hormones, energy, hair or skin. A clinician reviews before anything is charged.',
    cta: 'Choose a care lane',
    to: '/care',
    queue: 'patient_support',
    topics: ['Starting care', 'An existing case', 'Billing and refunds', 'Something else'],
  },
  {
    id: 'provider',
    label: 'I am a clinician',
    line: 'NP, PA or physician. Credentialing, state licensing and a consultation queue.',
    cta: 'Apply to the network',
    to: '/ProviderIntake',
    secondary: { label: 'Provider console', to: '/provider' },
    queue: 'provider_recruiting',
    topics: ['Joining the network', 'Credentialing and licensing', 'Consult volume', 'Something else'],
  },
  {
    id: 'clinic',
    label: 'I run a clinic or med spa',
    line: 'Launch a white-label platform. Accounts come first, checkout comes after.',
    cta: 'See the launch package',
    to: '/launch',
    secondary: { label: 'Clinic console', to: '/clinic' },
    queue: 'partner_sales',
    topics: ['Launch package', 'Branding and domain', 'Payments and payouts', 'Something else'],
  },
  {
    id: 'vendor',
    label: 'I am a pharmacy or vendor',
    line: 'Pharmacy fulfilment, exam vendors, processors and integrations.',
    cta: 'Start vendor onboarding',
    to: '/PharmacyIntake',
    secondary: { label: 'Vendor console', to: '/vendor' },
    queue: 'vendor_integration',
    topics: ['Pharmacy onboarding', 'Exam or lab vendor', 'Payments or processing', 'API and integrations'],
  },
  {
    id: 'investor',
    label: 'Investor or media',
    line: 'Ask about the model, the operating structure or the compliance posture.',
    cta: 'Send a request',
    to: '/ask?persona=investor',
    queue: 'investor_relations',
    topics: ['Investment', 'Press or media', 'Partnership', 'Something else'],
  },
  {
    id: 'general',
    label: 'I have a question',
    line: 'Anything not covered above. It goes to a real queue, not a void.',
    cta: 'Ask a question',
    to: '/ask?persona=general',
    queue: 'general',
    topics: ['General question', 'Support', 'Careers', 'Something else'],
  },
];

export const PERSONA_ALIASES = {
  patient: 'patient',
  customer: 'patient',
  care: 'patient',
  provider: 'provider',
  clinician: 'provider',
  np: 'provider',
  md: 'provider',
  pa: 'provider',
  clinic: 'clinic',
  medspa: 'clinic',
  'med-spa': 'clinic',
  partner: 'clinic',
  operator: 'clinic',
  pharmacy: 'vendor',
  vendor: 'vendor',
  processor: 'vendor',
  lab: 'vendor',
  investor: 'investor',
  media: 'investor',
  press: 'investor',
  general: 'general',
  support: 'general',
  other: 'general',
};

export const findPersona = (id) => PERSONAS.find((p) => p.id === (PERSONA_ALIASES[String(id || '').toLowerCase()] || id));

export const topicsFor = (id) => findPersona(id)?.topics || PERSONAS[PERSONAS.length - 1].topics;