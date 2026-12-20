import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

/**
 * Payment processing and banking intake from medrevolveb2b.com.
 * Stores business facts only. Never accept SSN, EIN, bank or card numbers here:
 * those go straight to the processor or bank through their own secure application.
 */
const FIELDS = [
  'legal_name', 'dba', 'entity_type', 'formation_state', 'in_business_since', 'website', 'business_model',
  'what_you_sell', 'billing_model', 'monthly_volume', 'average_ticket', 'highest_ticket', 'processing_history',
  'current_processor', 'chargeback_rate', 'ever_terminated', 'licenses', 'provider_partner', 'pharmacy_partner',
  'contact_name', 'email', 'phone', 'heard_from', 'why_now', 'preferred_channel', 'payer_model',
];

// Blocks SSN-shaped values and long digit runs (bank or card numbers) in free text.
const SENSITIVE = /\b\d{3}-\d{2}-\d{4}\b|\b\d{2}-\d{7}\b|\b(?:\d[ -]?){9,19}\b/;

Deno.serve(async (req) => {
  if (req.method !== 'POST') return Response.json({ error: 'Method not allowed' }, { status: 405 });
  try {
    const body = await req.json();
    const record: Record<string, unknown> = {};
    for (const key of FIELDS) {
      const value = typeof body[key] === 'string' ? body[key].trim().slice(0, 1000) : '';
      if (!value) continue;
      if (!['phone', 'email', 'website'].includes(key) && SENSITIVE.test(value)) {
        return Response.json({ error: 'Please remove ID, bank or card numbers. We never collect them on this form.' }, { status: 400 });
      }
      record[key] = value;
    }
    if (!record.legal_name || !record.contact_name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(record.email || ''))) {
      return Response.json({ error: 'Legal business name, your name and a valid email are required.' }, { status: 400 });
    }
    if (body.consent_contact !== true || body.consent_share !== true) {
      return Response.json({ error: 'Please accept both consent boxes so we can review your options.' }, { status: 400 });
    }
    record.services_needed = Array.isArray(body.services_needed)
      ? body.services_needed.filter((s: unknown) => typeof s === 'string').slice(0, 10)
      : [];
    record.consent_contact = true;
    record.consent_share = true;
    record.utm_source = typeof body.attribution?.utm_source === 'string' ? body.attribution.utm_source.slice(0, 100) : undefined;
    record.utm_campaign = typeof body.attribution?.utm_campaign === 'string' ? body.attribution.utm_campaign.slice(0, 100) : undefined;
    record.services_skipped = Array.isArray(body.services_skipped) ? body.services_skipped.filter((s) => typeof s === 'string').slice(0, 10) : [];
    record.ref_code = typeof body.attribution?.last_ref_code === 'string' ? body.attribution.last_ref_code.slice(0,60) : (typeof body.attribution?.first_ref_code === 'string' ? body.attribution.first_ref_code.slice(0,60) : undefined);
    record.source_channel = typeof body.attribution?.last_source_channel === 'string' ? body.attribution.last_source_channel.slice(0,40) : undefined;
    record.source_platform = typeof body.attribution?.last_source_platform === 'string' ? body.attribution.last_source_platform.slice(0,40) : undefined;
    record.referrer_host = typeof body.attribution?.last_referrer_host === 'string' ? body.attribution.last_referrer_host.slice(0,120) : undefined;
    record.landing_page = typeof body.attribution?.first_landing_page === 'string' ? body.attribution.first_landing_page.slice(0,200) : undefined;
    record.status = 'new';

    const base44 = createClientFromRequest(req);
    const created = await base44.asServiceRole.entities.PaymentIntake.create(record);
    try {
      await base44.asServiceRole.integrations.Core.SendEmail({
        to: 'rned@medrevolve.com',
        subject: 'New payment processing intake',
        body: `<p>A new payment intake arrived. Record id: ${created.id}. Open the app to review it.</p>`,
      });
    } catch (mailError) {
      console.error('Intake alert email failed:', mailError?.message || mailError);
    }
    return Response.json({ ok: true });
  } catch (error) {
    console.error('b2bPaymentIntake error:', error?.message || error);
    return Response.json({ error: 'We could not send the form. Please call or email us.' }, { status: 500 });
  }
});
