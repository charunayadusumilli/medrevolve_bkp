export const CARE_IMAGES = {
  weight: '/care/weight.webp',
  longevity: '/care/longevity.webp',
  men: '/care/men.webp',
  women: '/care/women.webp',
  visit: '/care/visit.webp',
};

/** Add a pharmacy, provider group or integration here only once a signed agreement allows naming it. */
export const NAMED_PARTNERS = [];

export const IMAGE_NOTE = 'Illustrative image. Not a patient.';

export const COMPOUNDED_NOTE =
  'Compounded medications are not FDA-approved. The FDA does not review them for safety, effectiveness or quality. A clinician may prescribe one only when it is appropriate for you and permitted by law.';

export const TRADEMARK_NOTE =
  'Wegovy® is a registered trademark of Novo Nordisk A/S. Zepbound® is a registered trademark of Eli Lilly and Company. MedRevolve is not affiliated with or endorsed by either company.';

export const LABEL_LINKS = [
  { name: 'Wegovy', href: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?query=wegovy' },
  { name: 'Zepbound', href: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?query=zepbound' },
];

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
    tile: 'Wegovy® and Zepbound®',
    headline: 'Weight care that starts with a clinician, not a coupon.',
    sub: 'Prescription GLP-1 options, including FDA-approved Wegovy® and Zepbound®, with a provider deciding what fits you.',
    brand: ['wegovy', 'zepbound'],
    other: ['metabolic-health-panel'],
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
      { q: 'Do I need lab work?', a: 'Some treatments require it. Your clinician will tell you which.' },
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

CARE.push(
  {
    slug: 'hair',
    label: 'Hair',
    image: '/care/hair.webp',
    tile: 'Thinning and regrowth',
    headline: 'Thinning hair, looked at properly.',
    sub: 'Prescription and over-the-counter hair options, with a provider reviewing anything that needs a prescription.',
    brand: [],
    other: ['finasteride', 'oral-minoxidil', 'topical-minoxidil'],
    goals: ['Thinning on top', 'Receding hairline', 'Overall shedding', 'Not sure yet'],
    safety:
      'Finasteride can cause sexual side effects and mood changes, and must not be taken or handled when pregnant. Minoxidil can cause scalp irritation, unwanted hair growth, swelling, dizziness or a fast heartbeat. Oral minoxidil is not FDA-approved for hair loss.',
    faq: [
      { q: 'How soon would I notice anything?', a: 'Hair changes slowly and results vary. Your clinician can tell you what to expect from a specific medicine.' },
      { q: 'Do I need a prescription?', a: 'Topical minoxidil does not. Finasteride and oral minoxidil do.' },
    ],
  },
  {
    slug: 'skin',
    label: 'Skin',
    image: '/care/skin.webp',
    tile: 'Prescription and daily care',
    headline: 'A skin routine with a reason for every step.',
    sub: 'Prescription tretinoin reviewed by a provider, alongside everyday serums and sunscreen.',
    brand: [],
    other: ['tretinoin', 'retinol-serum', 'niacinamide-serum', 'vitamin-c-serum', 'mineral-sunscreen'],
    goals: ['Breakouts', 'Fine lines', 'Uneven tone', 'A simple routine'],
    safety:
      'Tretinoin and retinol can cause redness, peeling and sun sensitivity. Use sunscreen daily. Do not use them if you are pregnant or trying to become pregnant without asking your clinician.',
    faq: [
      { q: 'Do I need a prescription?', a: 'Only for tretinoin. The serums and sunscreen are available without one.' },
      { q: 'Will my skin react at first?', a: 'It can. Tell your clinician if irritation is strong or does not settle.' },
    ],
  },
);

/** Home page category blocks, in order. `soon` blocks show no button and sell nothing. */
export const SECTIONS = [
  { id: 'weight-loss', kicker: 'Weight care', title: 'GLP-1 weight care, led by a clinician', body: 'FDA-approved Wegovy® and Zepbound® are available if a provider finds one appropriate for you.', points: ['Online eligibility check', 'Provider review before any prescription', 'Cash prices listed before you start', 'Metabolic lab panel available'], image: CARE_IMAGES.weight, to: '/care/weight-loss', cta: 'Explore weight care' },
  { id: 'womens-health', kicker: "Women's health", title: 'Care for weight, skin and hair', body: 'Support built around your history, not a one-size plan.', points: ['Weight care options', 'Skin and hair options', 'Thyroid lab panel'], image: CARE_IMAGES.women, to: '/care/womens-health', cta: "Explore women's health" },
  { id: 'mens-health', kicker: "Men's health", title: 'Erections, hair and hormones', body: 'Private online care for the things that are easy to put off.', points: ['Sildenafil and tadalafil', 'Finasteride for hair loss', 'Hormone lab panel before any testosterone'], image: CARE_IMAGES.men, to: '/care/mens-health', cta: "Explore men's health" },
  { id: 'longevity', kicker: 'Longevity', title: 'Know your numbers first', body: 'Lab panels and clinician-reviewed wellness prescriptions.', points: ['Baseline and metabolic panels', 'Micronutrient panel', 'NAD+, glutathione and B12 injections by prescription'], image: CARE_IMAGES.longevity, to: '/care/longevity', cta: 'Explore longevity' },
  { id: 'hair', kicker: 'Hair', title: 'Hair thinning care', body: 'Prescription and over-the-counter options.', points: ['Finasteride', 'Minoxidil, topical or oral'], image: '/care/hair.webp', to: '/care/hair', cta: 'Explore hair care' },
  { id: 'skin', kicker: 'Skin', title: 'Skin care that goes step by step', body: 'Prescription tretinoin plus daily essentials.', points: ['Tretinoin by prescription', 'Retinol, niacinamide and vitamin C', 'Mineral sunscreen'], image: '/care/skin.webp', to: '/care/skin', cta: 'Explore skin care' },
  { id: 'supplements', kicker: 'Supplements', title: 'Everyday basics', body: 'No prescription needed.', points: ['Protein, creatine and electrolytes', 'Vitamin D3 + K2, magnesium, omega-3'], image: '/care/supplements.webp', to: '/shop/daily-wellness', cta: 'Shop supplements', note: 'These statements have not been evaluated by the Food and Drug Administration. These products are not intended to diagnose, treat, cure, or prevent any disease.' },
  { id: 'peptides', kicker: 'Peptides', title: 'Peptide care', body: 'Not offered yet. We will only add what a clinician can lawfully prescribe.', points: [], image: '/care/peptides.webp', soon: true },
  { id: 'meals', kicker: 'Nutrition', title: 'Prepared meals', body: 'Meals to go alongside weight care are planned.', points: [], image: '/care/meals.webp', soon: true },
];

const moment = (file, label, alt) => ({ src: `/care/moments/${file}.webp`, label, alt });
export const MOMENTS = [
  moment('trail-run', 'Trail running', 'Two people running on a coastal trail'),
  moment('tai-chi', 'Tai chi', 'Older woman practising tai chi in a garden'),
  moment('swimming', 'Swimming', 'Woman sitting at the edge of an indoor pool'),
  moment('strength', 'Strength training', 'Man lifting dumbbells in a gym'),
  moment('lake-walk', 'Walking', 'Older couple walking beside a lake'),
  moment('studio', 'Studio classes', 'Woman on a yoga mat in a wellness studio'),
  moment('cycling', 'Cycling', 'Young woman cycling on a tree-lined path'),
  moment('hiking', 'Hiking', 'Man hiking on a mountain ridge'),
  moment('stretching', 'Stretching at home', 'Woman stretching on a mat at home'),
  moment('park-walk', 'Park walks', 'Woman walking in a park'),
  moment('home-rest', 'Recovery', 'Man resting on a sofa after exercise'),
  moment('together', 'Time together', 'Couple relaxing on a sofa'),
];

export const findCare = (slug) => CARE.find((c) => c.slug === slug);

const UTM_KEY = 'mr_attribution';
const UTM_FIELDS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'gclid', 'fbclid', 'affid'];

/** Remembers which ad brought the visitor. Only marketing parameters, never health answers. */
export function captureAttribution(search) {
  const params = new URLSearchParams(search);
  const found = UTM_FIELDS.filter((k) => params.get(k)).map((k) => `${k}=${params.get(k).slice(0, 120)}`);
  if (found.length && !sessionStorage.getItem(UTM_KEY)) sessionStorage.setItem(UTM_KEY, found.join(' · '));
  return sessionStorage.getItem(UTM_KEY) || '';
}
