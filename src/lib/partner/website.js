// Website URL capture for the RUO Safeguard Audit.
//
// Accepts a domain with or without a scheme ("example.com",
// "https://example.com", "www.example.com/path") and returns one normalized
// https URL. Rejects anything that is not a real public-looking hostname.

export const RUO_WEBSITE_PROMISE =
  'After intake and payment we will crawl and verify your website and complete your RUO Safeguard Audit quickly, delivered by email — $499 one-time.';

export const RUO_WEBSITE_ERROR = 'Enter a valid website URL, for example https://yourwebsite.com.';

export const RUO_INCOMPLETE_ERROR =
  'Complete the RUO audit intake first: website URL, marketing you use, payment processors, and a pricing list (link or file).';

export function normalizeWebsiteUrl(raw) {
  const input = String(raw || '').trim();
  if (!input) return { ok: false, value: '' };
  if (input.length > 300) return { ok: false, value: '' };
  const candidate = /^https?:\/\//i.test(input) ? input : `https://${input}`;
  try {
    const url = new URL(candidate);
    if (!/^https?:$/.test(url.protocol)) return { ok: false, value: '' };
    const host = url.hostname.toLowerCase();
    if (!/^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(host)) return { ok: false, value: '' };
    if (!/\.[a-z]{2,}$/.test(host)) return { ok: false, value: '' };
    return { ok: true, value: url.href.replace(/\/$/, '') };
  } catch {
    return { ok: false, value: '' };
  }
}