import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';
import Stripe from 'npm:stripe@17.5.0';

/**
 * b2bLaunchCheckout
 * December 2026 launch offer on medrevolveb2b.com: Full Platform setup, $4,999 one time.
 * The amount is fixed here on the server; the browser cannot change it.
 * Saves the lead first (so we keep it even if checkout is abandoned),
 * then opens a hosted Stripe Checkout session.
 */

const OFFER_CODE = 'launch-2026-12';
const AMOUNT_CENTS = 499900;
// Offer ends at midnight US Eastern at the end of Dec 31, 2026.
const OFFER_ENDS = Date.parse('2027-01-01T05:00:00Z');
const ALLOWED_ORIGINS = ['https://medrevolveb2b.com', 'https://www.medrevolveb2b.com'];
const SITE = 'https://medrevolveb2b.com';
const STAGES = ['idea', 'entity_formed', 'live_no_rx', 'live_scaling'];

function clean(value, max = 300) {
  return typeof value === 'string' ? value.trim().slice(0, max) : '';
}

Deno.serve(async (req) => {
  if (req.method !== 'POST') return Response.json({ error: 'Method not allowed' }, { status: 405 });

  try {
    if (Date.now() >= OFFER_ENDS) {
      return Response.json({ error: 'The December launch offer has ended. Contact us for current pricing.' }, { status: 410 });
    }

    const body = await req.json();
    const base44 = createClientFromRequest(req);

    // Account first: a launch is bought from a real, signed-in business account.
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) {
      return Response.json(
        { error: 'Create your account first, then come back to complete your launch.', code: 'ACCOUNT_REQUIRED' },
        { status: 401 },
      );
    }

    const business_name = clean(body.business_name, 160);
    const contact_name = clean(body.contact_name, 120);
    const email = clean(body.email, 200).toLowerCase();
    const phone = clean(body.phone, 40);

    if (!business_name || !contact_name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return Response.json({ error: 'Business name, your name and a valid email are required.' }, { status: 400 });
    }
    if (body.consent_contact !== true) {
      return Response.json({ error: 'Please agree to be contacted about your launch.' }, { status: 400 });
    }

    const services = Array.isArray(body.services_interested)
      ? body.services_interested.map((s) => clean(s, 60)).filter(Boolean).slice(0, 20)
      : [];
    const stage = STAGES.includes(body.stage) ? body.stage : undefined;
    const attr = body.attribution && typeof body.attribution === 'object' ? body.attribution : {};

    const lead = await base44.asServiceRole.entities.B2BLead.create({
      business_name,
      contact_name,
      email,
      phone: phone || undefined,
      website: clean(body.website, 200) || undefined,
      stage,
      services_interested: services,
      notes: [clean(body.notes, 1800), `Account: ${user.email}`].filter(Boolean).join('\n\n'),
      offer: OFFER_CODE,
      amount_usd: AMOUNT_CENTS / 100,
      source_service: clean(body.source_service, 60) || undefined,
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

    const origin = req.headers.get('origin') || '';
    const site = ALLOWED_ORIGINS.includes(origin) ? origin : SITE;

    const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY'), { apiVersion: '2024-12-18.acacia' });
    const metadata = {
      type: 'b2b_launch',
      offer: OFFER_CODE,
      lead_id: lead.id,
      account_email: user.email,
      business_name: business_name.slice(0, 100),
      utm_source: clean(attr.utm_source, 100),
      utm_medium: clean(attr.utm_medium, 100),
      utm_campaign: clean(attr.utm_campaign, 100),
      ref_code: clean(attr.ref, 100),
      source_service: clean(body.source_service, 60),
    };

    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      customer_email: email,
      client_reference_id: lead.id,
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: 'usd',
            unit_amount: AMOUNT_CENTS,
            product_data: {
              name: 'MedRevolve Full Platform Launch',
              description:
                'One-time setup of every platform module: entity, storefront, providers, pharmacy, payments, product catalog and marketing. Ongoing support is billed monthly, separately, based on the support volume you need.',
            },
          },
        },
      ],
      billing_address_collection: 'required',
      phone_number_collection: { enabled: true },
      allow_promotion_codes: false,
      success_url: `${site}/launch/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${site}/launch?canceled=1`,
      metadata,
      payment_intent_data: { metadata, description: `MedRevolve launch setup - ${business_name.slice(0, 80)}` },
    });

    await base44.asServiceRole.entities.B2BLead.update(lead.id, {
      stripe_session_id: session.id,
      status: 'checkout_started',
    });

    return Response.json({ url: session.url });
  } catch (error) {
    console.error('b2bLaunchCheckout error:', error?.message || error);
    return Response.json({ error: 'Checkout could not start. Please try again or call us.' }, { status: 500 });
  }
});