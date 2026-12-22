/**
 * One lane per audience. Each lane owns its own landing journey, its own adaptive
 * intake questions and its own education.
 *
 * Copy rules for this file: illustrative only, no efficacy claims, no before/after,
 * no testimonials, no prices, no state-county claims. A prescription is never promised.
 */

const STEP_KEYS = ['life', 'intake', 'labs', 'provider', 'plan', 'follow'];
const SHADES = ['moss', 'cream', 'surface', 'cream', 'surface', 'cream'];

const arc = (pairs) =>
  pairs.map(([title, body], i) => ({
    key: STEP_KEYS[i],
    num: String(i + 1).padStart(2, '0'),
    title,
    body,
    shade: SHADES[i],
  }));

const q = (id, label, type, options, note) => ({ id, label, type, options, note });

/** Asked in every lane, because a clinician needs them in every lane. */
const TAIL = [
  q('meds', 'What medications or supplements do you take?', 'text', null, 'Anything daily. Write "none" if nothing.'),
  q('conditions', 'Anything ongoing a clinician should know about?', 'text', null, 'Heart, blood pressure, thyroid, pregnancy, or anything else.'),
  q('state', 'Which state do you live in?', 'text', null, 'Two letters is fine. Coverage depends on where a clinician is licensed.'),
  q('email', 'Where should we send your next step?', 'text', null, 'Used for your care only. No marketing without a separate opt-in.'),
];

export const LANES = [
  {
    slug: 'mens-health',
    label: "Men's health",
    kicker: "Men's health · 30–50",
    audience: 'Fatigue, drive, recovery',
    headline: "The energy you had at 30 didn't leave. It got buried.",
    sub: 'Sign up and complete your assessment. A licensed clinician reviews labs, sleep, training and stress together.',
    products: ['compounded-ed', 'enclomiphene', 'testosterone-cypionate', 'hormone-lab-panel', 'sildenafil', 'tadalafil', 'finasteride'],
    chapters: arc([
      ['The 3pm wall', 'You used to push through the afternoon. Now it pushes back. That shift is the reason to look at numbers instead of guessing.'],
      ['Three minutes, not three weeks', 'A short set of questions about energy, drive, sleep and recovery. You can stop at any point, and nothing is charged.'],
      ['Numbers, not hunches', 'Where a clinician needs it, a hormone and metabolic panel comes first. Testosterone is never prescribed on a hunch.'],
      ['A licensed clinician reads it', 'A provider licensed in your state reviews your history and your results. Some men are told no, and that is a real answer.'],
      ['A plan, if one fits', 'If treatment is appropriate and lawful where you live, a plan is written. If it is not, you get the reasoning in writing.'],
      ['Checked, not forgotten', 'Follow-up visits review how it is going, adjust or stop treatment, and keep refills tied to a clinician review.'],
    ]),
    education: [
      { title: 'Why labs come first', body: 'Testosterone affects blood pressure, red blood cells and fertility. A baseline makes the decision traceable instead of a guess.' },
      { title: "What 'low' actually means", body: 'Two morning readings, symptoms and a clinician read. Not one number from a wellness app.' },
      { title: 'What we will not do', body: 'No prescription without a diagnosis, no controlled substance without state-compliant review, no promises about how you will feel.' },
    ],
    safety:
      'Testosterone is a controlled substance. It can raise blood pressure, thicken the blood and reduce sperm production, and it is not appropriate for men trying to conceive. Never start it without labs and a clinician.',
    faq: [
      { q: 'Can I get testosterone by asking?', a: 'No. It requires symptoms, lab results and a clinician diagnosis, and state rules apply.' },
      { q: 'What if my labs are normal?', a: 'Then a prescription is not the answer, and you will be told so along with what else could explain the fatigue.' },
      { q: 'Is anything charged before review?', a: 'No. Payment unlocks only after a clinician approves treatment.' },
    ],
    questions: [
      q('age', 'How old are you?', 'choice', ['30–35', '36–40', '41–45', '46–50', '51+']),
      q('concern', 'What bothers you most?', 'choice', ['Afternoon fatigue', 'Low drive', 'Slow recovery', 'Poor sleep', 'All of it']),
      q('duration', 'How long has this been going on?', 'choice', ['A few months', '6–12 months', 'More than a year']),
      q('sleep', 'How would you rate your sleep?', 'scale'),
      ...TAIL,
    ],
  },
  {
    slug: 'womens-health',
    label: "Women's health",
    kicker: 'Women · 40–60',
    audience: 'Perimenopause, sleep, mood',
    headline: 'Perimenopause is not a personality change.',
    sub: 'Sleep, mood, cycles and temperature reviewed together, by a clinician who treats this stage as its own thing.',
    products: ['female-hrt-dhea', 'willow-hair-tablet', 'ghk-cu-vital-hair', 'hormone-lab-panel', 'thyroid-panel', 'tretinoin', 'oral-minoxidil', 'wegovy', 'zepbound'],
    chapters: arc([
      ['The 3am wake-up', 'You fall asleep fine and wake at three running a mental list. That pattern is common, and it is worth a clinical look.'],
      ['Say it in your own words', 'Cycle changes, sleep, mood, temperature, history. No box has to be ticked as bad enough to start.'],
      ['Only the tests that change a decision', 'Hormone testing in perimenopause is often unhelpful on its own. Your clinician orders what will actually guide care.'],
      ['A clinician who knows this stage', 'A provider licensed in your state reviews your history, including anything that makes hormone therapy risky for you.'],
      ['Options, with trade-offs named', 'If treatment fits, the plan names the risks, the follow-up schedule and what would make us stop.'],
      ['Reviewed as you go', 'Symptoms shift and doses get revisited. Refills stay tied to a review, not to a subscription timer.'],
    ]),
    education: [
      { title: 'Why one hormone test rarely answers this', body: 'Levels swing from day to day in perimenopause. Symptoms and history usually carry more weight than a single draw.' },
      { title: 'What makes hormone therapy risky', body: 'Clot history, migraine with aura, liver disease and hormone-sensitive cancer all change the conversation. All are asked about.' },
      { title: 'What we will not claim', body: 'We will not promise better sleep, smoother moods or a reset. We will explain what is known and what is not.' },
    ],
    safety:
      'Hormone therapy is not right for everyone. It can raise the risk of blood clots, stroke and some cancers, and it interacts with other conditions. Tell your clinician about pregnancy, breastfeeding, migraine with aura, liver disease, and any history of clot or hormone-sensitive cancer.',
    faq: [
      { q: 'Do you treat menopause here?', a: 'This lane is built for it. Whether hormone therapy is appropriate is a clinical decision, and it is not offered in every state yet.' },
      { q: 'Do I have to take hormones?', a: 'No. Plenty of plans are non-hormonal, and some people need no prescription at all.' },
      { q: 'Is anything charged before review?', a: 'No. Payment unlocks only after a clinician approves treatment.' },
    ],
    questions: [
      q('age', 'How old are you?', 'choice', ['40–45', '46–50', '51–55', '56–60', '61+']),
      q('concern', 'What would you most like help with?', 'choice', ['Sleep', 'Mood and irritability', 'Cycle changes', 'Hot flushes and temperature', 'All of it']),
      q('cycles', 'Where are your cycles right now?', 'choice', ['Regular', 'Irregular', 'Stopped within a year', 'Stopped over a year ago']),
      q('severity', 'How much is this affecting your days?', 'scale'),
      ...TAIL,
    ],
  },
  {
    slug: 'weight-loss',
    label: 'Weight care',
    kicker: 'Weight care · adults',
    audience: 'Metabolic health and GLP-1',
    headline: 'A clinician decides. A coupon does not.',
    sub: 'GLP-1 and metabolic care with an eligibility check, a provider review, and a plan that actually gets followed up.',
    products: [
      'wegovy',
      'zepbound',
      'ozempic',
      'mounjaro',
      'compounded-semaglutide',
      'compounded-tirzepatide',
      'semaglutide-microdose',
      'tirzepatide-microdose',
      'sublingual-semaglutide',
      'liraglutide',
      'semaglutide-12-week',
      'tirzepatide-12-week',
      'sublingual-semaglutide-12-week',
      'consultation-only',
      'metabolic-health-panel',
    ],
    chapters: arc([
      ['The scale stopped telling the whole story', 'Weight, energy, blood pressure and sleep move together. The first step is describing what is actually happening.'],
      ['Eligibility, honestly asked', 'History, medications and prior attempts. If a GLP-1 is not appropriate for you, you are told before anything is charged.'],
      ['Baseline before anything', 'Metabolic markers where a clinician needs them, so the plan starts from data rather than a target weight.'],
      ['Reviewed by a licensed clinician', 'A provider licensed in your state decides whether treatment is appropriate and lawful for you.'],
      ['Brand or compounded, named plainly', 'If a prescription fits, you will know exactly what it is, whether the FDA has approved it, and your confirmed cash price before you start.'],
      ['Titration and check-ins', 'Dose changes happen on a schedule with a clinician, not on a whim, and side effects get reviewed rather than ignored.'],
    ]),
    education: [
      { title: "What 'compounded' means", body: 'A 503A pharmacy prepares it under your prescriber order. It is not FDA-approved as a finished product, and the FDA does not review it for safety, effectiveness or quality.' },
      { title: 'Boxed warnings, in plain language', body: 'GLP-1 medicines carry a boxed warning about thyroid C-cell tumours and are not for people with a personal or family history of medullary thyroid carcinoma or MEN 2.' },
      { title: 'Why the price is cash-pay', body: 'No insurance is billed. Your cash price is confirmed before you start, and it is charged only after a clinician approves treatment.' },
    ],
    safety:
      'GLP-1 medicines carry a boxed warning about thyroid C-cell tumours. Do not use them if you or a family member has had medullary thyroid carcinoma, or if you have MEN 2. Common side effects include nausea, diarrhoea, constipation and vomiting. Serious risks include pancreatitis and gallbladder disease. Not for use during pregnancy.',
    faq: [
      { q: 'Will I definitely get a prescription?', a: 'No. A clinician decides after reviewing your history, and some people are not good candidates.' },
      { q: 'How much weight will I lose?', a: 'Results vary. Your clinician can explain what the trials of a specific medicine found, without promising anything for you.' },
      { q: 'Is anything charged before review?', a: 'No. Payment unlocks only after a clinician approves treatment.' },
    ],
    questions: [
      q('goal', 'What are you aiming for?', 'choice', ['Lose 1–20 lb', 'Lose 21–50 lb', 'Lose more than 50 lb', 'Not sure yet']),
      q('prior', 'Have you used a GLP-1 before?', 'choice', ['Never', 'In the past', 'Currently, elsewhere']),
      q('conditions', 'Any of these apply?', 'choice', ['Thyroid cancer (personal or family)', 'MEN 2', 'Pancreatitis', 'None of these']),
      q('impact', 'How much is weight affecting your daily life?', 'scale'),
      ...TAIL,
    ],
  },
  {
    slug: 'longevity',
    label: 'Longevity',
    kicker: 'Longevity · 35+',
    audience: 'Preventive and baseline labs',
    headline: 'Measure first. Then decide.',
    sub: 'Baseline labs and clinician-reviewed wellness care for people planning the long game.',
    products: [
      'nad-injection',
      'glutathione-injection',
      'b12-injection',
      'methylene-blue-capsules',
      'anti-nausea',
      'ipamorelin',
      'tb-500-therapy',
      'bpc-157-therapy',
      'epitalon-therapy',
      'ghk-cu-therapy',
      'mots-c-therapy',
      'pt-141',
      'sermorelin-therapy',
      'tesamorelin-therapy',
      'thymosin-alpha-1',
      'cjc-ipamorelin-therapy',
      'pinealon',
      'pe22-28',
      'selank',
      'semax-therapy',
      'kpv-therapy',
      'multi-rx-bundle',
      'baseline-lab-panel',
      'metabolic-health-panel',
      'micronutrient-panel',
    ],
    chapters: arc([
      ['You feel fine. That is not data.', 'Most people meet their first real numbers in their forties. A baseline beats guesswork and beats a supplement stack.'],
      ['What you want to know', 'Energy, recovery, family history, what you already take. Nothing is assumed from a wearable.'],
      ['A baseline panel', 'Metabolic, micronutrient and hormone markers where they would change a decision. Not a shopping list of tests.'],
      ['A clinician interprets it with you', 'Results without a conversation are just numbers on a portal. The review is the product.'],
      ['Prescriptions only where appropriate', 'Some people need nothing. Some need a deficiency corrected. Very few need a stack.'],
      ['Repeat testing', 'A plan that never gets re-measured is not a plan. Follow-up decides what stays.'],
    ]),
    education: [
      { title: 'No medicine is approved to reverse ageing', body: 'Anything claiming otherwise is selling something. We will not.' },
      { title: 'What a panel can and cannot tell you', body: 'It can find a deficiency or a risk marker. It cannot predict how long you will live.' },
      { title: 'Why we do not sell protocols', body: 'A fixed protocol sold before labs is a guess wearing a lab coat.' },
    ],
    safety:
      'Injectable wellness products are not proven to slow ageing or treat disease. They can cause injection-site reactions, nausea, headache or allergic reaction. Tell your clinician about every medicine and supplement you take.',
    faq: [
      { q: 'Do I need labs first?', a: 'Often, yes. Your clinician will tell you which results they need and why.' },
      { q: 'Are these FDA-approved for longevity?', a: 'No medicine is FDA-approved to extend life or reverse ageing.' },
      { q: 'Is anything charged before review?', a: 'No. Payment unlocks only after a clinician approves treatment.' },
    ],
    questions: [
      q('goal', 'What are you after?', 'choice', ['More energy', 'Better recovery', 'Know my numbers', 'Healthy ageing']),
      q('labs', 'When were your last labs?', 'choice', ['Never', 'Within a year', 'Over a year ago']),
      q('stack', 'Do you take supplements now?', 'choice', ['None', 'A few', 'Quite a few']),
      q('readiness', 'How ready are you to change something?', 'scale'),
      ...TAIL,
    ],
  },
  {
    slug: 'sexual-health',
    label: 'Sexual health',
    kicker: 'Sexual health · discreet',
    audience: 'Erections, privacy first',
    headline: 'A private conversation, with a clinician.',
    sub: 'Erection concerns reviewed properly, including the heart and medication questions that matter more than the prescription.',
    products: ['sildenafil', 'tadalafil'],
    chapters: arc([
      ['It is easier to ignore it', 'Most men wait about a year before asking. The waiting is the hard part, not the conversation.'],
      ['Discreet, specific questions', 'Onset, morning erections, medications, blood pressure, stress. Nothing here is shared with anyone else.'],
      ['Sometimes labs, sometimes not', 'Where a clinician needs metabolic or hormone results first, they will say so before anything is prescribed.'],
      ['A licensed clinician reviews it', 'Nitrates and several heart conditions make these medicines unsafe. That check is the entire point.'],
      ['A plan with the safety rules attached', 'If appropriate, a prescription with clear instructions and what to do if something goes wrong.'],
      ['Check-ins that stay private', 'Refills stay tied to a review, and you can stop at any time without a phone call.'],
    ]),
    education: [
      { title: 'Never combine with nitrates', body: 'Sildenafil and tadalafil with nitrates can cause a dangerous drop in blood pressure. This is not a small warning.' },
      { title: 'Why the heart question comes first', body: 'Erection difficulty can be an early signal of vascular disease. A clinician should not skip it.' },
      { title: 'What we will not promise', body: 'No guarantees about performance, and no prescription if the safety check fails.' },
    ],
    safety:
      'Never take sildenafil or tadalafil with nitrates. Tell your clinician about heart conditions, recent heart attack or stroke, low blood pressure, and every other medicine you take.',
    faq: [
      { q: 'Is this really private?', a: 'Your answers go to the clinical team reviewing your case. They are not posted anywhere and not used for marketing.' },
      { q: 'Do I need labs?', a: 'Sometimes. It depends on your history and what your clinician needs to rule out.' },
      { q: 'Is anything charged before review?', a: 'No. Payment unlocks only after a clinician approves treatment.' },
    ],
    questions: [
      q('concern', 'What would you like help with?', 'choice', ['Erections', 'Timing', 'Drive', 'All of it']),
      q('morning', 'Do you still wake with morning erections?', 'choice', ['Usually', 'Sometimes', 'Rarely', 'Not sure']),
      q('heart', 'Any heart or blood pressure condition?', 'choice', ['No', 'Blood pressure', 'Heart condition', 'Not sure']),
      q('privacy', 'How much is this affecting you?', 'scale'),
      ...TAIL,
    ],
  },
  {
    slug: 'hair',
    label: 'Hair',
    kicker: 'Hair · adults',
    audience: 'Thinning and shedding',
    headline: 'Thinning hair, looked at properly.',
    sub: 'Pattern, shedding and scalp reviewed before anything is prescribed.',
    products: [
      'willow-hair-tablet',
      'follicle-fix',
      'hair-revive',
      'raven-hair',
      'ghk-cu-vital-hair',
      'cedar-capsules',
      'finasteride',
      'oral-minoxidil',
      'topical-minoxidil',
    ],
    chapters: arc([
      ['The photo you avoid', 'Hairline photos, hats, angles. Naming it is the part that takes longest.'],
      ['Where it is and when it started', 'Pattern matters more than volume. A few questions and a photo do most of the work.'],
      ['Only if the pattern is unclear', 'Most hair loss needs no labs. Where the pattern is unusual, a clinician will order them.'],
      ['A clinician reviews the cause', 'Pattern loss, shedding after illness, thyroid and iron all look different and are treated differently.'],
      ['Prescription or over-the-counter, named', 'Some options need a prescription and some do not. You will know which you are getting.'],
      ['Slow, measured, re-checked', 'Hair changes over months, not weeks. Follow-up decides whether to continue.'],
    ]),
    education: [
      { title: 'Hair moves slowly', body: 'Any honest plan is measured in months. Anything promising a fortnight is not honest.' },
      { title: 'Finasteride and pregnancy', body: 'Finasteride must not be taken or handled by anyone pregnant or trying to conceive.' },
      { title: 'What is over the counter', body: 'Topical minoxidil is. Finasteride and oral minoxidil are not.' },
    ],
    safety:
      'Finasteride can cause sexual side effects and mood changes, and must not be taken or handled when pregnant. Minoxidil can cause scalp irritation, unwanted hair growth, swelling, dizziness or a fast heartbeat. Oral minoxidil is not FDA-approved for hair loss.',
    faq: [
      { q: 'How soon would I notice anything?', a: 'Hair changes slowly and results vary. Your clinician can tell you what to expect from a specific medicine.' },
      { q: 'Do I need a prescription?', a: 'Topical minoxidil does not. Finasteride and oral minoxidil do.' },
      { q: 'Is anything charged before review?', a: 'No. Payment unlocks only after a clinician approves treatment.' },
    ],
    questions: [
      q('pattern', 'Where are you noticing it?', 'choice', ['Thinning on top', 'Receding hairline', 'Overall shedding', 'Not sure']),
      q('onset', 'When did it start?', 'choice', ['Under 6 months', '6–12 months', 'Over a year']),
      q('family', 'Family history of hair loss?', 'choice', ['Yes', 'No', 'Not sure']),
      q('impact', 'How much does it bother you?', 'scale'),
      ...TAIL,
    ],
  },
  {
    slug: 'skin',
    label: 'Skin',
    kicker: 'Skin · adults',
    audience: 'Acne, tone, texture',
    headline: 'A routine with a reason for every step.',
    sub: 'Prescription tretinoin where it is appropriate, and a simple base routine that does not need one.',
    products: ['tretinoin', 'retinol-serum', 'niacinamide-serum', 'vitamin-c-serum', 'mineral-sunscreen'],
    chapters: arc([
      ['The mirror negotiation', 'Breakouts, texture, tone. Most routines fail because there are too many steps, not too few.'],
      ['Your skin, described', 'Skin type, what you have tried, what reacted badly, and what you are actually willing to do nightly.'],
      ['Usually no labs, sometimes photos', 'Photos carry more information than bloodwork here. A clinician will say what they need.'],
      ['A clinician reviews the cause', 'Acne, rosacea and pigmentation are different problems with different first-line answers.'],
      ['Prescription or shelf, named', 'Tretinoin needs a prescription. Serums and sunscreen do not, and you will know which is which.'],
      ['Re-checked, not restocked', 'Follow-up decides whether to continue, step down or stop because of irritation.'],
    ]),
    education: [
      { title: 'Why tretinoin is not for everyone', body: 'Pregnancy, breastfeeding and a low tolerance for irritation all change the answer.' },
      { title: 'Sunscreen is the active ingredient', body: 'Every retinoid makes sun sensitivity worse. Skipping sunscreen undoes the rest.' },
      { title: 'What we will not claim', body: 'No promises of clear skin, no before-and-after galleries, no invented reviews.' },
    ],
    safety:
      'Tretinoin and retinol can cause redness, peeling and sun sensitivity. Use sunscreen daily. Do not use them if you are pregnant or trying to become pregnant without asking your clinician.',
    faq: [
      { q: 'Do I need a prescription?', a: 'Only for tretinoin. The serums and sunscreen are available without one.' },
      { q: 'Will my skin react at first?', a: 'It can. Tell your clinician if irritation is strong or does not settle.' },
      { q: 'Is anything charged before review?', a: 'No. Payment unlocks only after a clinician approves treatment.' },
    ],
    questions: [
      q('concern', 'What bothers you most?', 'choice', ['Breakouts', 'Fine lines', 'Uneven tone', 'A simple routine']),
      q('type', 'How would you describe your skin?', 'choice', ['Dry', 'Oily', 'Combination', 'Sensitive']),
      q('tried', 'Have you used a retinoid before?', 'choice', ['Never', 'Over the counter', 'Prescription']),
      q('routine', 'How consistent is your routine?', 'scale'),
      ...TAIL,
    ],
  },
];

/** Ad and social deep links use short names. They resolve to the canonical lane. */
export const LANE_ALIASES = {
  trt: 'mens-health',
  testosterone: 'mens-health',
  men: 'mens-health',
  hrt: 'womens-health',
  menopause: 'womens-health',
  perimenopause: 'womens-health',
  women: 'womens-health',
  glp1: 'weight-loss',
  glp: 'weight-loss',
  weight: 'weight-loss',
  ed: 'sexual-health',
  sex: 'sexual-health',
  wellness: 'longevity',
  energy: 'longevity',
  hair_loss: 'hair',
  skincare: 'skin',
};

export const findLane = (slug) => LANES.find((l) => l.slug === (LANE_ALIASES[slug] || slug));

export const otherLanes = (slug) => LANES.filter((l) => l.slug !== slug);

/** Ad/social intent → the lane that should receive it. */
export const INTENT_TO_LANE = {
  weight_loss: 'weight-loss',
  weight: 'weight-loss',
  glp1: 'weight-loss',
  mens_health: 'mens-health',
  trt: 'mens-health',
  womens_health: 'womens-health',
  hrt: 'womens-health',
  perimenopause: 'womens-health',
  longevity: 'longevity',
  wellness: 'longevity',
  sexual_health: 'sexual-health',
  ed: 'sexual-health',
  hair: 'hair',
  skin: 'skin',
};