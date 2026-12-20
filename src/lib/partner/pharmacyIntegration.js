const UTM = 'utm_source=medrevolveb2b&utm_medium=landing&utm_campaign=pharmacy_integration_799';

export const QUOTE_HREF = `/quote?service=pharmacy-integration&${UTM}&utm_content=hero`;
export const PHARMACY_HREF = `/PharmacyIntake?${UTM}&utm_content=hero_pharmacy`;
export const QUOTE_HREF_CLOSE = `/quote?service=pharmacy-integration&${UTM}&utm_content=final_cta`;
export const PHARMACY_HREF_CLOSE = `/PharmacyIntake?${UTM}&utm_content=final_cta_pharmacy`;

export const PHARMACY_FAQS = [
  {
    q: 'What exactly does the $799 cover?',
    a: 'One fixed setup fee for pharmacy connectivity, catalog and pricing sync, order routing with status callbacks, and lot and inventory visibility. It is a fixed fair-market-value fee, never a percentage of medical revenue.',
  },
  {
    q: 'Do patient payments run through MedRevolve?',
    a: 'No. Each clinic or PC uses its own merchant account, under its own entity. Patient payments are never pooled under MedRevolve, and MedRevolve does not hold or settle patient funds.',
  },
  {
    q: 'Do I pay before I get a quote?',
    a: 'No. Intake comes first and no card is required. You receive a written scope and quote, then decide. Nothing is charged to get your quote.',
  },
  {
    q: 'Which pharmacies can be connected?',
    a: 'Routing is built around licensed 503A compounding pharmacies and, where a partner agreement supports it, 503B outsourcing facilities. The exact pharmacy is confirmed in writing in your scope.',
  },
  {
    q: 'Are compounded medications FDA-approved?',
    a: 'No. Compounded medications are not FDA-approved. MedRevolve is not a pharmacy and does not dispense. Prescribing and dispensing decisions belong to the licensed clinician and the licensed pharmacy.',
  },
  {
    q: 'Does the $799 include LegitScript?',
    a: 'No. LegitScript readiness is a separate service at $799 plus fees. It is preparation and application support only, and approval is not guaranteed.',
  },
  {
    q: 'I am a pharmacy. How do I join?',
    a: 'Start with the pharmacy partner intake. We review your licensing, location and services, and routing is set up only after a written partner agreement.',
  },
];