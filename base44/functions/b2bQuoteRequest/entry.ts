import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

/** Saves a quote request from medrevolveb2b.com as a B2BLead and alerts the team. No payment. */
function clean(value, max = 300) {
  return typeof value === 'string' ? value.trim().slice(0, max) : '';
}

function escapeHtml(s) {
  return s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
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


// Must match the thirteen priced services in src/lib/partner/offerings.js
// (SERVICE_CATALOG minus quoteOnly) plus the optional bundle. Quote-only
// services are never presented for Include/Skip in B2BJourney, so requiring
// them here made every journey save fail with 400.
const CATALOG = ['llc-formation','website','provider-setup','pharmacy-integration','payment-integration','legitscript-buildout','compliance','marketing-engine','portal-crm','contact-center','labs','training','ruo-safeguard-audit','full-platform-bundle'];
const CHANNELS_LIST = ['meta','google','tiktok','threads','x','email','sms','seo','creative'];
const slugList = (v, allowed) => Array.isArray(v) ? [...new Set(v.map((s) => clean(s, 60)).filter((s) => allowed.includes(s) || /^[a-z0-9-]+$/.test(s)))] .slice(0, 40) : [];
const num = (v) => typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= 1000000 ? v : undefined;

// Website URL for the RUO Safeguard Audit: accepts a domain with or without a
// scheme and stores one normalized https URL. Anything that is not a real
// hostname is rejected (stored as undefined, never as junk).
function websiteUrl(v) {
  const t = clean(v, 300);
  if (!t) return '';
  const candidate = /^https?:\/\//i.test(t) ? t : `https://${t}`;
  try {
    const u = new URL(candidate);
    if (!/^https?:$/.test(u.protocol)) return '';
    const host = u.hostname.toLowerCase();
    if (!/^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(host) || !/\.[a-z]{2,}$/.test(host)) return '';
    return u.href.replace(/\/$/, '');
  } catch {
    return '';
  }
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
    const selected = slugList(body.services_selected || body.services_interested, CATALOG);
    const skipped = slugList(body.services_skipped, CATALOG);
    const channelsSelected = slugList(body.marketing_channels_selected, CHANNELS_LIST).filter((s) => CHANNELS_LIST.includes(s));
    const channelsSkipped = slugList(body.marketing_channels_skipped, CHANNELS_LIST).filter((s) => CHANNELS_LIST.includes(s));
    const isJourney = body.intake_complete === true;
    if (isJourney) {
      const accounted = new Set([...selected, ...skipped]);
      const missing = CATALOG.filter((s) => s !== 'full-platform-bundle' && !accounted.has(s));
      if (missing.length) return Response.json({ error: 'Every service must be selected or skipped before the package summary.' }, { status: 400 });
      const marketingSelected = selected.some((s) => ['marketing-engine','marketing-integration','social-setup','content-calendar','lead-follow-up'].includes(s));
      const channelsAccounted = new Set([...channelsSelected, ...channelsSkipped]);
      if (marketingSelected && CHANNELS_LIST.some((c) => !channelsAccounted.has(c))) return Response.json({ error: 'Every marketing channel must be selected or skipped.' }, { status: 400 });
      if (!clean(body.heard_from, 60) || !clean(body.why_now, 60) || !clean(body.preferred_channel, 60) || !clean(body.business_model, 60)) return Response.json({ error: 'Intake must capture source, why, preferred channel and business model.' }, { status: 400 });
      if (selected.includes('ruo-safeguard-audit')) {
        if (!websiteUrl(body.website_url)) return Response.json({ error: 'Enter the website URL you want audited for the RUO Safeguard Audit.' }, { status: 400 });
        if (!clean(body.ruo_marketing_current, 400)) return Response.json({ error: 'Tell us what marketing you currently use for the RUO Safeguard Audit intake.' }, { status: 400 });
        if (!clean(body.ruo_payment_processors, 400)) return Response.json({ error: 'List your payment processors and how they are connected for the RUO Safeguard Audit intake.' }, { status: 400 });
        if (!websiteUrl(body.ruo_pricing_url) && !clean(body.ruo_pricing_file_uri, 500)) return Response.json({ error: 'Attach your product pricing list or paste a link to it for the RUO Safeguard Audit intake.' }, { status: 400 });
      }
    }
    const fields = {
      business_name, contact_name, email,
      phone: clean(body.phone, 40) || undefined,
      website: clean(body.website, 200) || undefined,
      website_url: websiteUrl(body.website_url) || undefined,
      ruo_marketing_current: clean(body.ruo_marketing_current, 400) || undefined,
      ruo_payment_processors: clean(body.ruo_payment_processors, 400) || undefined,
      ruo_pricing_url: websiteUrl(body.ruo_pricing_url) || undefined,
      ruo_pricing_file_uri: clean(body.ruo_pricing_file_uri, 500) || undefined,
      ruo_pricing_file_name: clean(body.ruo_pricing_file_name, 160) || undefined,
      ruo_other_details: clean(body.ruo_other_details, 2000) || undefined,
      stage: ['idea','entity_formed','live_no_rx','live_scaling'].includes(body.stage) ? body.stage : undefined,
      notes: clean(body.notes, 2000) || undefined,
      offer: clean(body.package_choice, 40) === 'bundle_4999' ? 'launch-2026-12' : 'quote',
      services_interested: selected.length ? selected : (service ? [service] : []),
      services_selected: selected, services_skipped: skipped,
      marketing_channels_selected: channelsSelected, marketing_channels_skipped: channelsSkipped,
      ad_spend_per_channel_usd: num(body.ad_spend_per_channel_usd),
      ad_spend_total_usd: num(body.ad_spend_total_usd),
      service_setup_total_usd: num(body.service_setup_total_usd),
      service_monthly_total_usd: num(body.service_monthly_total_usd),
      business_model: ['cash_pay','insurance','hybrid','not_sure'].includes(body.business_model) ? body.business_model : undefined,
      heard_from: clean(body.heard_from, 60) || undefined,
      why_now: clean(body.why_now, 60) || undefined,
      preferred_channel: ['email','phone_call','text','video_call'].includes(body.preferred_channel) ? body.preferred_channel : undefined,
      intake_complete: isJourney,
      package_choice: ['undecided','bundle_4999','individual','quote_only'].includes(body.package_choice) ? body.package_choice : 'undecided',
      quote_summary: clean(body.quote_summary, 3000) || undefined,
      source_service: clean(body.source_service, 60) || service || undefined,
      utm_source: clean(attr.utm_source, 100) || undefined,
      utm_medium: clean(attr.utm_medium, 100) || undefined,
      utm_campaign: clean(attr.utm_campaign, 100) || undefined,
      utm_content: clean(attr.utm_content, 100) || undefined,
      ref_code: token(attr.last_ref_code || attr.first_ref_code || attr.ref, 60) || undefined,
      landing_path: clean(body.landing_path, 300) || undefined,
      referrer: clean(body.referrer, 300) || undefined,
      consent_contact: true, consent_sms: body.consent_sms === true, status: 'new',
      ...Object.fromEntries(Object.entries(sourceFields(attr)).map(([k, v]) => [k, v || undefined])),
    };
    if (fields.why_now && !fields.why) fields.why = token(fields.why_now, 60);
    let lead; let createdLead = false;
    const leadId = clean(body.lead_id, 80);
    if (leadId) {
      const existing = await base44.asServiceRole.entities.B2BLead.get(leadId).catch(() => null);
      if (existing && existing.email === email) lead = await base44.asServiceRole.entities.B2BLead.update(leadId, fields);
    }
    if (!lead) { lead = await base44.asServiceRole.entities.B2BLead.create(fields); createdLead = true; }

    // Admin alert: workflowNotifications (source/why/service, no PHI) on B2BLead create.

    return Response.json({ ok: true, lead_id: lead.id });
  } catch (error) {
    console.error('b2bQuoteRequest error:', error?.message || error);
    return Response.json({ error: 'We could not send your request. Please call or email us.' }, { status: 500 });
  }
});