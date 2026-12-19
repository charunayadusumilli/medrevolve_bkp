import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

/**
 * audienceSubscribe — public audience capture into the MarketingContact CRM.
 *
 * One record per person: a repeat subscribe ("resume") updates the existing
 * contact instead of creating a duplicate, merges channel consent, clears a
 * previous opt-out only on fresh explicit consent, and keeps first-touch UTM
 * attribution while recording the latest source/campaign.
 *
 * Consent rules enforced here (not just in the UI):
 *  - email is stored for marketing only with email_consent === true
 *  - phone is stored only with sms_consent === true
 *  - at least one consented channel is required
 * No email or SMS is sent by this function.
 */

const SEGMENTS = [
  'consumer_general',
  'consumer_weight_loss',
  'consumer_mens_health',
  'consumer_womens_health',
  'consumer_longevity',
  'consumer_skincare',
  'b2b_operator',
  'ruo_professional',
];
const CONSENT_TEXT_VERSION = 'audience-capture-v1-2026-12-18';

function clean(value, max = 300) {
  return typeof value === 'string' ? value.trim().slice(0, max) : '';
}

// Attribution is allowlisted/sanitized server-side too: no query strings,
// referrer URLs, raw click IDs or free text are ever stored.
const CHANNELS = ['social','paid_social','search','paid_search','email','sms','direct','referral','ai_referral','display','other'];
const PLATFORMS = ['threads','x','grok','meta','google','tiktok','email','sms','direct','bing','duckduckgo','yahoo','brave','ecosia','youtube','linkedin','reddit','pinterest','snapchat','chatgpt','perplexity','claude','gemini','copilot','referral','other'];
function token(v, max = 100) { const t = clean(v, max).toLowerCase(); return (!t || t.includes('@') || t.includes('://')) ? '' : t.replace(/[^a-z0-9._\- ]+/g, '-'); }
function hostOnly(v) { const t = clean(v, 300); try { return new URL(t).hostname.toLowerCase().replace(/^www\./, ''); } catch { return /^[a-z0-9.-]+\.[a-z]{2,}$/i.test(t) ? t.toLowerCase().replace(/^www\./, '') : ''; } }
function pathOnly(v) { const t = clean(v, 300).split(/[?#]/)[0]; return t.startsWith('/') ? t.replace(/[^a-zA-Z0-9/_\-\[\]]+/g, '-') : ''; }
function pick(v, list) { const t = token(v, 40); return list.includes(t) ? t : ''; }
function sourceFields(attr) {
  const out = {};
  for (const pre of ['first_', 'last_']) {
    out[pre + 'source_channel'] = pick(attr[pre + 'source_channel'], CHANNELS);
    out[pre + 'source_platform'] = pick(attr[pre + 'source_platform'], PLATFORMS);
    for (const k of ['utm_source','utm_medium','utm_campaign','utm_content','utm_term']) out[pre + k] = token(attr[pre + k] || (pre === 'first_' ? attr[k] : ''));
    out[pre + 'landing_page'] = pathOnly(attr[pre + 'landing_page'] || (pre === 'first_' ? attr.landing_page : ''));
    out[pre + 'referrer_host'] = hostOnly(attr[pre + 'referrer_host'] || (pre === 'first_' ? attr.referrer : ''));
  }
  out.source_channel = out.first_source_channel; out.source_platform = out.first_source_platform;
  out.click_id_type = pick(attr.last_click_id_type || attr.click_id_type, ['gclid','fbclid','ttclid','twclid','msclkid','li_fat_id','epik','sclid']);
  out.persona = pick(attr.last_persona || attr.persona, ['patient','provider','clinic','vendor','investor','general']);
  out.segment_interest = token(attr.last_segment_interest || attr.segment_interest, 40);
  out.why = token(attr.last_why || attr.why, 60);
  out.ref_code = token(attr.last_ref_code || attr.first_ref_code || attr.ref, 60);
  out.journey = String(attr.journey || '').split('>').map((s) => pathOnly(s.trim())).filter(Boolean).join(' > ').slice(0, 1000);
  out.session_id = token(attr.session_id, 80);
  for (const k of ['utm_source','utm_medium','utm_campaign','utm_content','utm_term']) out[k] = out['first_' + k];
  out.landing_page = out.first_landing_page; out.referrer = out.first_referrer_host;
  return out;
}

function normalizePhone(raw) {
  const digits = String(raw || '').replace(/[^0-9]/g, '');
  if (digits.length === 10) return `+1${digits}`;
  if (digits.length === 11 && digits.startsWith('1')) return `+${digits}`;
  if (String(raw || '').trim().startsWith('+') && digits.length >= 11 && digits.length <= 15) return `+${digits}`;
  return '';
}

Deno.serve(async (req) => {
  if (req.method !== 'POST') return Response.json({ error: 'Method not allowed' }, { status: 405 });

  try {
    const body = await req.json().catch(() => ({}));

    // Honeypot: real visitors never fill this hidden field.
    if (clean(body.website, 200)) return Response.json({ ok: true, status: 'subscribed' });

    const email = clean(body.email, 200).toLowerCase();
    const emailConsent = body.email_consent === true;
    const smsConsent = body.sms_consent === true;
    const rawPhone = clean(body.phone, 40);
    const phone = rawPhone ? normalizePhone(rawPhone) : '';
    const segment = SEGMENTS.includes(body.segment) ? body.segment : 'consumer_general';
    const captureForm = clean(body.capture_form, 80) || 'website_form';

    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return Response.json({ error: 'Enter a valid email address.' }, { status: 400 });
    }
    if (rawPhone && !phone) {
      return Response.json({ error: 'Enter a valid mobile number, or leave it blank.' }, { status: 400 });
    }
    if (email && !emailConsent) {
      return Response.json({ error: 'Please check the email consent box, or remove your email address.' }, { status: 400 });
    }
    if (phone && !smsConsent) {
      return Response.json({ error: 'Please check the text-message consent box, or remove your phone number.' }, { status: 400 });
    }
    if (!((email && emailConsent) || (phone && smsConsent))) {
      return Response.json({ error: 'Add an email or mobile number and check its consent box to subscribe.' }, { status: 400 });
    }

    const attr = body.attribution && typeof body.attribution === 'object' ? body.attribution : {};
    const utm = {
      utm_source: token(attr.utm_source, 100),
      utm_medium: token(attr.utm_medium, 100),
      utm_campaign: token(attr.utm_campaign, 100),
      utm_content: token(attr.utm_content, 100),
      utm_term: token(attr.utm_term, 100),
    };
    const src = sourceFields(attr);
    const landingPage = src.first_landing_page;
    const referrer = src.first_referrer_host;
    const now = new Date().toISOString();

    const base44 = createClientFromRequest(req);
    const contacts = base44.asServiceRole.entities.MarketingContact;

    // Resume: find the existing CRM record by email first, then phone.
    let existing = null;
    if (email) {
      const page = await contacts.filter({ email }, { limit: 1 });
      existing = (page.items || [])[0] || null;
    }
    if (!existing && phone) {
      const page = await contacts.filter({ phone }, { limit: 1 });
      existing = (page.items || [])[0] || null;
    }

    const record = {
      full_name: clean(body.full_name, 120) || existing?.full_name || undefined,
      email: email || existing?.email || undefined,
      phone: phone || existing?.phone || undefined,
      segment,
      subscription_status: 'subscribed',
      email_consent: emailConsent || existing?.email_consent === true,
      email_consent_at: emailConsent ? now : existing?.email_consent_at || undefined,
      sms_consent: smsConsent || existing?.sms_consent === true,
      sms_consent_at: smsConsent ? now : existing?.sms_consent_at || undefined,
      consent_source: captureForm,
      consent_at: now,
      consent_text_version: CONSENT_TEXT_VERSION,
      capture_form: captureForm,
      // First-touch attribution is preserved on resume; latest touch is kept separately.
      utm_source: existing?.utm_source || utm.utm_source || undefined,
      utm_medium: existing?.utm_medium || utm.utm_medium || undefined,
      utm_campaign: existing?.utm_campaign || utm.utm_campaign || undefined,
      utm_content: existing?.utm_content || utm.utm_content || undefined,
      utm_term: existing?.utm_term || utm.utm_term || undefined,
      last_utm_source: token(attr.last_utm_source, 100) || utm.utm_source || existing?.last_utm_source || undefined,
      last_utm_campaign: token(attr.last_utm_campaign, 100) || utm.utm_campaign || existing?.last_utm_campaign || undefined,
      landing_page: existing?.landing_page || landingPage || undefined,
      referrer: existing?.referrer || referrer || undefined,
      // Full first/last source: first touch preserved, last touch refreshed.
      ...Object.fromEntries(Object.entries(src).map(([k, v]) => [k, (k.startsWith('first_') || k === 'source_channel' || k === 'source_platform' ? (existing?.[k] || v) : (v || existing?.[k])) || undefined])),
      last_subscribed_at: now,
      // Fresh explicit consent resumes a previously opted-out contact.
      opt_out: false,
      opt_out_at: undefined,
    };

    if (existing) {
      await contacts.update(existing.id, record);
      return Response.json({ ok: true, status: 'updated', email_consent: record.email_consent, sms_consent: record.sms_consent });
    }

    await contacts.create(record);
    return Response.json({ ok: true, status: 'created', email_consent: record.email_consent, sms_consent: record.sms_consent });
  } catch (error) {
    console.error('audienceSubscribe error:', error?.message || error);
    return Response.json({ error: 'That did not save. Please try again.' }, { status: 500 });
  }
});
