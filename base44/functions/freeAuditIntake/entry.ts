import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';
import Stripe from 'npm:stripe@17.5.0';

/**
 * freeAuditIntake - medrevolveb2b.com/free-audit
 * $999 clinic audit, $0 until Jan 1, 2027 (midnight US Eastern).
 * Card step is a $1 manual-capture authorization hold only: it is never
 * captured, and it is cancelled immediately once Stripe validates the card.
 * No service is paid for and nothing is owed without a signed contract.
 * Mode is chosen on the server from FREE_AUDIT_STRIPE_MODE ('test'|'live');
 * when unset, live keys are used only if their prefixes prove they are live.
 * EIN, license, account and card numbers are never accepted or stored:
 * entity/EIN/ownership/license fields are status or type only.
 */

const OFFER_ENDS = Date.parse('2027-01-01T05:00:00Z');
const ADMIN_ALERT_EMAIL = 'rned@medrevolve.com';
const SERVICES = {
  payments: 599, website: 1499, portal: 999, contact: 699, marketing: 799,
  compliance: 999, provider: 1299, pharmacy: 799, labs: 699, training: 499, llc: 699,
};
const SERVICE_NAMES = {
  payments: 'Payments', website: 'Website', portal: 'Portal / CRM', contact: 'Contact center',
  marketing: 'Marketing', compliance: 'Compliance', provider: 'Provider setup',
  pharmacy: 'Pharmacy', labs: 'Labs', training: 'Training', llc: 'LLC formation',
};
const CHANNELS = ['meta', 'google', 'tiktok', 'threads', 'x', 'email', 'sms', 'seo', 'creative'];
const LICENSE_TYPES = ['physician', 'nurse_practitioner', 'physician_assistant', 'pharmacy', 'lab', 'telehealth', 'business', 'other', 'none_yet', 'not_sure'];
const ALLOWED_ORIGIN_SUFFIXES = ['medrevolveb2b.com', 'base44.app', 'base44.com'];

function clean(v, max = 500) { return typeof v === 'string' ? v.trim().slice(0, max) : ''; }
function pick(v, list) { const t = clean(v, 80); return list.includes(t) ? t : ''; }
function pickList(v, list) { return Array.isArray(v) ? [...new Set(v.map((x) => clean(x, 80)).filter((x) => list.includes(x)))] : []; }
function esc(v) { return clean(v, 500).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function money(n) { return '$' + Number(n || 0).toLocaleString('en-US'); }

function stripeConfig() {
  const requested = clean(Deno.env.get('FREE_AUDIT_STRIPE_MODE') || '', 10).toLowerCase();
  const testPk = Deno.env.get('STRIPE_TEST_PUBLISHABLE_KEY') || '';
  const testSk = Deno.env.get('STRIPE_TEST_SECRET_KEY') || '';
  const livePk = Deno.env.get('STRIPE_PUBLISHABLE_KEY') || '';
  const liveSk = Deno.env.get('STRIPE_SECRET_KEY') || '';
  const testOk = testPk.startsWith('pk_test_') && testSk.startsWith('sk_test_');
  const liveOk = livePk.startsWith('pk_live_') && (liveSk.startsWith('sk_live_') || liveSk.startsWith('rk_live_'));
  let mode = requested;
  if (mode !== 'test' && mode !== 'live') mode = liveOk ? 'live' : 'test';
  if (mode === 'test' && !testOk) return { error: 'Stripe test mode is not configured for the free audit.' };
  if (mode === 'live' && !liveOk) return { error: 'Stripe live mode is not configured for the free audit.' };
  return { mode, publishableKey: mode === 'test' ? testPk : livePk, secretKey: mode === 'test' ? testSk : liveSk };
}

function containsSensitiveNumber(body) {
  return Object.values(body || {}).filter((v) => typeof v === 'string').some((text) =>
    /\b\d{2}-\d{7}\b/.test(text) || /\d{13,19}/.test(text.replace(/[ -]/g, '')));
}

function validateIntake(body) {
  if (clean(body.company_website_confirm)) return { error: 'Submission rejected.' };
  if (containsSensitiveNumber(body)) return { error: 'Do not enter an EIN, license, account or card number anywhere in this form. Status or type only.' };
  const included = pickList(body.services_included, Object.keys(SERVICES));
  const skipped = pickList(body.services_skipped, Object.keys(SERVICES));
  const decided = [...included, ...skipped];
  if (decided.length !== Object.keys(SERVICES).length || new Set(decided).size !== decided.length) {
    return { error: 'Please choose Include or Skip for every service.' };
  }
  const channels = included.includes('marketing') ? pickList(body.marketing_channels, CHANNELS) : [];
  if (included.includes('marketing') && channels.length === 0) return { error: 'Choose at least one marketing channel, or skip Marketing.' };
  const optional = pick(body.optional_package_decision, ['include', 'skip']);
  if (!optional) return { error: 'Please choose Include or Skip for the optional $4,999 whole-platform package.' };
  const lead = {
    business_name: clean(body.business_name, 200),
    contact_name: clean(body.contact_name, 200),
    email: clean(body.email, 200).toLowerCase(),
    phone: clean(body.phone, 60),
    website: clean(body.website, 300),
    business_type: clean(body.business_type, 200),
    state: clean(body.state, 80),
    entity_status: pick(body.entity_status, ['llc_formed', 'other_entity_formed', 'formation_in_progress', 'not_formed_need_llc', 'not_sure']),
    llc_formation_interest: pick(body.llc_formation_interest, ['yes', 'no', 'not_sure']) || 'not_sure',
    formation_state: clean(body.formation_state, 80),
    ein_status: pick(body.ein_status, ['have_ein', 'applied_pending', 'need_ein', 'not_sure']),
    ownership_structure: pick(body.ownership_structure, ['sole_owner', 'partners', 'physician_owned', 'mso_structure', 'investor_backed', 'other', 'not_sure']),
    license_types: pickList(body.license_types, LICENSE_TYPES),
    payment_processor: clean(body.payment_processor, 200),
    monthly_volume_range: pick(body.monthly_volume_range, ['pre_revenue', 'under_10k', '10k_50k', '50k_250k', '250k_1m', 'over_1m', 'not_sure']),
    processing_fees: clean(body.processing_fees, 300),
    customer_count_range: pick(body.customer_count_range, ['none_yet', 'under_100', '100_1000', '1000_10000', 'over_10000', 'not_sure']),
    average_ticket_range: pick(body.average_ticket_range, ['under_50', '50_150', '150_500', '500_1500', 'over_1500', 'not_sure']),
    current_tools: clean(body.current_tools, 1000),
    redacted_upload_file_uri: clean(body.redacted_upload_file_uri, 500),
    redacted_upload_file_name: clean(body.redacted_upload_file_name, 300),
    services_included: included,
    services_skipped: skipped,
    marketing_channels: channels,
    optional_package_decision: optional,
    estimated_services_total_usd: included.reduce((sum, s) => sum + SERVICES[s], 0) + channels.length * 100 + (optional === 'include' ? 4999 : 0),
    goals: clean(body.goals, 2000),
    timeline: clean(body.timeline, 300),
    consent_contact: body.consent_contact === true,
    consent_authorization_hold: body.consent_authorization_hold === true,
    offer_code: 'free-audit-new-year-2027',
    audit_list_price_usd: 999,
    audit_price_usd: 0,
    authorization_amount_usd: 1,
    source: 'medrevolveb2b.com/free-audit',
  };
  if (!lead.business_name || !lead.contact_name || !lead.phone || !lead.business_type || !lead.state ||
      !lead.entity_status || !lead.ein_status || !lead.ownership_structure || !lead.payment_processor ||
      !lead.monthly_volume_range || !lead.customer_count_range || !lead.average_ticket_range || !lead.goals) {
    return { error: 'Please complete the required business, entity, payments/customers and goals fields.' };
  }
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(lead.email)) return { error: 'Please enter a valid work email.' };
  if (!lead.consent_contact) return { error: 'Please agree to be contacted about your audit.' };
  if (!lead.consent_authorization_hold) return { error: 'Please agree to the $1 authorization hold (not a charge) so we can validate your card.' };
  return { lead };
}

async function sendEmails(base44, lead) {
  if (lead.is_test) return lead;
  const includedNames = (lead.services_included || []).map((s) => SERVICE_NAMES[s] || s).join(', ') || 'none';
  let confirmation = lead.confirmation_email_sent === true;
  let alert = lead.admin_alert_sent === true;
  if (!confirmation) {
    try {
      await base44.asServiceRole.integrations.Core.SendEmail({
        from_name: 'MedRevolve Corporation',
        to: lead.email,
        subject: 'Your free clinic audit intake is in - $0, no charge',
        body: '<p>Hi ' + esc(String(lead.contact_name || '').split(' ')[0]) + ',</p>' +
          '<p>Your free clinic audit intake is received. The audit is a $999 value, $0 until January 1, 2027.</p>' +
          '<p>The $1 card authorization was a hold only, not a charge, and it has been cancelled. No service is paid for and nothing is owed without a signed contract.</p>' +
          '<p>Next step: we review your intake and contact you about the audit report. Questions? Call 833-MED-REV5.</p>' +
          '<p>MedRevolve Corporation is a management services organization (MSO). Clinical services are delivered by independently licensed providers; pharmacy fulfillment by state-licensed partners.</p>',
      });
      confirmation = true;
    } catch (e) { console.error('freeAudit confirmation email failed', e?.message || e); }
  }
  if (!alert) {
    try {
      await base44.asServiceRole.integrations.Core.SendEmail({
        from_name: 'MedRevolve B2B',
        to: ADMIN_ALERT_EMAIL,
        subject: 'New free audit lead - ' + esc(lead.business_name),
        body: '<p>A new free clinic audit intake was validated ($1 hold authorized and cancelled, no charge).</p>' +
          '<p>Business: ' + esc(lead.business_name) + '<br>Contact: ' + esc(lead.contact_name) + '<br>Email: ' + esc(lead.email) + '<br>Phone: ' + esc(lead.phone) + '</p>' +
          '<p>Included services: ' + esc(includedNames) + '<br>Optional $4,999 package: ' + esc(lead.optional_package_decision) + '<br>Estimated included total: ' + money(lead.estimated_services_total_usd) + ' (not a charge; contract required)</p>' +
          '<p>Open the admin queue: https://medrevolveb2b.com/admin/free-audit<br>Lead ID: ' + esc(lead.id) + '</p>' +
          '<p>Entity, EIN, license, payments and upload details are in the admin queue only and are not included in this email.</p>',
      });
      alert = true;
    } catch (e) { console.error('freeAudit admin alert failed', e?.message || e); }
  }
  if (confirmation !== lead.confirmation_email_sent || alert !== lead.admin_alert_sent) {
    await base44.asServiceRole.entities.FreeAuditLead.update(lead.id, { confirmation_email_sent: confirmation, admin_alert_sent: alert });
  }
  return { ...lead, confirmation_email_sent: confirmation, admin_alert_sent: alert };
}

async function cancelAndComplete(base44, stripe, lead, intent) {
  let current = intent;
  if (current.status === 'requires_capture') {
    current = await stripe.paymentIntents.cancel(current.id, { cancellation_reason: 'requested_by_customer' });
  }
  if (current.status !== 'canceled') {
    await base44.asServiceRole.entities.FreeAuditLead.update(lead.id, { authorization_status: 'cancel_failed' });
    return { error: 'Your card was validated but the $1 hold could not be cancelled automatically. It will never be captured; call 833-MED-REV5 and we will cancel it manually.', status: 502 };
  }
  const pm = current.payment_method && typeof current.payment_method === 'object' ? current.payment_method : null;
  const updated = await base44.asServiceRole.entities.FreeAuditLead.update(lead.id, {
    status: lead.is_test ? 'closed' : 'new',
    authorization_status: 'authorized_cancelled',
    authorization_cancelled_at: new Date().toISOString(),
    card_brand: pm?.card?.brand || lead.card_brand || '',
    card_last4: pm?.card?.last4 || lead.card_last4 || '',
  });
  const withEmails = await sendEmails(base44, { ...lead, ...updated });
  return { lead: withEmails, intentStatus: current.status };
}

Deno.serve(async (req) => {
  if (req.method !== 'POST') return Response.json({ error: 'Method not allowed' }, { status: 405 });
  const origin = req.headers.get('origin') || '';
  if (origin) {
    let host = '';
    try { host = new URL(origin).hostname.toLowerCase(); } catch { host = ''; }
    if (!ALLOWED_ORIGIN_SUFFIXES.some((s) => host === s || host.endsWith('.' + s))) {
      return Response.json({ error: 'Origin not allowed.' }, { status: 403 });
    }
  }
  try {
    const body = await req.json();
    const action = clean(body.action, 40) || 'config';
    const cfg = stripeConfig();
    if (cfg.error) return Response.json({ error: cfg.error }, { status: 503 });
    const offerActive = Date.now() < OFFER_ENDS;
    if (action === 'config') {
      return Response.json({ mode: cfg.mode, publishable_key: cfg.publishableKey, offer_active: offerActive, offer_ends: '2027-01-01', audit_list_price_usd: 999, audit_price_usd: 0, authorization_amount_usd: 1 });
    }
    if (!offerActive) return Response.json({ error: 'The free audit offer ended January 1, 2027. Call 833-MED-REV5 for current audit pricing.' }, { status: 410 });
    const base44 = createClientFromRequest(req);
    const stripe = new Stripe(cfg.secretKey, { apiVersion: '2024-12-18.acacia' });

    if (action === 'self_test') {
      if (cfg.mode !== 'test') return Response.json({ error: 'Self-test is available in Stripe test mode only.' }, { status: 403 });
      const checked = validateIntake({
        business_name: 'TEST Free Audit Self-Test', contact_name: 'Test Lead', email: 'free-audit-test@example.com',
        phone: '555-0100', business_type: 'Test clinic', state: 'FL', entity_status: 'llc_formed', ein_status: 'have_ein',
        ownership_structure: 'sole_owner', license_types: ['business'], payment_processor: 'Stripe (test)',
        monthly_volume_range: 'pre_revenue', customer_count_range: 'none_yet', average_ticket_range: '50_150',
        services_included: ['payments', 'marketing'], services_skipped: ['website', 'portal', 'contact', 'compliance', 'provider', 'pharmacy', 'labs', 'training', 'llc'],
        marketing_channels: ['meta'], optional_package_decision: 'skip', goals: 'Stripe test-mode verification only.',
        consent_contact: true, consent_authorization_hold: true,
      });
      if (checked.error) return Response.json({ error: checked.error }, { status: 400 });
      const lead = await base44.asServiceRole.entities.FreeAuditLead.create({ ...checked.lead, status: 'validating', authorization_status: 'pending', stripe_mode: 'test', is_test: true });
      const customer = await stripe.customers.create({ email: lead.email, name: lead.contact_name, metadata: { free_audit_lead_id: lead.id, test: 'true' } });
      const intent = await stripe.paymentIntents.create({
        amount: 100, currency: 'usd', capture_method: 'manual', confirm: true, payment_method: 'pm_card_visa', payment_method_types: ['card'],
        customer: customer.id, description: 'MedRevolve free clinic audit - $1 authorization hold validation (test, auto-cancel, never captured)',
        metadata: { free_audit_lead_id: lead.id, offer: 'free-audit-new-year-2027', test: 'true' },
      });
      await base44.asServiceRole.entities.FreeAuditLead.update(lead.id, { stripe_customer_id: customer.id, stripe_payment_intent_id: intent.id });
      const done = await cancelAndComplete(base44, stripe, { ...lead, stripe_customer_id: customer.id, stripe_payment_intent_id: intent.id }, intent);
      if (done.error) return Response.json({ error: done.error }, { status: done.status || 502 });
      return Response.json({ ok: true, mode: 'test', lead_id: lead.id, payment_intent_id: intent.id, amount_cents: intent.amount, capture_method: intent.capture_method, intent_status_before_cancel: intent.status, intent_status_after_cancel: done.intentStatus, authorization_status: done.lead.authorization_status, lead_status: done.lead.status });
    }

    if (action === 'start') {
      const checked = validateIntake(body.intake || {});
      if (checked.error) return Response.json({ error: checked.error }, { status: 400 });
      let lead = null;
      const existingId = clean(body.lead_id, 100);
      if (existingId) {
        try { lead = await base44.asServiceRole.entities.FreeAuditLead.get(existingId); } catch { lead = null; }
        if (!lead || lead.email !== checked.lead.email || lead.authorization_status !== 'pending') lead = null;
      }
      if (lead) {
        if (lead.stripe_payment_intent_id) { try { await stripe.paymentIntents.cancel(lead.stripe_payment_intent_id); } catch { /* already terminal */ } }
        lead = await base44.asServiceRole.entities.FreeAuditLead.update(lead.id, { ...checked.lead, status: 'validating', stripe_mode: cfg.mode, is_test: cfg.mode === 'test' });
      } else {
        lead = await base44.asServiceRole.entities.FreeAuditLead.create({ ...checked.lead, status: 'validating', authorization_status: 'pending', stripe_mode: cfg.mode, is_test: cfg.mode === 'test' });
      }
      let customerId = lead.stripe_customer_id || '';
      if (!customerId) {
        const customer = await stripe.customers.create({ email: lead.email, name: lead.contact_name, metadata: { free_audit_lead_id: lead.id, business_name: lead.business_name } });
        customerId = customer.id;
      }
      const intent = await stripe.paymentIntents.create({
        amount: 100, currency: 'usd', capture_method: 'manual', payment_method_types: ['card'], customer: customerId,
        description: 'MedRevolve free clinic audit - $1 authorization hold validation (auto-cancel, never captured)',
        metadata: { free_audit_lead_id: lead.id, offer: 'free-audit-new-year-2027', mode: cfg.mode },
      });
      await base44.asServiceRole.entities.FreeAuditLead.update(lead.id, { stripe_customer_id: customerId, stripe_payment_intent_id: intent.id });
      return Response.json({ lead_id: lead.id, client_secret: intent.client_secret, publishable_key: cfg.publishableKey, mode: cfg.mode, amount_cents: 100 });
    }

    if (action === 'complete') {
      const leadId = clean(body.lead_id, 100);
      const intentId = clean(body.payment_intent_id, 100);
      if (!leadId || !intentId) return Response.json({ error: 'Missing lead or authorization reference.' }, { status: 400 });
      const lead = await base44.asServiceRole.entities.FreeAuditLead.get(leadId);
      if (!lead || lead.stripe_payment_intent_id !== intentId) return Response.json({ error: 'Authorization reference does not match this intake.' }, { status: 400 });
      if (lead.authorization_status === 'authorized_cancelled') return Response.json({ ok: true, already_completed: true, lead_id: lead.id });
      const intent = await stripe.paymentIntents.retrieve(intentId, { expand: ['payment_method'] });
      if (intent.amount !== 100 || intent.capture_method !== 'manual') return Response.json({ error: 'Unexpected authorization terms.' }, { status: 400 });
      if (intent.status === 'canceled') {
        const done = await cancelAndComplete(base44, stripe, lead, intent);
        if (done.error) return Response.json({ error: done.error }, { status: done.status || 502 });
        return Response.json({ ok: true, lead_id: lead.id, authorization_status: 'authorized_cancelled' });
      }
      if (intent.status !== 'requires_capture') {
        await base44.asServiceRole.entities.FreeAuditLead.update(lead.id, { authorization_status: 'failed' });
        return Response.json({ error: 'The card could not be validated (' + intent.status + '). No charge was made. Please check the card and try again, or call 833-MED-REV5.' }, { status: 402 });
      }
      const done = await cancelAndComplete(base44, stripe, lead, intent);
      if (done.error) return Response.json({ error: done.error }, { status: done.status || 502 });
      return Response.json({ ok: true, lead_id: lead.id, authorization_status: 'authorized_cancelled', confirmation_email_sent: done.lead.confirmation_email_sent === true });
    }

    return Response.json({ error: 'Unknown action.' }, { status: 400 });
  } catch (error) {
    console.error('freeAuditIntake error', error?.message || error);
    return Response.json({ error: error?.message || 'Free audit intake failed. No charge was made.' }, { status: 500 });
  }
});
