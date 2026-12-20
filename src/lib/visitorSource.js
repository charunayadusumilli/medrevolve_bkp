/**
 * Visitor-source capture — the single source of truth for attribution.
 *
 * Privacy rules (no personal data / no PHI in analytics):
 *  - query strings are never stored; only allowlisted utm, ref, persona and segment
 *    values, sanitized, survive capture
 *  - referrers are reduced to a hostname; raw click IDs (gclid/fbclid/ttclid…)
 *    are reduced to their type and never stored
 *  - page paths are pathname-only, ID-like segments are redacted, and
 *    clinical/account routes collapse to /[private]
 *  - first touch is written once (direct/organic included) and never
 *    overwritten; last touch updates only on a new external signal, so a
 *    direct return visit does not erase the campaign that brought them back
 */

export const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'];
const CLICK_ID_TYPES = {
  gclid: 'gclid', gbraid: 'gclid', wbraid: 'gclid', dclid: 'gclid',
  fbclid: 'fbclid', ttclid: 'ttclid', twclid: 'twclid', msclkid: 'msclkid',
  li_fat_id: 'li_fat_id', epik: 'epik', sclid: 'sclid',
};
export const PERSONAS = ['patient', 'provider', 'clinic', 'vendor', 'investor', 'general'];
export const SEGMENTS = [
  'consumer_general', 'consumer_weight_loss', 'consumer_mens_health',
  'consumer_womens_health', 'consumer_longevity', 'consumer_skincare',
  'b2b_operator', 'ruo_professional',
];
const SENSITIVE_ROUTE = new RegExp('^/(assessment|questionnaire|intake|customerintake|patientonboarding|patientportal|portal|admin|checkout|cart|accountsettings|myappointments|appointments|messages|inbox|oauthconsent|providerdashboard|merchantdashboard|clinic|vendor|provider|creator)(/|$)', 'i');

/** Campaign tokens only: no emails, URLs, phone numbers or free text. */
export function sanitizeToken(value, max = 100) {
  if (typeof value !== 'string') return '';
  const v = value.trim().toLowerCase().slice(0, max);
  if (!v || v.includes('@') || v.includes('://') || /\d{7,}/.test(v.replace(/[\s-]/g, ''))) return '';
  return v.replace(/[^a-z0-9._\- ]+/g, '-').replace(/-{2,}/g, '-').replace(/^[.-]+|[.-]+$/g, '');
}

export function isSensitivePath(pathname = '') {
  return SENSITIVE_ROUTE.test(pathname || '/');
}

/** Pathname only; private routes and ID-like segments are redacted. */
export function sanitizePath(pathname = '/') {
  const path = String(pathname || '/').split(/[?#]/)[0];
  if (isSensitivePath(path)) return '/[private]';
  const clean = path.split('/').map((seg) => {
    if (!seg) return seg;
    let decoded = seg;
    try { decoded = decodeURIComponent(seg); } catch { /* keep raw */ }
    if (decoded.includes('@') || /^[0-9a-f]{8}-[0-9a-f-]{27,}$/i.test(decoded) ||
        /^[0-9a-f]{20,}$/i.test(decoded) || /^\d{6,}$/.test(decoded) || decoded.length > 80) return '[id]';
    return sanitizeToken(decoded, 80) || '[id]';
  }).join('/');
  return (clean.startsWith('/') ? clean : `/${clean}`).slice(0, 300) || '/';
}

/** Hostname only — a referrer URL can carry search terms and identifiers. */
export function referrerHost(referrer = '', ownHostname = '') {
  if (!referrer) return '';
  try {
    const host = new URL(referrer).hostname.toLowerCase().replace(/^www\./, '');
    if (!host || host === String(ownHostname).toLowerCase().replace(/^www\./, '')) return '';
    return host.slice(0, 120);
  } catch { return ''; }
}

const PLATFORM_ALIASES = {
  threads: 'threads', thread: 'threads',
  x: 'x', twitter: 'x', grok: 'grok', xai: 'grok',
  facebook: 'meta', fb: 'meta', instagram: 'meta', ig: 'meta', meta: 'meta',
  messenger: 'meta', whatsapp: 'meta',
  google: 'google', googleads: 'google', adwords: 'google', youtube: 'youtube',
  tiktok: 'tiktok', email: 'email', newsletter: 'email', klaviyo: 'email',
  mailchimp: 'email', hubspot: 'email', sms: 'sms', text: 'sms',
  bing: 'bing', duckduckgo: 'duckduckgo', yahoo: 'yahoo', brave: 'brave', ecosia: 'ecosia',
  linkedin: 'linkedin', reddit: 'reddit', pinterest: 'pinterest', snapchat: 'snapchat',
  chatgpt: 'chatgpt', openai: 'chatgpt', perplexity: 'perplexity', claude: 'claude',
  gemini: 'gemini', copilot: 'copilot',
};
const SOCIAL_PLATFORMS = ['threads', 'x', 'meta', 'tiktok', 'youtube', 'linkedin', 'reddit', 'pinterest', 'snapchat'];
const SEARCH_PLATFORMS = ['google', 'bing', 'duckduckgo', 'yahoo', 'brave', 'ecosia'];
const AI_PLATFORMS = ['grok', 'chatgpt', 'perplexity', 'claude', 'gemini', 'copilot'];

function platformFromHost(host) {
  if (!host) return '';
  if (/(^|\.)threads\.net$/.test(host)) return 'threads';
  if (/(^|\.)(x|twitter)\.com$/.test(host) || host === 't.co') return 'x';
  if (/(^|\.)(grok\.com|x\.ai)$/.test(host)) return 'grok';
  if (/(^|\.)(facebook|instagram|meta|messenger|whatsapp)\.(com|net)$/.test(host)) return 'meta';
  if (host === 'gemini.google.com') return 'gemini';
  if (host === 'mail.google.com' || /(^|\.)outlook\.(live|office)\.com$/.test(host) || host === 'mail.yahoo.com') return 'email';
  if (/(^|\.)google\.[a-z.]+$/.test(host)) return 'google';
  if (/(^|\.)(youtube\.com|youtu\.be)$/.test(host)) return 'youtube';
  if (/(^|\.)tiktok\.com$/.test(host)) return 'tiktok';
  if (/(^|\.)bing\.com$/.test(host)) return 'bing';
  if (/(^|\.)duckduckgo\.com$/.test(host)) return 'duckduckgo';
  if (/(^|\.)search\.yahoo\.com$/.test(host)) return 'yahoo';
  if (host === 'search.brave.com') return 'brave';
  if (/(^|\.)ecosia\.org$/.test(host)) return 'ecosia';
  if (/(^|\.)linkedin\.com$/.test(host)) return 'linkedin';
  if (/(^|\.)reddit\.com$/.test(host)) return 'reddit';
  if (/(^|\.)pinterest\.[a-z.]+$/.test(host)) return 'pinterest';
  if (/(^|\.)snapchat\.com$/.test(host)) return 'snapchat';
  if (/(^|\.)(chatgpt\.com|openai\.com)$/.test(host)) return 'chatgpt';
  if (/(^|\.)perplexity\.ai$/.test(host)) return 'perplexity';
  if (/(^|\.)claude\.ai$/.test(host)) return 'claude';
  if (host === 'copilot.microsoft.com') return 'copilot';
  return 'referral';
}

const CLICK_PLATFORM = { gclid: 'google', fbclid: 'meta', ttclid: 'tiktok', twclid: 'x', msclkid: 'bing', li_fat_id: 'linkedin', epik: 'pinterest', sclid: 'snapchat' };

/**
 * Classify one arrival. Priority: explicit utm_source, then click-ID type,
 * then referrer host, then utm_medium, else direct.
 */
export function classifyVisitorSource({ utm_source = '', utm_medium = '', referrer_host = '', click_id_type = '', ref_code = '' } = {}) {
  const sourceKey = sanitizeToken(utm_source).replace(/[^a-z0-9]/g, '');
  const medium = sanitizeToken(utm_medium);
  let platform = PLATFORM_ALIASES[sourceKey] || '';
  if (!platform && click_id_type) platform = CLICK_PLATFORM[click_id_type] || '';
  if (!platform && referrer_host) platform = platformFromHost(referrer_host);
  if (!platform && /email|newsletter/.test(medium)) platform = 'email';
  if (!platform && /sms|text/.test(medium)) platform = 'sms';
  if (!platform && utm_source) platform = 'other';
  if (!platform && ref_code) platform = 'referral';
  if (!platform) platform = 'direct';

  let channel;
  if (platform === 'direct') channel = 'direct';
  else if (platform === 'email' || /email|newsletter/.test(medium)) channel = 'email';
  else if (platform === 'sms' || /sms|text/.test(medium)) channel = 'sms';
  else if (AI_PLATFORMS.includes(platform)) channel = 'ai_referral';
  else if (/cpc|ppc|paid[-_ ]?search|sem/.test(medium) || click_id_type === 'gclid' || click_id_type === 'msclkid') channel = 'paid_search';
  else if (/paid[-_ ]?social|paidsocial/.test(medium) || ['fbclid', 'ttclid', 'twclid', 'li_fat_id', 'epik', 'sclid'].includes(click_id_type)) channel = 'paid_social';
  else if (SOCIAL_PLATFORMS.includes(platform) || /social/.test(medium)) channel = 'social';
  else if (SEARCH_PLATFORMS.includes(platform) || /organic|search|seo/.test(medium)) channel = 'search';
  else if (/display|banner/.test(medium)) channel = 'display';
  else if (/affiliate|partner|referral/.test(medium) || platform === 'referral' || ref_code) channel = 'referral';
  else channel = 'other';
  return { source_channel: channel, source_platform: platform };
}

/** Coarse why/segment from public page + campaign names only — never form data. */
export function inferWhy({ pathname = '', utm_campaign = '', utm_content = '', persona = '', segment = '' } = {}) {
  const hay = `${pathname} ${utm_campaign} ${utm_content}`.toLowerCase();
  const rules = [
    [/for-?business|forbusiness|b2b|clinic|med-?spa|white-?label|partners?|quote|audit/, 'clinic', 'b2b_operator', 'launch_clinic'],
    [/provider|clinician|physician/, 'provider', 'consumer_general', 'join_provider_network'],
    [/pharmacy|vendor|wholesale/, 'vendor', 'consumer_general', 'vendor_partnership'],
    [/creator|influencer/, 'general', 'consumer_general', 'creator_program'],
    [/weight|glp|semaglutide|tirzepatide/, 'patient', 'consumer_weight_loss', 'weight_care'],
    [/mens|testosterone|trt|hair/, 'patient', 'consumer_mens_health', 'mens_health'],
    [/womens|menopause|hormone/, 'patient', 'consumer_womens_health', 'womens_health'],
    [/longevity|peptide|nad/, 'patient', 'consumer_longevity', 'longevity'],
    [/skin|derm/, 'patient', 'consumer_skincare', 'skin_care'],
    [/subscribe|newsletter/, 'general', 'consumer_general', 'subscribe_updates'],
    [/care|shop|program|treatment|services/, 'patient', 'consumer_general', 'explore_care'],
    [/ask|contact|faq|question/, 'general', 'consumer_general', 'ask_question'],
    [/investor|press|media/, 'investor', 'consumer_general', 'investor_media'],
  ];
  const hit = rules.find(([re]) => re.test(hay));
  return {
    persona: PERSONAS.includes(persona) ? persona : (hit ? hit[1] : 'general'),
    segment_interest: SEGMENTS.includes(segment) ? segment : (hit ? hit[2] : 'consumer_general'),
    why: hit ? hit[3] : 'general_visit',
  };
}

/** Build one touch record from an arrival (pure; storage handled by caller). */
export function buildTouch({ search = '', referrer = '', pathname = '/', hostname = '', now = new Date().toISOString() } = {}) {
  const params = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search);
  const utm = {};
  UTM_KEYS.forEach((key) => { const v = sanitizeToken(params.get(key) || ''); if (v) utm[key] = v; });
  const clickKey = Object.keys(CLICK_ID_TYPES).find((key) => params.get(key));
  const click_id_type = clickKey ? CLICK_ID_TYPES[clickKey] : '';
  const ref_code = sanitizeToken(params.get('ref') || params.get('partner') || params.get('partner_id') || params.get('affiliate') || params.get('via') || '', 60);
  const intent_service = sanitizeToken(params.get('service') || '', 60);
  const intent_channel = sanitizeToken(params.get('channel') || '', 40);
  const referrer_host = referrerHost(referrer, hostname);
  const { source_channel, source_platform } = classifyVisitorSource({ ...utm, referrer_host, click_id_type, ref_code });
  const personaParam = sanitizeToken(params.get('persona') || '', 30);
  const segmentParam = sanitizeToken(params.get('segment') || params.get('interest') || '', 40);
  const { persona, segment_interest, why } = inferWhy({ pathname, utm_campaign: utm.utm_campaign, utm_content: utm.utm_content, persona: personaParam, segment: segmentParam });
  const external = Boolean(utm.utm_source || utm.utm_medium || utm.utm_campaign || click_id_type || ref_code || referrer_host);
  return {
    touch: {
      source_channel, source_platform, ...utm,
      ...(ref_code ? { ref_code } : {}),
      ...(intent_service ? { intent_service } : {}),
      ...(intent_channel ? { intent_channel } : {}),
      ...(click_id_type ? { click_id_type } : {}),
      landing_page: sanitizePath(pathname),
      ...(referrer_host ? { referrer_host } : {}),
      persona, segment_interest, why, captured_at: now,
    },
    external,
  };
}

/** Flatten first/last touches into entity-ready fields (first unprefixed for back-compat). */
export function attributionFields(first = {}, last = {}) {
  const out = {};
  const put = (prefix, touch) => {
    if (!touch) return;
    const map = {
      source_channel: 'source_channel', source_platform: 'source_platform',
      utm_source: 'utm_source', utm_medium: 'utm_medium', utm_campaign: 'utm_campaign',
      utm_content: 'utm_content', utm_term: 'utm_term', ref_code: 'ref_code',
      click_id_type: 'click_id_type', landing_page: 'landing_page', referrer_host: 'referrer_host',
      intent_service: 'intent_service', intent_channel: 'intent_channel', persona: 'persona', segment_interest: 'segment_interest', why: 'why', captured_at: 'captured_at',
    };
    Object.entries(map).forEach(([from, to]) => { if (touch[from]) out[`${prefix}${to}`] = touch[from]; });
  };
  put('first_', first); put('last_', last);
  // Back-compat: unprefixed utm_*/landing_page/referrer mean first touch.
  UTM_KEYS.forEach((key) => { if (first[key]) out[key] = first[key]; });
  if (first.landing_page) out.landing_page = first.landing_page;
  if (first.referrer_host) out.referrer = first.referrer_host;
  if (first.source_channel) out.source_channel = first.source_channel;
  if (first.source_platform) out.source_platform = first.source_platform;
  if (last.utm_source) out.last_utm_source = last.utm_source;
  if (last.utm_campaign) out.last_utm_campaign = last.utm_campaign;
  return out;
}
