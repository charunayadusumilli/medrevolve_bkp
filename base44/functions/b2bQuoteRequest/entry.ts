import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

/** Saves a quote request from medrevolveb2b.com as a B2BLead and alerts the team. No payment. */
function clean(value, max = 300) {
  return typeof value === 'string' ? value.trim().slice(0, max) : '';
}

function escapeHtml(s) {
  return s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}

Deno.serve(async (req) => {
  if (req.method !== 'POST') return Response.json({ error: 'Method not allowed' }, { status: 405 });
  try {
    const body = await req.json();
    const business_name = clean(body.business_name, 160);
    const contact_name = clean(body.contact_name, 120);
    const email = clean(body.email, 200).toLowerCase();
    const service = clean(body.service, 60);

    if (!business_name || !contact_name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return Response.json({ error: 'Business name, your name and a valid email are required.' }, { status: 400 });
    }
    if (body.consent_contact !== true) {
      return Response.json({ error: 'Please agree to be contacted.' }, { status: 400 });
    }

    const attr = body.attribution && typeof body.attribution === 'object' ? body.attribution : {};
    const base44 = createClientFromRequest(req);
    const lead = await base44.asServiceRole.entities.B2BLead.create({
      business_name,
      contact_name,
      email,
      phone: clean(body.phone, 40) || undefined,
      notes: clean(body.notes, 2000) || undefined,
      offer: 'quote',
      services_interested: service ? [service] : [],
      source_service: service || undefined,
      utm_source: clean(attr.utm_source, 100) || undefined,
      utm_medium: clean(attr.utm_medium, 100) || undefined,
      utm_campaign: clean(attr.utm_campaign, 100) || undefined,
      utm_content: clean(attr.utm_content, 100) || undefined,
      ref_code: clean(attr.ref, 100) || undefined,
      landing_path: clean(body.landing_path, 300) || undefined,
      referrer: clean(body.referrer, 300) || undefined,
      consent_contact: true,
      consent_sms: body.consent_sms === true,
      status: 'new',
    });

    try {
      await base44.asServiceRole.integrations.Core.SendEmail({
        to: 'rned@medrevolve.com',
        subject: `New quote request: ${service || 'general'}`,
        body: `<p>${escapeHtml(business_name)} / ${escapeHtml(contact_name)}</p><p>${escapeHtml(email)}</p><p>Lead id: ${lead.id}</p>`,
      });
    } catch (mailError) {
      console.error('Quote alert email failed:', mailError?.message || mailError);
    }

    return Response.json({ ok: true });
  } catch (error) {
    console.error('b2bQuoteRequest error:', error?.message || error);
    return Response.json({ error: 'We could not send your request. Please call or email us.' }, { status: 500 });
  }
});
