/**
 * The creative system: one visual world per lane and per audience.
 *
 * Every entry is a direction, not a claim. `proof` is process, credential structure
 * and safety steps only — never outcomes, testimonials, before/after or numbers.
 */

export const LANE_WORLDS = {
  'mens-health': {
    scene: 'horizon',
    accent: 'text-site-rust',
    tone: 'Dusk, low horizon, one long line',
    truth: 'Coming home with nothing left to give, and not saying so.',
    language: 'Energy and presence. No locker-room talk, no promises about virility.',
    rhythm: 'Slow and low. Long holds, few words per screen.',
    cta: 'Check eligibility',
    proof: [
      { title: 'What gets checked', body: 'Symptoms, sleep, training load and a baseline panel where a clinician needs one. Testosterone is never prescribed on a hunch.' },
      { title: 'Who reviews it', body: 'A clinician licensed in your state, under a physician-owned practice. Every case has a name and a licence attached.' },
      { title: 'Safety steps', body: 'Controlled-substance rules, blood pressure and red-cell monitoring, and a written reason if treatment is not appropriate.' },
    ],
  },
  'womens-health': {
    scene: 'tide',
    accent: 'text-site-rust',
    tone: 'Tidal, layered, cool light',
    truth: 'Piecing symptoms together alone, and being told it is nothing.',
    language: 'Being believed, then a plan. No minimising, no miracle framing.',
    rhythm: 'Layered and unhurried. Chapters overlap like water.',
    cta: 'Start with your history',
    proof: [
      { title: 'What gets checked', body: 'Cycle history, sleep, mood, temperature and the risk factors that change a hormone conversation — clot, migraine with aura, liver, cancer history.' },
      { title: 'Who reviews it', body: 'A clinician licensed in your state, with the trade-offs named in writing rather than implied.' },
      { title: 'Safety steps', body: 'Follow-up scheduled before the first refill, and a stated reason for stopping if risk changes.' },
    ],
  },
  'weight-loss': {
    scene: 'stair',
    accent: 'text-site-rust',
    tone: 'Quiet ascent, warm stone',
    truth: 'Years of effort, and the feeling of being judged for it.',
    language: 'Support and medical supervision. Never shame, never a promised number.',
    rhythm: 'Steady treads. One step per screen, nothing rushed.',
    cta: 'Check eligibility',
    proof: [
      { title: 'What gets checked', body: 'History, prior attempts, medications and the conditions that make GLP-1 treatment unsafe.' },
      { title: 'Who reviews it', body: 'A clinician licensed in your state decides, and can say no. Eligibility is not a checkout step.' },
      { title: 'Safety steps', body: 'Boxed warnings stated plainly, titration on a schedule, side effects reviewed rather than ignored.' },
    ],
  },
  longevity: {
    scene: 'orbit',
    accent: 'text-site-rust',
    tone: 'Measured, cool, instrument light',
    truth: 'Wanting agency over the next thirty years, without buying a story.',
    language: 'Measurement, prevention, follow-through. No anti-ageing claims.',
    rhythm: 'Precise and calm. Numbers as texture, not spectacle.',
    cta: 'See what a baseline covers',
    proof: [
      { title: 'What gets checked', body: 'A baseline panel chosen because a result would change a decision — not a shopping list of tests.' },
      { title: 'Who reviews it', body: 'A clinician interprets results with you. A portal number on its own is not a plan.' },
      { title: 'Safety steps', body: 'Repeat testing decides what continues. No medicine is approved to reverse ageing, and we do not imply one is.' },
    ],
  },
  'sexual-health': {
    scene: 'aperture',
    accent: 'text-site-rust',
    tone: 'Private, close, low contrast',
    truth: 'Waiting a year before asking, because asking is the hard part.',
    language: 'Discreet and matter-of-fact. Clinical, not coy.',
    rhythm: 'Intimate and quiet. Small type, generous silence.',
    cta: 'Start a private review',
    proof: [
      { title: 'What gets checked', body: 'Onset, morning erections, blood pressure, heart history and every interacting medicine — nitrates first among them.' },
      { title: 'Who reviews it', body: 'A licensed clinician, privately. Nothing here is shared outside the clinical team.' },
      { title: 'Safety steps', body: 'If the safety check fails, there is no prescription — and you are told why.' },
    ],
  },
  hair: {
    scene: 'strands',
    accent: 'text-site-rust',
    tone: 'Fine lines, pale ground',
    truth: 'Avoiding the photo, the mirror angle, the top of the frame.',
    language: 'Plain and unhurried. Pattern and cause, not vanity.',
    rhythm: 'Fine-grained. Many thin lines, few loud moments.',
    cta: 'Describe the pattern',
    proof: [
      { title: 'What gets checked', body: 'Pattern, onset, family history, and whether the cause looks like something else entirely.' },
      { title: 'Who reviews it', body: 'A clinician separates pattern loss from shedding, thyroid and iron before anything is prescribed.' },
      { title: 'Safety steps', body: 'Finasteride warnings stated plainly, including handling risk during pregnancy. Timelines measured in months, not weeks.' },
    ],
  },
  skin: {
    scene: 'contour',
    accent: 'text-site-rust',
    tone: 'Topographic, soft edges',
    truth: 'A mirror negotiation that has been going on for years.',
    language: 'Simple and specific. One reason for every step.',
    rhythm: 'Layered contours. Calm repetition with small shifts.',
    cta: 'Build a simple routine',
    proof: [
      { title: 'What gets checked', body: 'Skin type, what has reacted badly, and what you will actually do nightly. Photos carry more than bloodwork here.' },
      { title: 'Who reviews it', body: 'A clinician distinguishes acne, rosacea and pigmentation, which have different first-line answers.' },
      { title: 'Safety steps', body: 'Pregnancy and irritation limits stated up front. Sunscreen named as the active ingredient.' },
    ],
  },
};

export const DEFAULT_WORLD = {
  scene: 'horizon',
  accent: 'text-site-rust',
  tone: 'Quiet, low contrast',
  truth: 'Arriving with a question that has been put off.',
  language: 'Plain and specific.',
  rhythm: 'Unhurried.',
  cta: 'Start',
  proof: [],
};

export const worldFor = (slug) => LANE_WORLDS[slug] || DEFAULT_WORLD;

/** Persona worlds: the first screen has to read who arrived. */
export const AUDIENCE_WORLDS = {
  patient: {
    truth: 'You want to be taken seriously before you are sold anything.',
    line: 'Care, reviewed by a clinician.',
    to: '/care',
  },
  provider: {
    truth: 'You want to practise properly, with support and clear oversight.',
    line: 'Join the clinical network.',
    to: '/ProviderIntake',
  },
  clinic: {
    truth: 'You want growth without compliance risk.',
    line: 'Launch a clinic on the platform.',
    to: '/launch',
  },
  pharmacy_vendor: {
    truth: 'You want accurate routing and clear settlement.',
    line: 'Partner on dispensing and exams.',
    to: '/PharmacyIntake',
  },
  investor_media: {
    truth: 'You want to understand the structure, not the pitch.',
    line: 'Ask about the business.',
    to: '/ask?persona=investor_media',
  },
  general: {
    truth: 'You have a question and want a straight answer.',
    line: 'Ask anything.',
    to: '/ask',
  },
};

/** Persona picker ids are short (vendor, investor); keep both spellings working. */
const AUDIENCE_ALIAS = { vendor: 'pharmacy_vendor', investor: 'investor_media' };

export const audienceWorld = (id) => {
  const key = AUDIENCE_ALIAS[id] || id;
  return AUDIENCE_WORLDS[key] || AUDIENCE_WORLDS.general;
};

/**
 * Light/shade rhythm per lane. Same six chapters, different sequence of dark and
 * light, so each lane carries its own emotional arc inside one design system.
 */
export const LANE_SHADES = {
  'mens-health': ['moss', 'cream', 'surface', 'moss', 'cream', 'surface'],
  'womens-health': ['cream', 'surface', 'cream', 'moss', 'surface', 'cream'],
  'weight-loss': ['surface', 'cream', 'surface', 'cream', 'moss', 'cream'],
  longevity: ['moss', 'surface', 'cream', 'surface', 'moss', 'cream'],
  'sexual-health': ['moss', 'moss', 'cream', 'moss', 'cream', 'surface'],
  hair: ['cream', 'surface', 'cream', 'surface', 'cream', 'surface'],
  skin: ['surface', 'cream', 'surface', 'cream', 'surface', 'cream'],
};

export const shadeFor = (slug, index, fallback) => (LANE_SHADES[slug] || [])[index] || fallback;