const IMG = 'https://media.base44.com/images/public/698bb392815cbad420c2ec1a/';

export const CARE_IMAGES = {
  weight: `${IMG}94881ba5bb2db431c57c56ef30ef6c92_generated_7531dee5.png`,
  longevity: `${IMG}7dc2c680ed2e949f68ad19b750e78735_generated_c964c1fb.png`,
  men: `${IMG}6fd96410944d6ca06e06144955c3c3df_generated_6191ecde.png`,
  women: `${IMG}921bef78527f67cca4fe06b03c9d9269_generated_4b741e72.png`,
  visit: `${IMG}4bdc7d2fc0916c774a9bc369f1618f7d_generated_79afb09a.png`,
};

/** Add a pharmacy, provider group or integration here only once a signed agreement allows naming it. */
export const NAMED_PARTNERS = [];

export const IMAGE_NOTE = 'Illustrative image. Not a patient.';

export const COMPOUNDED_NOTE =
  'Compounded medications are not FDA-approved. The FDA does not review them for safety, effectiveness or quality. A clinician may prescribe one only when it is appropriate for you and permitted by law.';

export const TRADEMARK_NOTE =
  'Wegovy® is a registered trademark of Novo Nordisk A/S. Zepbound® is a registered trademark of Eli Lilly and Company. MedRevolve is not affiliated with or endorsed by either company.';

export const STEPS = [
  { title: 'Check eligibility', body: 'Answer a few questions online. It takes about three minutes.' },
  { title: 'See a clinician', body: 'A US-licensed provider reviews your history and decides what is appropriate.' },
  { title: 'Get treatment', body: 'If prescribed, a state-licensed pharmacy fills it and ships it to you.' },
];

export const CARE = [
  {
    slug: 'weight-loss',
    label: 'Weight Loss',
    image: CARE_IMAGES.weight,
    tile: 'Wegovy®, Zepbound® and more',
    headline: 'Weight care that starts with a clinician, not a coupon.',
    sub: 'Prescription GLP-1 options, including FDA-approved Wegovy® and Zepbound®, with a provider deciding what fits you.',
    brand: ['wegovy', 'zepbound'],
    other: ['compounded-semaglutide', 'compounded-tirzepatide', 'metabolic-health-panel'],
    goals: ['Lose 1–20 lb', 'Lose 21–50 lb', 'Lose more than 50 lb', 'Not sure yet'],
    safety:
      'GLP-1 medicines carry a boxed warning about thyroid C-cell tumors. Do not use them if you or a family member has had medullary thyroid carcinoma, or if you have MEN 2. Common side effects include nausea, diarrhea, constipation and vomiting. Serious risks include pancreatitis and gallbladder disease. Not for use during pregnancy.',
    faq: [
      { q: 'Will I definitely get a prescription?', a: 'No. A clinician decides after reviewing your history. Some people are not good candidates.' },
      { q: 'Which medicine will I get?', a: 'Your clinician chooses based on your health, goals and what is available.' },
      { q: 'How much weight will I lose?', a: 'Results vary from person to person. Your clinician can explain what the clinical trials of a specific medicine found.' },
    ],
  },
  {
    slug: 'longevity',
    label: 'Longevity',
    image: CARE_IMAGES.longevity,
    tile: 'Labs and clinician-guided support',
    headline: 'Measure first. Then decide.',
    sub: 'At-home lab panels and clinician-reviewed wellness prescriptions for people planning the long game.',
    brand: [],
    other: ['baseline-lab-panel', 'metabolic-health-panel', 'micronutrient-panel', 'nad-injection', 'glutathione-injection', 'b12-injection'],
    goals: ['More energy', 'Better recovery', 'Know my numbers', 'Healthy aging'],
    safety:
      'Injectable wellness products are not proven to slow aging or treat disease. They can cause injection-site reactions, nausea, headache or allergic reaction. Tell your clinician about every medicine and supplement you take.',
    faq: [
      { q: 'Do I need labs first?', a: 'Often, yes. Your clinician will tell you which results they need.' },
      { q: 'Are these FDA-approved for longevity?', a: 'No medicine is FDA-approved to extend life or reverse aging.' },
    ],
  },
  {
    slug: 'mens-health',
    label: "Men's Health",
    image: CARE_IMAGES.men,
    tile: 'ED, hair and hormones',
    headline: 'Straight answers on the things men put off.',
    sub: 'Discreet online care for erections, hair loss and hormone health.',
    brand: [],
    other: ['sildenafil', 'tadalafil', 'finasteride', 'testosterone-cypionate', 'hormone-lab-panel'],
    goals: ['Erections', 'Hair loss', 'Low energy or hormones', 'General check-up'],
    safety:
      'Never take sildenafil or tadalafil with nitrates. Testosterone is a controlled substance that can raise blood pressure and reduce fertility, and needs lab work and a diagnosis. Finasteride can cause sexual side effects and mood changes.',
    faq: [
      { q: 'Can I get testosterone just by asking?', a: 'No. It requires symptoms, lab results and a clinician diagnosis, and state rules apply.' },
      { q: 'Is the packaging discreet?', a: 'Orders ship in plain packaging.' },
    ],
  },
  {
    slug: 'womens-health',
    label: "Women's Health",
    image: CARE_IMAGES.women,
    tile: 'Weight, skin and hair',
    headline: 'Care that takes your whole picture seriously.',
    sub: 'Online care for weight, skin and hair, reviewed by a licensed provider.',
    brand: ['wegovy', 'zepbound'],
    other: ['tretinoin', 'oral-minoxidil', 'topical-minoxidil', 'thyroid-panel'],
    goals: ['Weight', 'Skin', 'Hair thinning', 'Not sure yet'],
    safety:
      'Tell your clinician if you are pregnant, trying to become pregnant or breastfeeding. Several of these medicines should not be used then. GLP-1 medicines carry a boxed warning about thyroid C-cell tumors and may make birth control pills less effective.',
    faq: [
      { q: 'Do you treat menopause?', a: 'Hormone therapy is not offered online here yet.' },
      { q: 'Will I definitely get a prescription?', a: 'No. A clinician decides after reviewing your history.' },
    ],
  },
];

export const findCare = (slug) => CARE.find((c) => c.slug === slug);

const UTM_KEY = 'mr_attribution';
const UTM_FIELDS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'gclid', 'fbclid', 'affid'];

/** Remembers which ad brought the visitor. Only marketing parameters, never health answers. */
export function captureAttribution(search) {
  const params = new URLSearchParams(search);
  const found = UTM_FIELDS.filter((k) => params.get(k)).map((k) => `${k}=${params.get(k).slice(0, 120)}`);
  if (found.length) sessionStorage.setItem(UTM_KEY, found.join(' · '));
  return sessionStorage.getItem(UTM_KEY) || '';
}
