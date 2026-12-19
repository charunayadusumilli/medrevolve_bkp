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
      utm_source: clean(attr.utm_source, 100),
      utm_medium: clean(attr.utm_medium, 100),
      utm_campaign: clean(attr.utm_campaign, 100),
      utm_content: clean(attr.utm_content, 100),
      utm_term: clean(attr.utm_term, 100),
    };
    const landingPage = clean(attr.landing_page, 500);
    const referrer = clean(attr.referrer, 500);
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
      last_utm_source: clean(attr.last_utm_source, 100) || utm.utm_source || existing?.last_utm_source || undefined,
      last_utm_campaign: clean(attr.last_utm_campaign, 100) || utm.utm_campaign || existing?.last_utm_campaign || undefined,
      landing_page: existing?.landing_page || landingPage || undefined,
      referrer: existing?.referrer || referrer || undefined,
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
