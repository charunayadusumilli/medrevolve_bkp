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
      ref_code: token(attr.last_ref_code || attr.first_ref_code || attr.ref, 60) || undefined,
      landing_path: clean(body.landing_path, 300) || undefined,
      referrer: clean(body.referrer, 300) || undefined,
      consent_contact: true,
      consent_sms: body.consent_sms === true,
      status: 'new',
      ...Object.fromEntries(Object.entries(sourceFields(attr)).map(([k, v]) => [k, v || undefined])),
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
