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

    const journeyFields = { services_selected: Array.isArray(body.services_selected) ? body.services_selected.slice(0,40) : services, services_skipped: Array.isArray(body.services_skipped) ? body.services_skipped.slice(0,40) : [], marketing_channels_selected: Array.isArray(body.marketing_channels_selected) ? body.marketing_channels_selected.slice(0,20) : [], marketing_channels_skipped: Array.isArray(body.marketing_channels_skipped) ? body.marketing_channels_skipped.slice(0,20) : [], ad_spend_per_channel_usd: typeof body.ad_spend_per_channel_usd === "number" ? body.ad_spend_per_channel_usd : undefined, ad_spend_total_usd: typeof body.ad_spend_total_usd === "number" ? body.ad_spend_total_usd : undefined, service_setup_total_usd: typeof body.service_setup_total_usd === "number" ? body.service_setup_total_usd : undefined, service_monthly_total_usd: typeof body.service_monthly_total_usd === "number" ? body.service_monthly_total_usd : undefined, business_model: ["cash_pay","insurance","hybrid","not_sure"].includes(body.business_model) ? body.business_model : undefined, heard_from: clean(body.heard_from,60) || undefined, why_now: clean(body.why_now,60) || undefined, why: clean(body.why_now,60) || undefined, preferred_channel: ["email","phone_call","text","video_call"].includes(body.preferred_channel) ? body.preferred_channel : undefined, intake_complete: body.intake_complete === true, package_choice: "bundle_4999", quote_summary: clean(body.quote_summary,3000) || undefined };
    let lead;
    const existingLeadId = clean(body.lead_id, 80);
    if (existingLeadId) { const existing = await base44.asServiceRole.entities.B2BLead.get(existingLeadId).catch(() => null); if (existing && existing.email === email) lead = await base44.asServiceRole.entities.B2BLead.update(existingLeadId, { ...journeyFields, offer: OFFER_CODE, amount_usd: AMOUNT_CENTS / 100 }); }
    if (!lead) lead = await base44.asServiceRole.entities.B2BLead.create({ ...journeyFields,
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
      ref_code: token(attr.last_ref_code || attr.first_ref_code || attr.ref, 60) || undefined,
      landing_path: clean(body.landing_path, 300) || undefined,
      referrer: clean(body.referrer, 300) || undefined,
      consent_contact: true,
      consent_sms: body.consent_sms === true,
      status: 'new',
      ...Object.fromEntries(Object.entries(sourceFields(attr)).map(([k, v]) => [k, v || undefined])),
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
      ref_code: token(attr.last_ref_code || attr.first_ref_code || attr.ref, 60),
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