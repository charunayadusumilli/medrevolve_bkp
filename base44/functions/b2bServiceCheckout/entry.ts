import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';
import Stripe from 'npm:stripe@17.5.0';

/**
 * b2bServiceCheckout — post-intake Stripe Checkout for the individual priced
 * services a B2B lead selected in the /quote journey.
 *
 * Guest checkout: no account, no sign-in and no email match. The lead is
 * identified by the lead_id the journey already saved, and the server
 * re-checks that intake_complete is true before any session exists. Services
 * and amounts come only from the approved catalog below (mirror of
 * SERVICE_PRICING_USD in src/lib/partner/offerings.js), never from the
 * browser. Marketing ad spend is separate and is not charged here.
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
  'ruo-safeguard-audit': { name: 'RUO Safeguard Audit', setup: 499 },
};
const SITE = 'https://medrevolveb2b.com';
const clean = (v, max = 300) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

Deno.serve(async (req) => {
  if (req.method !== 'POST') return Response.json({ error: 'Method not allowed' }, { status: 405 });
  try {
    const body = await req.json().catch(() => ({}));
    const base44 = createClientFromRequest(req);

    const leadId = clean(body.lead_id, 80);
    if (!leadId) return Response.json({ error: 'Complete intake first so your quote is saved before payment.' }, { status: 400 });

    const lead = await base44.asServiceRole.entities.B2BLead.get(leadId).catch((e) => (e.status === 404 ? null : Promise.reject(e)));
    if (!lead) return Response.json({ error: 'We could not find that saved quote. Complete intake first.' }, { status: 400 });
    if (lead.intake_complete !== true) return Response.json({ error: 'Intake is not complete yet.' }, { status: 400 });

    const email = clean(lead.email, 200).toLowerCase();
    if (!email) return Response.json({ error: 'The saved quote has no email address. Complete intake again.' }, { status: 400 });

    const selected = [...new Set((Array.isArray(lead.services_selected) ? lead.services_selected : []).filter((s) => PRICING[s]))];
    if (!selected.length) return Response.json({ error: 'No priced individual service is selected on the saved quote.' }, { status: 400 });

    // The RUO Safeguard Audit intake must be complete before payment: the site to
    // crawl, the marketing in use, the processors and a pricing list (link or file).
    if (selected.includes('ruo-safeguard-audit')) {
      const ruoMissing =
        !clean(lead.website_url, 300) ||
        !clean(lead.ruo_marketing_current, 400) ||
        !clean(lead.ruo_payment_processors, 400) ||
        !(clean(lead.ruo_pricing_url, 300) || clean(lead.ruo_pricing_file_uri, 500));
      if (ruoMissing) {
        return Response.json({ error: 'Complete the RUO audit intake first: website URL, marketing you use, payment processors, and a pricing list (link or file).' }, { status: 400 });
      }
    }

    const totalUsd = selected.reduce((sum, s) => sum + PRICING[s].setup, 0);
    const successUrl = `${SITE}/launch/success?session_id={CHECKOUT_SESSION_ID}`;
    const cancelUrl = `${SITE}/quote?canceled=1`;

    const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY'), { apiVersion: '2024-12-18.acacia' });
    const metadata = {
      type: 'b2b_service',
      lead_id: lead.id,
      services: selected.join(',').slice(0, 500),
      source_service: clean(lead.source_service, 60),
      utm_source: clean(lead.utm_source, 100),
    };

    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      customer_email: email,
      client_reference_id: lead.id,
      line_items: selected.map((slug) => ({
        quantity: 1,
        price_data: {
          currency: 'usd',
          unit_amount: PRICING[slug].setup * 100,
          product_data: {
            name: `MedRevolve — ${PRICING[slug].name}`,
            description: 'One-time setup fee from your saved B2B quote. Ad spend, third-party/state fees and ongoing terms are separate.',
          },
        },
      })),
      billing_address_collection: 'required',
      phone_number_collection: { enabled: true },
      allow_promotion_codes: false,
      success_url: successUrl,
      cancel_url: cancelUrl,
      metadata,
      payment_intent_data: { metadata, description: `MedRevolve B2B services - ${selected.join(', ').slice(0, 120)}` },
    });

    await base44.asServiceRole.entities.B2BLead.update(lead.id, {
      stripe_session_id: session.id,
      status: 'checkout_started',
      package_choice: 'individual',
      amount_usd: totalUsd,
      website_url: clean(lead.website_url, 300) || undefined,
    });

    return Response.json({
      url: session.url,
      session_id: session.id,
      session_status: session.status,
      payment_status: session.payment_status,
      amount_usd: totalUsd,
      currency: 'usd',
      services: selected,
      line_items: selected.map((slug) => ({ service: slug, name: PRICING[slug].name, unit_amount_usd: PRICING[slug].setup, quantity: 1 })),
      success_url: successUrl,
      cancel_url: cancelUrl,
    });
  } catch (error) {
    console.error('b2bServiceCheckout error:', error?.message || error);
    return Response.json({ error: 'Checkout could not start. Your saved quote is unchanged.' }, { status: 500 });
  }
});