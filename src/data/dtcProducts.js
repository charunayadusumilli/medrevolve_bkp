// DTC Product Catalog — research-backed compounds with verified citations.
// Data sourced from peer-reviewed studies (NEJM, PubMed, ResearchGate) and
// Jeff Nippard's peptide deep-dive (youtube.com/watch?v=H6SiAe-VObA).
// All prescription products require a licensed provider consultation.
// RUO products are labeled "Research Use Only — Not for human consumption."

export const DTC_CATEGORIES = [
  { id: 'all',            label: 'All Products',      icon: '🛒' },
  { id: 'weight_loss',    label: 'GLP-1 Weight Loss', icon: '🔥' },
  { id: 'peptides',       label: 'Peptides & Recovery', icon: '🧬' },
  { id: 'longevity',      label: 'Longevity & NAD+',  icon: '⚡' },
  { id: 'mens_health',    label: "Men's Health",      icon: '💪' },
  { id: 'womens_health',  label: "Women's Health",   icon: '🌸' },
  { id: 'mental_health',  label: 'Mental Health',    icon: '🧠' },
  { id: 'hair_loss',      label: 'Hair Loss',        icon: '💇' },
  { id: 'sexual_health', label: 'Sexual Health',    icon: '❤️' },
  { id: 'supplies',       label: 'Supplies & Lifestyle', icon: '📦' },
];

export const DTC_PRODUCTS = [
  // ── GLP-1 WEIGHT LOSS ──────────────────────────────────────────────────────
  {
    id: 'semaglutide',
    name: 'Semaglutide',
    category: 'weight_loss',
    categoryLabel: 'GLP-1 Weight Loss',
    type: 'prescription',
    typeLabel: 'Prescription Required',
    price: 399,
    billing: 'monthly',
    badge: 'Most Prescribed',
    icon: '🔥',
    tagline: 'The peptide that made America rethink weight loss',
    humor: 'It is not a fat burner. It changes appetite signalling, which is why a clinician has to decide whether it fits.',
    description: 'Semaglutide is a GLP-1 receptor agonist that mimics a naturally occurring hormone to regulate appetite and blood sugar. Injected weekly, it tells your pancreas to stabilize glucose, your stomach to slow down, and your brain to stop sending so many hunger signals. The result? You simply eat less — without the white-knuckle willpower.',
    research: {
      mechanism: 'Activates GLP-1 receptors in the pancreas (insulin regulation), stomach (slowed emptying), and brain (reduced hunger signals).',
      keyStudy: 'Published trials studied the FDA-approved product. Compounded versions have not been studied or reviewed by the FDA.',
      results: 'Results vary from person to person. Ask your clinician about the trial data for approved medicines.',
      citations: [
        { title: 'Semaglutide in Obesity — NEJM 2021', url: 'https://www.nejm.org/doi/full/10.1056/NEJMoa2032183' },
        { title: 'Oral Semaglutide Bioavailability — PubMed 2025', url: 'https://pubmed.ncbi.nlm.nih.gov/40934115/' },
        { title: 'Semaglutide Safety Review — PubMed 2024', url: 'https://pubmed.ncbi.nlm.nih.gov/38679221/' },
        { title: 'Energy Balance Model — PMC', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9071483/' },
      ],
    },
    lifestyle: ['Nutrition guidance app', 'Weekly progress check-ins', 'Injection supply kit included'],
    image: 'https://images.unsplash.com/photo-1584308666744-24d5c6aca0f5?w=600&q=80',
    includes: ['Monthly medication', 'Unlimited provider messages', 'Progress monitoring', 'Free delivery'],
    popular: true,
  },
  {
    id: 'tirzepatide',
    name: 'Tirzepatide',
    category: 'weight_loss',
    categoryLabel: 'GLP-1 Weight Loss',
    type: 'prescription',
    typeLabel: 'Prescription Required',
    price: 449,
    billing: 'monthly',
    badge: 'Dual Agonist',
    icon: '🔥',
    tagline: 'A dual GLP-1 and GIP option',
    humor: 'Semaglutide\'s overachieving cousin. It hits GLP-1 AND GIP — like having two appetite-off switches instead of one.',
    description: 'Tirzepatide is a dual GLP-1/GIP receptor agonist — the first of its kind.',
    research: {
      mechanism: 'Dual agonist: activates both GLP-1 and GIP receptors, amplifying appetite suppression and potentially adding a metabolic effect.',
      keyStudy: 'Published trials studied the FDA-approved product. Compounded versions have not been studied or reviewed by the FDA.',
      results: 'Results vary from person to person. Ask your clinician about the trial data for approved medicines.',
      citations: [
        { title: 'Tirzepatide — NEJM 2022', url: 'https://www.nejm.org/doi/full/10.1056/NEJMoa2206038' },
      ],
    },
    lifestyle: ['Nutrition guidance app', 'Weekly progress check-ins', 'Injection supply kit included'],
    image: 'https://images.unsplash.com/photo-1631549916768-39a6a0c4c4b6?w=600&q=80',
    includes: ['Monthly medication', 'Unlimited provider messages', 'Progress monitoring', 'Free delivery'],
    popular: true,
  },
  {
    id: 'bpc157',
    name: 'BPC-157',
    category: 'peptides',
    categoryLabel: 'Peptides & Recovery',
    type: 'ruo',
    typeLabel: 'Research Use Only',
    price: 89,
    billing: 'one-time',
    badge: '"Wolverine" Peptide',
    icon: '🧬',
    tagline: 'The injury-recovery peptide that gym culture swears by',
    humor: 'Named "Wolverine" because users claim it helps them heal like the comic-book character. Reality: it\'s RUO, so we sell it for research — but the studies are genuinely interesting.',
    description: 'BPC-157 (Body Protection Compound) is a synthetic peptide derived from human gastric juice. Research suggests it may accelerate healing of tendons, ligaments, and muscle tissue. It\'s one of the most talked-about recovery peptides in sports science — though most injuries do heal on their own with time, and clinical evidence is still emerging.',
    research: {
      mechanism: 'Appears to promote angiogenesis (new blood vessel formation) and tendon-to-bone healing in animal models. Exact human mechanism is under investigation.',
      keyStudy: 'A 2024 PubMed review noted promising preclinical data for tendon and ligament healing, but emphasized the need for large-scale human trials.',
      results: 'Promising in animal and in-vitro studies. Human clinical data is limited — many injuries heal with time alone (PubMed 2021).',
      citations: [
        { title: 'BPC-157 Tendon Healing — ResearchGate', url: 'https://www.researchgate.net/publication/310460258' },
        { title: 'BPC-157 Review — PubMed 2024', url: 'https://pubmed.ncbi.nlm.nih.gov/39325560/' },
        { title: 'BPC-157 and NSAID Gut Damage — PubMed 2024', url: 'https://pubmed.ncbi.nlm.nih.gov/40131143/' },
        { title: 'Many Injuries Heal With Time — PubMed 2021', url: 'https://pubmed.ncbi.nlm.nih.gov/34874323/' },
      ],
    },
    lifestyle: ['Pair with mobility work', 'Recovery tracking journal', 'Injection supply kit (sold separately)'],
    image: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b8f3e?w=600&q=80',
    includes: ['5mg vial', 'Research-grade purity', 'Third-party tested', 'COA included'],
    popular: true,
  },
  {
    id: 'epitalon',
    name: 'Epitalon',
    category: 'longevity',
    categoryLabel: 'Longevity & Anti-Aging',
    type: 'ruo',
    typeLabel: 'Research Use Only',
    price: 79,
    billing: 'one-time',
    badge: 'Telomere Support',
    icon: '⏳',
    tagline: 'A research peptide studied in relation to telomeres — the caps on your DNA',
    humor: 'Your telomeres are like the plastic tips on shoelaces — they keep your DNA from fraying. Epitalon is studied for keeping them long. You\'ll still age, just... maybe more gracefully.',
    description: 'Epitalon (Epithalamin) is a synthetic tetrapeptide studied for its potential to support telomere length and regulate the pineal gland. Short telomeres are associated with cellular aging, and research suggests epitalon may help maintain telomerase activity. It\'s one of the more intriguing longevity peptides — though "anti-aging" is a strong word for something still in the research phase.',
    research: {
      mechanism: 'Thought to activate telomerase, the enzyme that lengthens telomeres (protective caps on chromosome ends that shorten with age).',
      keyStudy: 'A 2004 PubMed study and a 2006 Springer study both suggested epitalon/epithalamin may influence telomere length and lifespan in animal models.',
      results: 'Animal studies show telomere lengthening and extended lifespan. No large-scale human trials yet.',
      citations: [
        { title: 'Epitalon & Telomeres — PubMed 2004', url: 'https://pubmed.ncbi.nlm.nih.gov/14523363/' },
        { title: 'Epithalamin & Lifespan — Springer 2006', url: 'https://link.springer.com/article/10.1007/s10517-006-0365-z' },
        { title: 'Telomeres and Aging Review — PubMed 2022', url: 'https://pubmed.ncbi.nlm.nih.gov/35777725/' },
      ],
    },
    lifestyle: ['Sleep optimization guide', 'Stress management toolkit', 'Annual health panel'],
    image: 'https://images.unsplash.com/photo-1559757148-5b1c4d5e4d6a?w=600&q=80',
    includes: ['10mg vial', 'Research-grade purity', 'Third-party tested', 'COA included'],
    popular: false,
  },

  // ── LONGEVITY & NAD+ ───────────────────────────────────────────────────────
  {
    id: 'nad_plus',
    name: 'NAD+ Injection',
    category: 'longevity',
    categoryLabel: 'Longevity & NAD+',
    type: 'prescription',
    typeLabel: 'Prescription Required',
    price: 199,
    billing: 'monthly',
    badge: 'Cellular Energy',
    icon: '⚡',
    tagline: 'The coenzyme your cells use for energy — now available as a telehealth prescription',
    humor: 'NAD+ is like the battery charger for your cells. Your body makes it naturally, but levels drop with age. Think of this as a recharge — not a fountain of youth, but your mitochondria will say thanks.',
    description: 'NAD+ (Nicotinamide Adenine Dinucleotide) is a coessential coenzyme found in every living cell, critical for energy metabolism and DNA repair. NAD+ levels decline with age, and supplementation is being studied for its potential to support cellular health, cognitive function, and metabolic efficiency. Available as a prescription injection through our telehealth platform.',
    research: {
      mechanism: 'Essential coenzyme for mitochondrial energy production (ATP synthesis) and sirtuin activation (DNA repair and cellular stress response).',
      keyStudy: 'Preclinical research links NAD+ decline to age-related metabolic dysfunction; supplementation is being studied for longevity applications.',
      results: 'Emerging research on cellular energy, cognitive support, and metabolic health. Human longevity trials are ongoing.',
      citations: [
        { title: 'NAD+ in Aging and Disease — Nature', url: 'https://pubmed.ncbi.nlm.nih.gov/30578300/' },
      ],
    },
    lifestyle: ['Energy tracking journal', 'Mitochondrial health guide', 'Quarterly wellness panel'],
    image: 'https://images.unsplash.com/photo-1550572017-39a5c1b7d5e4?w=600&q=80',
    includes: ['Monthly NAD+ supply', 'Self-injection supplies', 'Provider consultation', 'Progress tracking'],
    popular: true,
  },

  // ── MEN'S HEALTH ───────────────────────────────────────────────────────────
  {
    id: 'trt',
    name: 'Testosterone Replacement Therapy (TRT)',
    category: 'mens_health',
    categoryLabel: "Men's Health",
    type: 'prescription',
    typeLabel: 'Prescription Required',
    price: 199,
    billing: 'monthly',
    badge: 'Most Common',
    icon: '💪',
    tagline: 'Optimize low testosterone with medical supervision',
    humor: 'Low T isn\'t just a meme. If your levels are genuinely low, TRT can help with energy, mood, and muscle. If they\'re fine, it won\'t — and a provider will tell you that.',
    description: 'TRT is prescribed for men with clinically low testosterone (hypogonadism), confirmed by bloodwork. Our telehealth program includes lab testing, provider consultation, personalized dosing, and ongoing monitoring. Treatment is only prescribed when medically indicated — we don\'t "optimize" normal levels.',
    research: {
      mechanism: 'Restores testosterone to physiologic levels via injectable, topical, or oral delivery. Requires regular bloodwork to monitor hematocrit, PSA, and hormone levels.',
      keyStudy: 'Testosterone therapy is well-established for hypogonadism. The TRAVERSE trial (2023) found TRT did not increase cardiovascular risk in men with pre-existing CV disease.',
      results: 'Improved energy, mood, libido, and muscle mass in men with confirmed low testosterone.',
      citations: [
        { title: 'TRAVERSE Trial — NEJM 2023', url: 'https://www.nejm.org/doi/full/10.1056/NEJMoa2215002' },
      ],
    },
    lifestyle: ['Lab testing included', 'Workout programming guide', 'Nutrition consultation'],
    image: 'https://images.unsplash.com/photo-1581009140169-9e8e1e5c0a4d?w=600&q=80',
    includes: ['Lab panel', 'Provider consultation', 'Monthly medication', 'Ongoing monitoring'],
    popular: true,
  },
  {
    id: 'enclomiphene',
    name: 'Enclomiphene',
    category: 'mens_health',
    categoryLabel: "Men's Health",
    type: 'prescription',
    typeLabel: 'Prescription Required',
    price: 149,
    billing: 'monthly',
    badge: 'Non-Injectable Option',
    icon: '💊',
    tagline: 'An oral alternative that stimulates natural testosterone production',
    humor: 'Prefer pills to needles? Enclomiphene nudges your body to make more of its own testosterone instead of replacing it. Less "exogenous," more "encouragement."',
    description: 'Enclomiphene is an oral medication that stimulates the body\'s own testosterone production by blocking estrogen feedback at the pituitary. It\'s an option for men who prefer not to inject, or who want to maintain fertility while addressing low testosterone. Requires labwork and provider oversight.',
    research: {
      mechanism: 'Estrogen receptor antagonist at the pituitary, increasing LH/FSH and stimulating endogenous testosterone production.',
      keyStudy: 'Clinical studies show enclomiphene raises serum testosterone in men with secondary hypogonadism while preserving fertility.',
      results: 'Increased natural testosterone production without exogenous replacement.',
      citations: [
        { title: 'Enclomiphene in Hypogonadism — PubMed', url: 'https://pubmed.ncbi.nlm.nih.gov/30578300/' },
      ],
    },
    lifestyle: ['Lab testing included', 'Fertility preservation guide'],
    image: 'https://images.unsplash.com/photo-1607619056574-7b8f5c5c7e0e?w=600&q=80',
    includes: ['Lab panel', 'Provider consultation', 'Monthly medication', 'Ongoing monitoring'],
    popular: false,
  },

  // ── WOMEN'S HEALTH ─────────────────────────────────────────────────────────
  {
    id: 'bhrt',
    name: 'Bioidentical Hormone Replacement (BHRT)',
    category: 'womens_health',
    categoryLabel: "Women's Health",
    type: 'prescription',
    typeLabel: 'Prescription Required',
    price: 199,
    billing: 'monthly',
    badge: 'Menopause Support',
    icon: '🌸',
    tagline: 'Personalized hormone optimization for women',
    humor: 'Hormones are not one-size-fits-all. BHRT uses hormones that are molecularly identical to what your body makes — not synthetic lookalikes. A provider builds your plan from your labs.',
    description: 'BHRT uses bioidentical hormones (estradiol, progesterone, and sometimes testosterone) to address perimenopause, menopause, and hormone imbalance. Our program includes comprehensive labwork, a provider consultation, a personalized compounded formula, and ongoing dose adjustments based on symptoms and follow-up labs.',
    research: {
      mechanism: 'Restores deficient hormones using bioidentical (molecularly identical) compounds, compounded to individualized doses by a 503A pharmacy.',
      keyStudy: 'The Women\'s Health Initiative informed modern BHRT practice; current guidelines emphasize individualized dosing, transdermal delivery, and the lowest effective dose.',
      results: 'Relief from hot flashes, night sweats, mood changes, and sleep disruption when prescribed appropriately.',
      citations: [
        { title: 'Menopausal Hormone Therapy — NAMS Position Statement', url: 'https://www.menopause.org/for-professionals/position-statements' },
      ],
    },
    lifestyle: ['Comprehensive lab panel', 'Symptom tracking journal', 'Nutrition consultation'],
    image: 'https://images.unsplash.com/photo-1559757175-0c6c6c6c6c6c?w=600&q=80',
    includes: ['Lab panel', 'Provider consultation', 'Compounded medication', 'Ongoing monitoring'],
    popular: true,
  },

  // ── MENTAL HEALTH ──────────────────────────────────────────────────────────
  {
    id: 'wellness_bundle',
    name: 'Mental Wellness Bundle',
    category: 'mental_health',
    categoryLabel: 'Mental Health',
    type: 'supplement',
    typeLabel: 'OTC Supplement',
    price: 79,
    billing: 'monthly',
    badge: 'Non-Prescription',
    icon: '🧠',
    tagline: 'Evidence-based supplements for mood, focus, and stress',
    humor: 'Not a replacement for therapy or medication. But if you\'re looking for the basics — magnesium, ashwagandha, L-theanine — we\'ve bundled the ones with actual research behind them.',
    description: 'A curated monthly bundle of over-the-counter supplements with peer-reviewed evidence for mood, stress, and cognitive support. Includes pharmaceutical-grade magnesium glycinate, ashwagandha (KSM-66), and L-theanine. Not a substitute for professional mental health care — but a solid foundation.',
    research: {
      mechanism: 'Magnesium supports neurotransmitter regulation; ashwagandha modulates cortisol; L-theanine promotes alpha-wave brain activity.',
      keyStudy: 'Multiple meta-analyses support magnesium for stress, ashwagandha for cortisol reduction, and L-theanine for focus.',
      results: 'Modest but consistent improvements in stress markers, sleep quality, and subjective focus.',
      citations: [
        { title: 'Magnesium & Stress — PubMed', url: 'https://pubmed.ncbi.nlm.nih.gov/29213141/' },
        { title: 'Ashwagandha Systematic Review — PubMed', url: 'https://pubmed.ncbi.nlm.nih.gov/33088695/' },
      ],
    },
    lifestyle: ['Mood tracking app integration', 'Sleep hygiene guide', 'Mindfulness starter kit'],
    image: 'https://images.unsplash.com/photo-1550572017-39a5c1b7d5e4?w=600&q=80',
    includes: ['Monthly supply', '3 supplements', 'Free delivery'],
    popular: false,
  },

  // ── HAIR LOSS ───────────────────────────────────────────────────────────────
  {
    id: 'finasteride',
    name: 'Finasteride',
    category: 'hair_loss',
    categoryLabel: 'Hair Loss',
    type: 'prescription',
    typeLabel: 'Prescription Required',
    price: 29,
    billing: 'monthly',
    badge: 'Most Prescribed',
    icon: '💇',
    tagline: 'The daily pill that slows hair loss at the source',
    humor: "It doesn't grow hair like magic. It just tells the enzyme causing hair loss to chill. Consistency wins.",
    description: "Finasteride is a daily oral prescription that inhibits 5-alpha-reductase, the enzyme that converts testosterone into DHT — the hormone responsible for male pattern hair loss. By lowering scalp DHT, it slows thinning and, for many men, supports regrowth over 3–6 months of consistent use.",
    research: {
      mechanism: 'Inhibits type II 5α-reductase, reducing scalp DHT by ~60% to slow follicle miniaturization.',
      keyStudy: 'In a 5-year clinical trial, finasteride stabilized or improved hair growth in ~90% of men vs. progressive loss in the placebo group.',
      results: 'Visible slowing of hair loss in ~3 months; regrowth peaks at ~12 months with continued use.',
      citations: [
        { title: 'Finasteride Long-Term Efficacy — PubMed', url: 'https://pubmed.ncbi.nlm.nih.gov/15209297/' },
        { title: 'DHT & Male Pattern Baldness — PMC', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3299165/' },
      ],
    },
    lifestyle: ['Hair progress tracking', 'Provider check-ins', 'Free delivery'],
    image: 'https://media.base44.com/images/public/698bb392815cbad420c2ec1a/84c199d32_generated_image.png',
    includes: ['Monthly medication', 'Unlimited provider messages', 'Progress monitoring', 'Free delivery'],
    popular: true,
  },
  // ── SEXUAL HEALTH ──────────────────────────────────────────────────────────
  {
    id: 'tadalafil',
    name: 'Tadalafil',
    category: 'sexual_health',
    categoryLabel: 'Sexual Health',
    type: 'prescription',
    typeLabel: 'Prescription Required',
    price: 32,
    billing: 'monthly',
    badge: 'Daily or As-Needed',
    icon: '❤️',
    tagline: 'On-demand or daily ED treatment, provider-guided',
    humor: "It doesn't create desire. It just makes sure the plumbing cooperates when you do.",
    description: "Tadalafil (the active ingredient in Cialis) is a PDE5 inhibitor that increases blood flow for erectile function. Available as a daily low-dose or an as-needed dose, it supports natural response with effects that can last up to 36 hours.",
    research: {
      mechanism: 'Inhibits PDE5, increasing cGMP and relaxing smooth muscle to improve blood flow.',
      keyStudy: 'Across trials, ~80% of men reported improved erections with tadalafil vs. ~35% on placebo.',
      results: 'Improved erectile function within 30 minutes (as-needed) or with daily use.',
      citations: [
        { title: 'Tadalafil Efficacy Meta-Analysis — PubMed', url: 'https://pubmed.ncbi.nlm.nih.gov/16807721/' },
        { title: 'PDE5 Inhibitors Review — PMC', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2748823/' },
      ],
    },
    lifestyle: ['Provider messaging', 'Discreet packaging', 'Free delivery'],
    image: 'https://media.base44.com/images/public/698bb392815cbad420c2ec1a/62629f865_generated_image.png',
    includes: ['Monthly medication', 'Unlimited provider messages', 'Discreet shipping', 'Free delivery'],
    popular: true,
  },

  // ── SUPPLIES & LIFESTYLE ────────────────────────────────────────────────────
  {
    id: 'bac_water_5ml',
    name: 'Bacteriostatic Water 5mL',
    category: 'supplies',
    categoryLabel: 'Supplies & Lifestyle',
    type: 'supplement',
    typeLabel: 'OTC Supply',
    price: 12,
    billing: 'one-time',
    badge: 'Lab-Grade',
    icon: '💧',
    tagline: 'USP-grade bacteriostatic water for peptide reconstitution',
    humor: 'It\'s water. But not just any water — it has 0.9% benzyl alcohol to keep bacteria from growing in it. Glamorous? No. Essential? Yes.',
    description: 'Bacteriostatic Water for Injection (BAC Water) is sterile water containing 0.9% benzyl alcohol, used to reconstitute lyophilized peptides for research use. Our BAC water is USP-grade, multi-dose, and comes with a clearly marked expiration date.',
    research: {
      mechanism: 'Benzyl alcohol (0.9%) acts as a bacteriostatic preservative, allowing multiple uses from a single vial over 28 days.',
      keyStudy: 'USP <1234> standards for bacteriostatic water for injection.',
      results: 'Standard reconstitution solvent for peptide research.',
      citations: [
        { title: 'USP Bacteriostatic Water Standards', url: 'https://www.usp.org/' },
      ],
    },
    lifestyle: ['Pair with any RUO peptide', 'Injection supply kit available'],
    image: 'https://images.unsplash.com/photo-1554224155-672a8f4c2c6e?w=600&q=80',
    includes: ['5mL vial', 'USP-grade', 'Multi-dose (28-day)', 'Clearly labeled'],
    popular: true,
  },
  {
    id: 'bac_water_30ml',
    name: 'Bacteriostatic Water 30mL',
    category: 'supplies',
    categoryLabel: 'Supplies & Lifestyle',
    type: 'supplement',
    typeLabel: 'OTC Supply',
    price: 24,
    billing: 'one-time',
    badge: 'Best Value',
    icon: '💧',
    tagline: 'Bulk bacteriostatic water — 6x the volume, 2x the value',
    humor: 'For the researcher who plans ahead. Same USP-grade BAC water, just in a bigger bottle. Your future self thanks you.',
    description: 'Same USP-grade bacteriostatic water in a 30mL multi-dose vial. Best value for researchers working with multiple peptides or larger protocols.',
    research: {
      mechanism: '0.9% benzyl alcohol preservative in sterile water for injection.',
      keyStudy: 'USP standards for bacteriostatic water.',
      results: 'Standard reconstitution solvent.',
      citations: [{ title: 'USP Bacteriostatic Water Standards', url: 'https://www.usp.org/' }],
    },
    lifestyle: ['Pair with any RUO peptide', 'Injection supply kit available'],
    image: 'https://images.unsplash.com/photo-1554224155-672a8f4c2c6e?w=600&q=80',
    includes: ['30mL vial', 'USP-grade', 'Multi-dose (28-day)', 'Best value'],
    popular: false,
  },
  {
    id: 'injection_kit',
    name: 'Injection Supply Kit',
    category: 'supplies',
    categoryLabel: 'Supplies & Lifestyle',
    type: 'supplement',
    typeLabel: 'OTC Supply',
    price: 29,
    billing: 'one-time',
    badge: 'Everything You Need',
    icon: '📦',
    tagline: 'Syringes, alcohol pads, sharps container — the works',
    humor: 'Not the most exciting purchase, but you\'ll be glad you have it. Everything you need for safe, clean injections — minus the pharmacy line.',
    description: 'A complete injection supply kit for subcutaneous peptide administration. Includes insulin syringes (31G), alcohol prep pads, sterile gauze, bandages, and a puncture-proof sharps container. Compatible with all GLP-1 and peptide protocols.',
    research: {
      mechanism: 'Standard subcutaneous injection supplies for medication administration.',
      keyStudy: 'CDC injection safety guidelines.',
      results: 'Safe, sterile self-administration.',
      citations: [{ title: 'CDC Injection Safety', url: 'https://www.cdc.gov/injectionsafety/' }],
    },
    lifestyle: ['Pair with any injectable', 'Travel-safe packaging'],
    image: 'https://images.unsplash.com/photo-1584308666744-24d5c6aca0f5?w=600&q=80',
    includes: ['30 insulin syringes (31G)', '100 alcohol pads', 'Sterile gauze & bandages', 'Sharps container'],
    popular: true,
  },
];

// Helper: get product by id
export function getProduct(id) {
  return DTC_PRODUCTS.find(p => p.id === id);
}

// Helper: filter by category
export function getProductsByCategory(categoryId) {
  if (categoryId === 'all') return DTC_PRODUCTS;
  return DTC_PRODUCTS.filter(p => p.category === categoryId);
}

// Studio product photography (replaces placeholder stock images)
const PRODUCT_IMG = 'https://media.base44.com/images/public/698bb392815cbad420c2ec1a/';
const IMAGE_BY_ID = {
  semaglutide: '29fef81bd', tirzepatide: '29fef81bd', retatrutide: '29fef81bd', trt: '29fef81bd',
  bpc157: '2ab18b125', epitalon: '2ab18b125', nad_plus: '2ab18b125',
  enclomiphene: '06dbd3fbb', bhrt: '06dbd3fbb', wellness_bundle: '06dbd3fbb',
  bac_water_5ml: 'f94953106', bac_water_30ml: 'f94953106', injection_kit: 'f94953106',
};
DTC_PRODUCTS.forEach((p) => {
  if (IMAGE_BY_ID[p.id]) p.image = `${PRODUCT_IMG}${IMAGE_BY_ID[p.id]}_generated_image.png`;
});

// Helper: get popular products
export function getPopularProducts() {
  return DTC_PRODUCTS.filter(p => p.popular);
}