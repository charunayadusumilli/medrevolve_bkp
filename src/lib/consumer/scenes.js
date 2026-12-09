import { CARE_IMAGES, STEPS } from '@/lib/consumer/care';

/** Pastel panel colours, one per care area. Own palette, not copied from any competitor. */
export const TINTS = {
  'weight-loss': '#dcebe0',
  longevity: '#e1e9f0',
  'mens-health': '#f0e8dc',
  'womens-health': '#f3e3e9',
  hair: '#ebe4d8',
  skin: '#f2e5df',
  supplements: '#e7eedf',
  peptides: '#e4e9f2',
  meals: '#f4eadb',
};

const scene = (slug, kicker, title, body, points, portrait, to, cta) => ({
  id: slug, kicker, title, body, points, portrait, wide: `/care/scenes/${{ 'weight-loss': 'weight', 'womens-health': 'womens', 'mens-health': 'mens' }[slug] || slug}.webp`, to, cta, tint: TINTS[slug],
});

export const CATEGORY_SCENES = [
  scene('weight-loss', 'Weight care', 'A plan that fits the way you actually live', 'FDA-approved Wegovy® and Zepbound® are available if a provider finds one appropriate for you.', ['Online eligibility check', 'Provider review before any prescription', 'Cash prices listed first'], CARE_IMAGES.weight, '/care/weight-loss', 'Explore weight care'),
  scene('womens-health', "Women's health", 'Care that follows your whole picture', 'Weight, skin and hair options reviewed by a licensed provider.', ['Weight care options', 'Skin and hair options', 'Thyroid lab panel'], CARE_IMAGES.women, '/care/womens-health', "Explore women's health"),
  scene('mens-health', "Men's health", 'The things that are easy to put off', 'Private online care for erections, hair and hormones.', ['Sildenafil and tadalafil', 'Finasteride for hair loss', 'Hormone labs before any testosterone'], CARE_IMAGES.men, '/care/mens-health', "Explore men's health"),
  scene('longevity', 'Longevity', 'Know your numbers first', 'Lab panels and clinician-reviewed wellness prescriptions.', ['Baseline and metabolic panels', 'Micronutrient panel', 'Injections by prescription'], CARE_IMAGES.longevity, '/care/longevity', 'Explore longevity'),
  scene('hair', 'Hair', 'Thinning hair, looked at properly', 'Prescription and over-the-counter options.', ['Finasteride', 'Minoxidil, topical or oral'], '/care/hair.webp', '/care/hair', 'Explore hair care'),
  scene('skin', 'Skin', 'A routine with a reason for every step', 'Prescription tretinoin plus daily essentials.', ['Tretinoin by prescription', 'Retinol, niacinamide and vitamin C', 'Mineral sunscreen'], '/care/skin.webp', '/care/skin', 'Explore skin care'),
];

export const PROCESS_SCENES = [
  { id: 'step-1', kicker: 'Step 1', title: STEPS[0].title, body: STEPS[0].body, points: [], wide: CARE_IMAGES.visit, to: '/#programs', cta: 'Choose a care area' },
  { id: 'step-2', kicker: 'Step 2', title: STEPS[1].title, body: STEPS[1].body, points: [], wide: '/care/scenes/visit.webp' },
  { id: 'step-3', kicker: 'Step 3', title: STEPS[2].title, body: STEPS[2].body, points: [], wide: '/care/scenes/delivery.webp' },
];
