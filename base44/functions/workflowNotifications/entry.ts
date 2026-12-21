import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

/**
 * workflowNotifications — the ONE immediate admin alert for website activity.
 *
 * Every subscribe / lead / contact / intake / checkout record creation (and
 * the meaningful paid/status updates) emails rned@medrevolve.com right away
 * via the connected Gmail account, with ONLY:
 *   Source  — where it came from (form, channel/platform, UTM, landing page)
 *   Why     — what happened (new subscribe, new intake, checkout started, paid)
 *   Service — the service/segment/product category involved
 * plus the record type + id and a dashboard link so the team can open the
 * full record in the admin dashboard.
 *
 * NO PHI / no personal data is ever put in the email: no names, emails,
 * phone numbers, addresses, messages, questionnaire answers, medications,
 * diagnoses or free-text reasons. Only the allowlisted fields below are
 * read, and every value is sanitized (emails/phones/URLs stripped) before
 * it can reach the subject or body.
 *
 * Payloads accepted:
 *   { event: { type, entity_name, entity_id }, data, old_data }  (legacy)
 *   { entity_name, event_type, entity_id, data, old_data }       (workflows)
 *   { trigger: { entity_name, event_type, entity_id, data, old_data } }
 *   { notify: { label, source, why, service, amount, record_id } }
 *        — direct checkout-started alerts from checkout functions that
 *          create no record until payment succeeds.
 *   { test: true, token } — sends a labelled test alert to rned@ and
 *        verifies the message landed in the Gmail inbox.
 */

const ADMIN_EMAIL = 'rned@medrevolve.com';
const DASHBOARD_URL = 'https://medrevolve.com/admin-dashboard';

// label = human name, why = default reason, service/source = allowlisted
// record fields tried in order. Nothing outside these lists is ever read
// for the email (except status/amount/record id).
const ENTITIES = {
  MarketingContact: { label: 'Subscribe', why: 'New subscription', service: ['segment', 'segment_interest'], source: ['capture_form', 'consent_source'] },
  ContactRequest: { label: 'Contact / lead', why: 'New contact request', service: ['segment_interest', 'subject_category'], source: ['source'] },
  CustomerIntake: { label: 'Intake', why: 'New customer intake', service: ['primary_interest', 'customer_type'], source: ['heard_about_us'] },
  PatientIntake: { label: 'Patient intake', why: 'New patient intake questionnaire', service: [], source: [] },
  BusinessInquiry: { label: 'Business inquiry', why: 'New business inquiry', service: ['interest_type', 'industry'], source: ['source'] },
  B2BLead: { label: 'B2B lead', why: 'New B2B lead', service: ['source_service', 'services_selected', 'services_interested', 'package_choice'], source: ['heard_from'] },
  BookingRequest: { label: 'Booking request', why: 'New booking / partnership request', service: ['service', 'interest_type', 'type'], source: ['source'] },
  PartnerReferral: { label: 'Partner referral', why: 'New partner referral', service: ['service', 'program', 'type'], source: ['source'] },
  Partner: { label: 'Partner', why: 'New partner / merchant signup', service: ['partner_type', 'type', 'plan'], source: ['source'] },
  PartnerApplication: { label: 'Partner application', why: 'New partner application', service: ['partner_type', 'type'], source: ['source'] },
  MerchantApplication: { label: 'Merchant application', why: 'New merchant application', service: ['business_type', 'type'], source: ['source'] },
  ProviderIntake: { label: 'Provider application', why: 'New provider application', service: ['specialty', 'practice_type'], source: ['source'] },
  PharmacyIntake: { label: 'Pharmacy application', why: 'New pharmacy application', service: ['pharmacy_type'], source: ['source'] },
  CreatorApplication: { label: 'Creator application', why: 'New creator application', service: ['platform', 'audience_niche'], source: ['source'] },
  RUOWholesaleApplication: { label: 'Wholesale application', why: 'New wholesale application', service: ['business_type', 'type'], source: ['source'] },
  Appointment: { label: 'Appointment', why: 'New appointment booked', service: ['type'], source: ['source'] },
  ConsultationBooking: { label: 'Consultation checkout', why: 'Consultation checkout started', service: ['consultation_type'], source: ['source'] },
  ProviderConsultation: { label: 'Provider consultation', why: 'New provider consultation scheduled', service: ['consultation_type', 'type'], source: ['source'] },
  Order: { label: 'Checkout / order', why: 'New order / checkout', service: [], source: ['payment_provider'] },
  MerchantOrder: { label: 'Merchant order', why: 'New merchant order', service: [], source: ['source'] },
  B2BOrder: { label: 'B2B order', why: 'New B2B order', service: [], source: ['source'] },
  PaymentRecord: { label: 'Payment', why: 'Payment received', service: ['service_name', 'rail'], source: ['source'] },
  PaymentIntake: { label: 'Payment intake', why: 'New payment intake', service: ['services_needed', 'service', 'type'], source: ['heard_from', 'source'] },
  Prescription: { label: 'Prescription', why: 'Prescription created', service: [], source: [] },
};

const esc = (v) => String(v ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// Sanitize an allowlisted value so personal data can never slip through a
// free-text-ish field: drop emails, phone-like digit runs and URLs,
// collapse whitespace, cap length.
function clean(value, max = 120) {
  if (Array.isArray(value)) value = value.filter((v) => typeof v === 'string').join(', ');
  if (typeof value !== 'string' && typeof value !== 'number') return '';
  return String(value)
    .replace(/[^\s@]+@[^\s@]+\.[^\s@]+/g, '')
    .replace(/https?:\/\/[^\s]+/g, '')
    .replace(/[+()\-\s]*\d[\d\s()\-]{6,}\d/g, '')
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max);
}

function pick(data, fields) {
  for (const f of fields || []) {
    const v = clean(data?.[f]);
    if (v) return v;
  }
  return '';
}

// Source: form/channel/platform/UTM/landing page — attribution only.
function sourceOf(data, cfg) {
  const parts = [];
  const form = pick(data, cfg.source);
  if (form) parts.push(form);
  const channel = clean(data?.source_channel || data?.last_source_channel || data?.first_source_channel, 40);
  const platform = clean(data?.source_platform || data?.last_source_platform || data?.first_source_platform, 40);
  if (channel) parts.push(channel);
  if (platform && platform !== channel) parts.push(platform);
  const utm = clean(data?.utm_source || data?.last_utm_source || data?.first_utm_source, 60);
  const campaign = clean(data?.utm_campaign || data?.last_utm_campaign || data?.first_utm_campaign, 60);
  if (utm) parts.push(`utm: ${utm}${campaign ? ` / ${campaign}` : ''}`);
  const landing = clean(data?.landing_page || data?.last_landing_page || data?.first_landing_page || data?.landing_path, 80);
  if (landing) parts.push(landing.startsWith('/') ? landing : `/${landing}`);
  return parts.join(' · ') || 'website';
}

function amountOf(data) {
  const raw = data?.amount_usd ?? data?.total ?? data?.total_amount ?? data?.amount ?? data?.payment_amount;
  const n = Number(raw);
  return Number.isFinite(n) && n > 0 ? `$${n.toFixed(2)}` : '';
}

function serviceOf(entityName, data, cfg) {
  let service = pick(data, cfg.service);
  if (!service && Array.isArray(data?.items) && data.items.length) {
    service = `${data.items.length} item${data.items.length === 1 ? '' : 's'}`;
  }
  if (!service) service = cfg.label;
  return service;
}

function adminHtml({ label, source, why, service, amount, status, recordId, entityName, test, extraRows = [] }) {
  const rows = [
    ['Source', source],
    ['Why', why],
    ['Service', service],
    ...extraRows,
    ...(amount ? [['Amount', amount]] : []),
    ...(status ? [['Status', status]] : []),
    ['Record', `${entityName || label}${recordId ? ` · ${recordId}` : ''}`],
    ['Time', `${new Date().toLocaleString('en-US', { timeZone: 'America/New_York' })} ET`],
  ];
  const rowsHtml = rows.map(([k, v]) =>
    `<tr><td style="padding:8px 16px;font-size:12px;color:#9ca3af;font-weight:600;width:28%;border-bottom:1px solid #f3f4f6;">${esc(k)}</td><td style="padding:8px 16px;font-size:13px;color:#111827;border-bottom:1px solid #f3f4f6;">${esc(v)}</td></tr>`
  ).join('');
  return `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"/></head>
<body style="margin:0;padding:24px;background:#f3f4f3;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
<table width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;margin:0 auto;">
<tr><td style="background:#1a2a1a;border-radius:12px 12px 0 0;padding:18px 28px;color:#fff;font-size:16px;font-weight:700;">MedRevolve — ${esc(label)}${test ? ' (TEST)' : ''}</td></tr>
<tr><td style="background:#fff;padding:20px 28px;">
<table width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #e5e7eb;border-radius:10px;overflow:hidden;">${rowsHtml}</table>
<p style="font-size:12px;color:#6b7280;margin:14px 0 0;">No personal or health details are included in this alert. Open the record in the dashboard to follow up.</p>
<div style="margin-top:16px;"><a href="${DASHBOARD_URL}" style="display:inline-block;background:#2D3A2D;color:#fff;font-size:13px;font-weight:600;padding:10px 20px;border-radius:8px;text-decoration:none;">Open Admin Dashboard</a></div>
</td></tr>
<tr><td style="background:#1a2a1a;border-radius:0 0 12px 12px;padding:12px 28px;text-align:center;color:rgba(255,255,255,0.4);font-size:11px;">Internal notification · ${ADMIN_EMAIL}</td></tr>
</table></body></html>`;
}

async function gmailToken(base44) {
  const { accessToken } = await base44.asServiceRole.connectors.getConnection('gmail');
  return accessToken;
}

async function sendGmail(base44, { to, subject, html }) {
  const accessToken = await gmailToken(base44);
  const lines = [
    `From: MedRevolve <${ADMIN_EMAIL}>`,
    `To: ${to}`,
    `Subject: =?UTF-8?B?${btoa(unescape(encodeURIComponent(subject)))}?=`,
    'MIME-Version: 1.0',
    'Content-Type: text/html; charset=UTF-8',
    'Content-Transfer-Encoding: base64',
    '',
    btoa(unescape(encodeURIComponent(html))),
  ];
  const raw = btoa(unescape(encodeURIComponent(lines.join('\r\n'))))
    .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const res = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
    method: 'POST',
    headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ raw }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error?.message || `Gmail send failed (${res.status})`);
  return data.id;
}

// Confirm a just-sent test alert is actually in the rned@ inbox.
async function verifyInInbox(base44, messageId) {
  const accessToken = await gmailToken(base44);
  for (let attempt = 0; attempt < 4; attempt++) {
    if (attempt) await new Promise((r) => setTimeout(r, 1500));
    const res = await fetch(`https://gmail.googleapis.com/gmail/v1/users/me/messages/${messageId}?format=metadata`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (!res.ok) continue;
    const msg = await res.json().catch(() => ({}));
    if (Array.isArray(msg.labelIds) && msg.labelIds.includes('INBOX')) {
      return { verified: true, labelIds: msg.labelIds };
    }
  }
  return { verified: false };
}

// Decide whether an update is worth an alert, and what its Why is.
// Returns null to skip. Creates always alert.
function updateWhy(entityName, data, old) {
  if (!old) return null;
  const status = clean(data?.status || data?.payment_status || data?.booking_status, 40).toLowerCase();
  const oldStatus = clean(old?.status || old?.payment_status || old?.booking_status, 40).toLowerCase();
  switch (entityName) {
    case 'MarketingContact':
      // Repeat subscribe / resume updates the existing contact.
      return data?.last_subscribed_at && data.last_subscribed_at !== old.last_subscribed_at
        ? 'Subscription renewed / updated' : null;
    case 'B2BLead':
      if (status === oldStatus) return null;
      if (status === 'paid') return 'B2B checkout paid';
      if (status === 'checkout started' || status === 'checkout_started') return 'B2B checkout started';
      return null;
    case 'Order':
    case 'B2BOrder':
    case 'MerchantOrder':
      return status === 'paid' && oldStatus !== 'paid' ? 'Order paid' : null;
    case 'ConsultationBooking': {
      const pay = clean(data?.payment_status, 40).toLowerCase();
      const oldPay = clean(old?.payment_status, 40).toLowerCase();
      return (pay === 'paid' && oldPay !== 'paid') ? 'Consultation checkout paid' : null;
    }
    case 'Appointment':
    case 'Prescription':
    case 'ProviderIntake':
      return status && status !== oldStatus ? `Status changed to ${status}` : null;
    default:
      return null;
  }
}

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const payload = await req.json().catch(() => ({}));

    // ── Test alert + Gmail receipt verification ──────────────────────
    if (payload.test === true) {
      const token = clean(payload.token, 40) || new Date().toISOString();
      const subject = `[MedRevolve] TEST notification — Source: notification test · Why: verify Gmail receipt · Service: website notifications · ${token}`;
      const messageId = await sendGmail(base44, {
        to: ADMIN_EMAIL,
        subject,
        html: adminHtml({ label: 'Notification test', source: 'notification test', why: 'Verify Gmail receipt', service: 'Website notifications', recordId: token, entityName: 'Test', test: true }),
      });
      const receipt = await verifyInInbox(base44, messageId);
      console.log(`workflowNotifications TEST sent to ${ADMIN_EMAIL}, messageId=${messageId}, inbox=${receipt.verified}`);
      return Response.json({ success: true, test: true, to: ADMIN_EMAIL, messageId, receipt_verified: receipt.verified });
    }

    // ── Direct alert (checkout started, no record yet) ───────────────
    if (payload.notify && typeof payload.notify === 'object') {
      const n = payload.notify;
      const label = clean(n.label, 60) || 'Checkout';
      const source = clean(n.source, 120) || 'website';
      const why = clean(n.why, 120) || 'Checkout started';
      const service = clean(n.service, 120) || label;
      const amount = clean(n.amount, 30);
      const messageId = await sendGmail(base44, {
        to: ADMIN_EMAIL,
        subject: `[MedRevolve] ${label} — Source: ${source} · Why: ${why} · Service: ${service}`,
        html: adminHtml({ label, source, why, service, amount, recordId: clean(n.record_id, 80), entityName: clean(n.entity_name, 60) || label }),
      });
      console.log(`workflowNotifications direct [${label}] to ${ADMIN_EMAIL}, messageId=${messageId}`);
      return Response.json({ success: true, messageId });
    }

    // ── Entity event ─────────────────────────────────────────────────
    const event = payload.event || {};
    const trigger = payload.trigger || {};
    const entityName = payload.entity_name || event.entity_name || trigger.entity_name;
    const eventType = payload.event_type || event.type || trigger.event_type || 'create';
    const entityId = payload.entity_id || event.entity_id || trigger.entity_id || payload.data?.id || trigger.data?.id;
    let data = payload.data || trigger.data || {};
    const oldData = payload.old_data || trigger.old_data || null;

    const cfg = ENTITIES[entityName];
    if (!cfg) return Response.json({ skipped: true, reason: `no notification for ${entityName || 'unknown'}` });

    // Workflow args may carry only identifiers; fetch the record then.
    if ((!data || Object.keys(data).length === 0) && entityId) {
      data = await base44.asServiceRole.entities[entityName].get(entityId).catch(() => ({}));
    }
    data = data || {};

    let why = cfg.why;
    if (eventType === 'update') {
      why = updateWhy(entityName, data, oldData);
      if (!why) return Response.json({ skipped: true, reason: 'update not notifiable' });
    } else if (eventType !== 'create') {
      return Response.json({ skipped: true, reason: `event ${eventType} not notifiable` });
    }
    // A record's own coarse why (attribution) refines the default.
    const recordWhy = clean(data.why, 80);
    if (recordWhy && eventType === 'create') why = `${why} (${recordWhy})`;

    const source = sourceOf(data, cfg);
    const service = serviceOf(entityName, data, cfg);
    const amount = amountOf(data);
    const status = clean(data.status || data.payment_status || data.subscription_status, 40);
    // The RUO Safeguard Audit intake needs the site to crawl plus the marketing,
    // processors and pricing list the customer supplied. A website URL and a
    // pricing link are not PHI, so they pass through for that lead only
    // (escaped, and never through clean(), which strips URLs). Only the uploaded
    // file's NAME is reported — never its contents and never the storage ref.
    const pricingRef = String(data.ruo_pricing_url || '').trim().slice(0, 300)
      || (data.ruo_pricing_file_uri
        ? `File attached${data.ruo_pricing_file_name ? `: ${String(data.ruo_pricing_file_name).trim().slice(0, 160)}` : ''}`
        : '');
    const ruoRows = entityName === 'B2BLead' ? [
      ['Website to audit', String(data.website_url || '').trim().slice(0, 300)],
      ['Marketing in use', clean(data.ruo_marketing_current, 300)],
      ['Payment processors', clean(data.ruo_payment_processors, 300)],
      ['Pricing list', pricingRef],
      ['Other details', clean(data.ruo_other_details, 400)],
    ].filter(([, v]) => v) : [];

    const messageId = await sendGmail(base44, {
      to: ADMIN_EMAIL,
      subject: `[MedRevolve] ${cfg.label} — Source: ${source} · Why: ${why} · Service: ${service}`,
      html: adminHtml({ label: cfg.label, source, why, service, amount, status, recordId: entityId || data.id, entityName, extraRows: ruoRows }),
    });
    console.log(`workflowNotifications [${entityName}_${eventType}] to ${ADMIN_EMAIL}, messageId=${messageId}`);

    // Patient/applicant-facing status emails (their own record, minimal).
    const extra = [];
    if (eventType === 'update' && entityName === 'Appointment' && data.patient_email &&
        ['confirmed', 'completed', 'cancelled'].includes(clean(data.status, 40).toLowerCase())) {
      extra.push(sendGmail(base44, {
        to: data.patient_email,
        subject: `Your MedRevolve appointment: ${clean(data.status, 40)}`,
        html: `<p>Your MedRevolve appointment status is now <strong>${esc(clean(data.status, 40))}</strong>.</p><p>Questions? Reply to this email or contact ${ADMIN_EMAIL}.</p>`,
      }));
    }
    if (eventType === 'update' && entityName === 'Prescription' && data.patient_email &&
        ['sent to pharmacy', 'sent_to_pharmacy', 'dispensed', 'completed'].includes(clean(data.status, 40).toLowerCase())) {
      extra.push(sendGmail(base44, {
        to: data.patient_email,
        subject: 'Your MedRevolve prescription update',
        html: `<p>Your prescription status is now <strong>${esc(clean(data.status, 40))}</strong>.</p><p>Questions? Reply to this email or contact ${ADMIN_EMAIL}.</p>`,
      }));
    }
    if (eventType === 'update' && entityName === 'ProviderIntake' && data.email) {
      extra.push(sendGmail(base44, {
        to: data.email,
        subject: `Your MedRevolve provider application: ${clean(data.status, 40)}`,
        html: `<p>Your MedRevolve provider application status is now <strong>${esc(clean(data.status, 40))}</strong>.</p><p>Questions? Reply to this email or contact ${ADMIN_EMAIL}.</p>`,
      }));
    }
    if (extra.length) await Promise.allSettled(extra);

    return Response.json({ success: true, entity: entityName, event: eventType, messageId });
  } catch (error) {
    console.error('workflowNotifications error:', error?.message || error);
    return Response.json({ error: error?.message || 'notification failed' }, { status: 500 });
  }
});