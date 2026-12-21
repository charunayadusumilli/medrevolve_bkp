import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';
import Stripe from 'npm:stripe@17.5.0';

/**
 * b2bServiceCheckout — post-intake Stripe Checkout for the individual
 * priced services a B2B lead selected in the /quote journey. Intake must
 * already be saved (lead_id + intake_complete); amounts are fixed here
 * from the approved catalog in src/lib/partner/offerings.js
 * (SERVICE_PRICING_USD) and are never taken from the browser. Marketing
 * ad spend is separate and is not charged here.
 */
const PRICING = {
  'llc-formation': { name: 'LLC formation', setup: 699 },
  website: { name: 'Website', setup: 1499 },
  'provider-setup': { name: 'Provider / PC setup', setup: 1299 },
  'pharmacy-integration': { name: 'Pharmacy integration', setup: 799 },
  'payment-integration': { name: 'Payments', setup: 599 },
  'legitscript-buildout': { name: 'LegitScript readiness', setup: 799 },
  compliance: { name: 'Compliance', setup: 999 },
  'marketing-engine': { name: 'Marketing launch', setup: 799 },
  'portal-crm': { name: 'Portal / CRM', setup: 999 },
  'contact-center': { name: 'Contact center', setup: 699 },
  labs: { name: 'Labs', setup: 699 },
  training: { name: 'Training', setup: 499 },
};
const ALLOWED_ORIGINS = ['https://medrevolveb2b.com', 'https://www.medrevolveb2b.com'];
const SITE = 'https://medrevolveb2b.com';
const clean = (v, max = 300) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

Deno.serve(async (req) => {
  if (req.method !== 'POST') return Response.json({ error: 'Method not allowed' }, { status: 405 });
  try {
    const body = await req.json();
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Create your account first, then come back to complete checkout.', code: 'ACCOUNT_REQUIRED' }, { status: 401 });
    const leadId = clean(body.lead_id, 80);
    const email = clean(body.email, 200).toLowerCase();
    if (!leadId) return Response.json({ error: 'Complete intake first so your quote is saved before payment.' }, { status: 400 });
    const lead = await base44.asServiceRole.entities.B2BLead.get(leadId).catch(() => null);
    if (!lead || lead.email !== email) return Response.json({ error: 'Saved lead not found for this email. Complete intake first.' }, { status: 400 });
    if (lead.intake_complete !== true) return Response.json({ error: 'Intake is not complete yet.' }, { status: 400 });
    const selected = [...new Set((Array.isArray(lead.services_selected) ? lead.services_selected : []).filter((s) => PRICING[s]))];
    if (!selected.length) return Response.json({ error: 'No priced individual service is selected on the saved quote.' }, { status: 400 });
    const totalUsd = selected.reduce((sum, s) => sum + PRICING[s].setup, 0);
    const origin = req.headers.get('origin') || '';
    const site = ALLOWED_ORIGINS.includes(origin) ? origin : SITE;
    const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY'), { apiVersion: '2024-12-18.acacia' });
    const metadata = { type: 'b2b_service', lead_id: lead.id, account_email: user.email, services: selected.join(',').slice(0, 500), source_service: clean(lead.source_service, 60) };
    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      customer_email: email,
      client_reference_id: lead.id,
      line_items: selected.map((slug) => ({ quantity: 1, price_data: { currency: 'usd', unit_amount: PRICING[slug].setup * 100, product_data: { name: `MedRevolve — ${PRICING[slug].name}`, description: 'One-time setup fee from your saved B2B quote. Ad spend, third-party/state fees and ongoing terms are separate.' } } })),
      billing_address_collection: 'required',
      phone_number_collection: { enabled: true },
      allow_promotion_codes: false,
      success_url: `${site}/launch/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${site}/quote?canceled=1`,
      metadata,
      payment_intent_data: { metadata, description: `MedRevolve B2B services - ${selected.join(', ').slice(0, 120)}` },
    });
    await base44.asServiceRole.entities.B2BLead.update(lead.id, { stripe_session_id: session.id, status: 'checkout_started', package_choice: 'individual', amount_usd: totalUsd });
    return Response.json({ url: session.url, amount_usd: totalUsd, services: selected });
  } catch (error) {
    console.error('b2bServiceCheckout error:', error?.message || error);
    return Response.json({ error: 'Checkout could not start. Your saved quote is unchanged.' }, { status: 500 });
  }
});
