import { base44 } from '@/api/base44Client';
import { buildTouch, attributionFields, sanitizePath, sanitizeToken, UTM_KEYS } from '@/lib/visitorSource';

const FIRST_KEY = 'mr_visitor_first_touch_v2';
const LAST_KEY = 'mr_visitor_last_touch_v2';
const SESSION_KEY = 'mr_session_id_v2';
const JOURNEY_KEY = 'mr_session_journey_v2';
const LEGACY_KEYS = ['mr_attribution', 'medrevolve_first_touch_attribution'];

function read(store, key) {
  try { return JSON.parse(store.getItem(key) || 'null'); } catch { return null; }
}
function write(store, key, value) {
  try { store.setItem(key, JSON.stringify(value)); } catch { /* private mode */ }
}

/** Migrate the two legacy attribution stores into a first touch, once. */
function legacyFirstTouch() {
  for (const key of LEGACY_KEYS) {
    const old = read(window.localStorage, key);
    if (old && (old.utm_source || old.utm_campaign)) {
      const { touch } = buildTouch({
        search: new URLSearchParams(Object.fromEntries(UTM_KEYS.filter((k) => old[k]).map((k) => [k, old[k]]))).toString(),
        referrer: old.referrer || '',
        pathname: old.landing_page || '/',
        hostname: window.location.hostname,
        now: old.captured_at || new Date().toISOString(),
      });
      return touch;
    }
  }
  return null;
}

/**
 * Capture this arrival: first touch is set once (direct/organic included),
 * last touch moves only on a new external signal. Returns flat
 * first and last fields plus back-compat unprefixed first-touch UTMs.
 */
export function captureAttribution() {
  if (typeof window === 'undefined') return {};
  const { touch, external } = buildTouch({
    search: window.location.search,
    referrer: document.referrer || '',
    pathname: window.location.pathname,
    hostname: window.location.hostname,
  });
  let first = read(window.localStorage, FIRST_KEY) || legacyFirstTouch();
  if (!first) first = touch;
  write(window.localStorage, FIRST_KEY, first);
  let last = read(window.localStorage, LAST_KEY);
  if (external || !last) last = touch;
  write(window.localStorage, LAST_KEY, last);
  return { ...attributionFields(first, last), session_id: getSessionId(), journey: getJourneySummary() };
}

export function getAttribution() {
  if (typeof window === 'undefined') return {};
  const first = read(window.localStorage, FIRST_KEY);
  const last = read(window.localStorage, LAST_KEY);
  if (!first && !last) return captureAttribution();
  return { ...attributionFields(first || last, last || first), session_id: getSessionId(), journey: getJourneySummary() };
}

export function getRefCode() {
  return getAttribution().last_ref_code || getAttribution().first_ref_code || '';
}

/** Append last-touch UTMs to an internal/Stripe URL (campaign tokens only). */
export function withTracking(url, extra = {}) {
  if (!url) return url;
  const attribution = getAttribution();
  const params = new URLSearchParams();
  UTM_KEYS.forEach((key) => {
    const value = attribution[`last_${key}`] || attribution[key];
    if (value) params.set(key, value);
  });
  if (attribution.last_ref_code || attribution.first_ref_code) params.set('ref', attribution.last_ref_code || attribution.first_ref_code);
  if (extra.leadId) params.set('client_reference_id', extra.leadId);
  if (extra.email) params.set('prefilled_email', extra.email);
  if (extra.service) params.set('service', extra.service);
  if (![...params].length) return url;
  return `${url}${url.includes('?') ? '&' : '?'}${params.toString()}`;
}

/** Session-scoped ID: rotates with the browser session, never a visitor ID. */
export function getSessionId() {
  try {
    let id = window.sessionStorage.getItem(SESSION_KEY);
    if (!id) {
      id = window.crypto?.randomUUID?.() || `s_${Date.now()}_${Math.random().toString(36).slice(2)}`;
      window.sessionStorage.setItem(SESSION_KEY, id);
    }
    return id;
  } catch { return 'session-unavailable'; }
}

export function getDevice() {
  return window.innerWidth < 768 ? 'mobile' : 'desktop';
}

/** Record one sanitized step in this session's journey (max 50, deduped). */
export function recordJourneyStep(pathname) {
  const step = sanitizePath(pathname || window.location.pathname);
  let journey = [];
  try { journey = read(window.sessionStorage, JOURNEY_KEY) || []; } catch { journey = []; }
  if (journey[journey.length - 1] !== step) journey = [...journey, step].slice(-50);
  try { write(window.sessionStorage, JOURNEY_KEY, journey); } catch { /* ignore */ }
  return journey;
}

export function getJourneySummary() {
  try { return (read(window.sessionStorage, JOURNEY_KEY) || []).join(' > ').slice(0, 1000); } catch { return ''; }
}

const EVENT_TYPES = ['page_view', 'session_start', 'cta_click', 'checkout_start', 'form_submit', 'referral', 'subscribe', 'signup', 'lead', 'conversion'];

/**
 * Fire-and-forget traffic record. Payload is allowlisted: no query strings,
 * no referrer URLs, no click IDs, no email/phone/free text — ever.
 */
export function trackEvent(eventType, extra = {}) {
  if (typeof window === 'undefined' || !EVENT_TYPES.includes(eventType)) return;
  const attribution = captureAttribution();
  const journey = recordJourneyStep(window.location.pathname);
  const payload = {
    session_id: getSessionId(),
    event_type: eventType,
    conversion_type: ['subscribe', 'signup', 'lead'].includes(eventType) ? eventType : (sanitizeToken(extra.conversion_type || '', 40) || undefined),
    page_path: sanitizePath(extra.page_path || window.location.pathname),
    service_interest: sanitizeToken(extra.service_interest || '', 80) || undefined,
    source_channel: attribution.last_source_channel || attribution.source_channel,
    source_platform: attribution.last_source_platform || attribution.source_platform,
    first_source_channel: attribution.first_source_channel,
    first_source_platform: attribution.first_source_platform,
    last_source_channel: attribution.last_source_channel,
    last_source_platform: attribution.last_source_platform,
    utm_source: attribution.last_utm_source || attribution.utm_source,
    utm_medium: attribution.last_utm_medium || attribution.utm_medium,
    utm_campaign: attribution.last_utm_campaign || attribution.utm_campaign,
    utm_content: attribution.last_utm_content || attribution.utm_content,
    utm_term: attribution.last_utm_term || attribution.utm_term,
    first_utm_source: attribution.first_utm_source,
    first_utm_medium: attribution.first_utm_medium,
    first_utm_campaign: attribution.first_utm_campaign,
    first_utm_content: attribution.first_utm_content,
    first_utm_term: attribution.first_utm_term,
    last_utm_source: attribution.last_utm_source,
    last_utm_medium: attribution.last_utm_medium,
    last_utm_campaign: attribution.last_utm_campaign,
    last_utm_content: attribution.last_utm_content,
    last_utm_term: attribution.last_utm_term,
    ref_code: attribution.last_ref_code || attribution.first_ref_code,
    click_id_type: attribution.last_click_id_type,
    landing_page: attribution.first_landing_page,
    last_landing_page: attribution.last_landing_page,
    referrer: attribution.last_referrer_host || attribution.referrer,
    referrer_host: attribution.last_referrer_host,
    first_referrer_host: attribution.first_referrer_host,
    persona: sanitizeToken(extra.persona || '', 30) || attribution.last_persona,
    segment_interest: sanitizeToken(extra.segment_interest || extra.segment || '', 40) || attribution.last_segment_interest,
    why: sanitizeToken(extra.why || '', 60) || attribution.last_why,
    journey: journey.join(' > ').slice(0, 1000),
    journey_step: journey.length,
    device: getDevice(),
    created_at: new Date().toISOString(),
  };
  Object.keys(payload).forEach((key) => { if (payload[key] === undefined || payload[key] === '') delete payload[key]; });
  base44.entities.TrafficEvent.create(payload).catch(() => {});
}

export function trackConversion(type, extra = {}) {
  if (['subscribe', 'signup', 'lead'].includes(type)) trackEvent(type, extra);
}

const CONVERSION_TARGETS = ['/services', '/audit', '/partners', 'buy.stripe.com'];

export function isConversionLink(href = '') {
  return CONVERSION_TARGETS.some((target) => href.includes(target));
}

export function serviceFromHref(href = '') {
  const match = href.match(/\/services\/([a-z0-9-]+)/i);
  if (match) return match[1];
  const campaign = href.match(/[?&]utm_campaign=([a-z0-9-]+)/i);
  return campaign ? campaign[1] : undefined;
}
