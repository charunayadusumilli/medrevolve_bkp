const STORAGE_KEY = 'medrevolve_first_touch_attribution';
const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'];

/**
 * First-touch UTM attribution that resumes across pages/visits:
 * the first campaign that brought a visitor here is kept in localStorage
 * and attached to a later subscribe, even if they sign up on another page
 * or return without the UTM parameters. A newer campaign in the URL is
 * returned as the latest touch without overwriting first-touch.
 */
export function captureAttribution() {
  if (typeof window === 'undefined') return {};
  const params = new URLSearchParams(window.location.search);
  const current = {};
  UTM_KEYS.forEach((key) => {
    const value = params.get(key);
    if (value) current[key] = value.slice(0, 100);
  });

  let stored = {};
  try {
    stored = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || '{}');
  } catch {
    stored = {};
  }

  if (!stored.utm_source && current.utm_source) {
    stored = {
      ...current,
      landing_page: window.location.pathname.slice(0, 500),
      referrer: (document.referrer || '').slice(0, 500),
    };
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(stored));
    } catch {
      // Storage unavailable (private mode): fall through with in-memory values.
    }
  }

  return {
    // First-touch UTM values are what the CRM preserves;
    // the campaign in the current URL is sent separately as latest touch.
    ...stored,
    last_utm_source: current.utm_source || stored.utm_source || '',
    last_utm_campaign: current.utm_campaign || stored.utm_campaign || '',
    landing_page: stored.landing_page || window.location.pathname.slice(0, 500),
    referrer: stored.referrer || (document.referrer || '').slice(0, 500),
  };
}
