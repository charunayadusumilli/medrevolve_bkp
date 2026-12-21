// Share-ready graphics (1080x1080) served from /public/social. Regenerate with scripts/social/gen.mjs.
// Each entry carries a ready caption and the page a post should link to, per the Platform Walkthrough:
// launch/offer -> demo booking, educational -> section or article, trust/proof -> providers & pharmacy,
// lead-gen -> launch checklist.
//
// No launch-timeline or provider-network claim ships in these graphics: timing depends on
// partner onboarding, credentialing, licensing, underwriting and approvals.
export const SITE = 'https://medrevolve.com';

export const SOCIAL_GRAPHICS = [
  {
    id: '03-patient-journey', type: 'Trust / proof', link: '/#care', linkLabel: 'Providers & pharmacy',
    title: 'One journey explains the whole business',
    alt: 'Flow diagram: visitor, intake, provider review, prescription only if appropriate, pharmacy, follow-up and refill.',
    caption: 'Visitor, intake, provider review, prescription only when clinically appropriate, pharmacy, follow-up and refill. You sell under your brand; we connect the regulated pieces. How it works at medrevolve.com.',
  },
  {
    id: '04-five-questions', type: 'Educational', link: '/', linkLabel: 'Get the answers',
    title: 'Five questions every owner asks',
    alt: 'Five questions owners ask before launching telehealth, each with a one-line answer.',
    caption: 'Can I launch fast? Will it look like mine? Who treats my patients? How do orders and money work? Am I compliant? Five questions, answered in one page at medrevolve.com.',
  },
  {
    id: '05-payments', type: 'Educational', link: '/#payments', linkLabel: 'How payments work',
    title: "A merchant account that won't freeze",
    alt: 'Payment flow from checkout to authorization, settlement and payout, with subscriptions, refunds and a backup processor.',
    caption: "Telehealth is high-risk to many processors, and accounts get frozen. Accounts come from vendors with a long healthcare track record, with refills, refunds, chargebacks and a backup processor planned in. Every fee is laid out before you sign. More at medrevolve.com.",
  },
  {
    id: '06-compliance-service', type: 'Educational', link: '/#compliance', linkLabel: 'Compliance details',
    title: 'Compliance is a service',
    alt: 'Five-step compliance cycle: audit runs, change monitoring, announcements, remediation and record.',
    caption: 'Rules on telehealth, pharmacy, privacy and advertising change often. We run regular audits, track the changes, tell you what to do and fix the templates. Compliance is a service, not a launch checkbox. medrevolve.com',
  },
  {
    id: '07-telehealth-plan', type: 'Launch / offer', link: '/#pricing', linkLabel: 'Get your setup quote',
    title: 'Every service, priced individually',
    alt: 'The platform services listed with their approved prices, and the optional whole-platform package.',
    caption: 'No vague promises. Thirteen platform services are priced individually from $499, or take the whole-platform package as an optional extra at $4,999 one-time. Intake first, no card required: medrevolve.com.',
  },
  {
    id: '08-launch-checklist', type: 'Lead-gen', link: '/#checklist', linkLabel: 'Get the checklist',
    title: 'Have these ready before Day 1',
    alt: 'Checklist of items to prepare before launch day, with a button to get the full checklist.',
    caption: 'Thinking about launching your own telehealth brand? Have these ready before Day 1. Get the full white-label launch checklist free at medrevolve.com.',
  },
];