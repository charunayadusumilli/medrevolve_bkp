/**
 * Clinical intake rules. Pure functions, no network.
 *
 * Privacy: answers to the screening questions are used on screen to reach an outcome.
 * Only the outcome and the contact details are saved. Turn STORE_HEALTH_ANSWERS on only
 * after a signed BAA covers wherever those answers would be stored.
 */
export const STORE_HEALTH_ANSWERS = false;

/** Set to true only when a signed pharmacy agreement covers compounded preparations. */
export const COMPOUNDS_AVAILABLE = false;

export const PROGRAMS = [
  { id: 'weight-loss', label: 'Weight loss', blurb: 'Prescription GLP-1 care reviewed by a clinician.', rx: true, compound: true, goals: ['Lose body fat', 'Reduce appetite and cravings', 'Keep muscle while losing weight', 'Improve metabolic health'] },
  { id: 'longevity', label: 'Longevity and energy', blurb: 'Labs first, then clinician-reviewed support.', rx: true, compound: true, goals: ['More energy', 'Better recovery', 'Know my numbers', 'Healthy aging'] },
  { id: 'mens-health', label: "Men's health", blurb: 'Erections, hair and hormone health.', rx: true, compound: false, goals: ['Erections', 'Hair loss', 'Low energy or hormones', 'General check-up'] },
  { id: 'womens-health', label: "Women's health", blurb: 'Weight, skin and hair.', rx: true, compound: false, goals: ['Weight', 'Skin', 'Hair thinning', 'Not sure yet'] },
  { id: 'hair', label: 'Hair', blurb: 'Thinning and regrowth.', rx: true, compound: false, goals: ['Thinning on top', 'Receding hairline', 'Overall shedding', 'Not sure yet'] },
  { id: 'skin', label: 'Skin', blurb: 'Prescription and daily care.', rx: true, compound: false, goals: ['Breakouts', 'Fine lines', 'Uneven tone', 'A simple routine'] },
  { id: 'supplements', label: 'Everyday supplements', blurb: 'No prescription needed.', rx: false, compound: false, goals: ['Protein and recovery', 'Sleep and stress', 'General wellness'] },
];

export const JOURNEY = [
  'I have tried many approaches and nothing lasts',
  'I can change, but I always go back',
  'Progress is slow',
  'I am doing fine and want to speed up',
  'I am new to this',
];

/**
 * Screening items. `stop` ends the online path. `review` sends the case to a clinician with a flag.
 * `for` limits an item to programs where it matters.
 */
export const SCREEN = [
  { id: 'mtc', text: 'Thyroid cancer (medullary) or MEN 2, in me or my family', stop: true, for: ['weight-loss', 'womens-health', 'longevity'] },
  { id: 'pregnant', text: 'Pregnant, trying to become pregnant, or breastfeeding', stop: true, for: ['weight-loss', 'womens-health', 'hair', 'skin', 'mens-health', 'longevity'], femaleOnly: true },
  { id: 'nitrates', text: 'I take nitrate medicine for chest pain or heart disease', stop: true, for: ['mens-health'] },
  { id: 'eating', text: 'A current or past eating disorder', review: true, for: ['weight-loss'] },
  { id: 'pancreas', text: 'Pancreatitis, gallbladder, kidney or liver disease', review: true, for: ['weight-loss', 'longevity'] },
  { id: 'diabetes', text: 'Diabetes, or I take insulin or a sulfonylurea', review: true, for: ['weight-loss', 'longevity'] },
  { id: 'heart', text: 'Heart disease, stroke, or uncontrolled blood pressure', review: true, for: ['weight-loss', 'mens-health', 'longevity', 'hair'] },
  { id: 'cancer', text: 'Cancer treatment now or in the past five years', review: true, for: ['longevity', 'mens-health'] },
  { id: 'meds', text: 'I take prescription medicines or blood thinners', review: true, for: ['weight-loss', 'mens-health', 'womens-health', 'longevity', 'hair', 'skin'] },
  { id: 'allergy', text: 'A serious allergy to a medicine', review: true, for: ['weight-loss', 'mens-health', 'womens-health', 'longevity', 'hair', 'skin'] },
];

export const screenFor = (programs, sex) => {
  const set = new Set(programs);
  return SCREEN.filter((s) => s.for.some((p) => set.has(p)) && (!s.femaleOnly || sex !== 'Male'));
};

export function ageFrom(mm, dd, yyyy) {
  const m = Number(mm), d = Number(dd), y = Number(yyyy);
  if (!m || !d || !y || y < 1900 || m > 12 || d > 31) return null;
  const dob = new Date(y, m - 1, d);
  if (dob.getMonth() !== m - 1) return null;
  const now = new Date();
  let age = now.getFullYear() - y;
  if (now < new Date(now.getFullYear(), m - 1, d)) age -= 1;
  return age;
}

/**
 * Returns one of:
 *  not_eligible      a stop item, under 18, or a state we do not serve
 *  consult_needed    a prescription needs a clinician, flagged cases are marked for closer review
 *  no_consult_needed nothing selected needs a prescription
 */
export function triage({ programs, ticked, age, sex }) {
  if (age == null || age < 18) return { outcome: 'not_eligible', why: 'This service is for adults 18 and over.' };
  const items = screenFor(programs, sex);
  const hit = items.filter((i) => ticked.includes(i.id));
  const stop = hit.find((i) => i.stop);
  if (stop) return { outcome: 'not_eligible', why: 'Based on your answers, this is not something we can offer online. Please talk with your own doctor.' };
  const needsRx = programs.some((p) => PROGRAMS.find((x) => x.id === p)?.rx);
  if (!needsRx) return { outcome: 'no_consult_needed', why: 'These products do not need a prescription, so no clinician visit is needed.' };
  const flagged = hit.some((i) => i.review);
  return {
    outcome: 'consult_needed',
    flagged,
    why: flagged
      ? 'A clinician will look at your answers closely before deciding anything.'
      : 'A clinician reviews your history and decides what, if anything, is appropriate.',
  };
}
