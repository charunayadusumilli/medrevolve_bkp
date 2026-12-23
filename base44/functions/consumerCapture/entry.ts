import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

const ALLOWED = ['medrevolve.com', 'base44.app', 'base44.com'];
const INTERESTS = ['Weight management', 'Hormones', 'Hair & skin', 'Sexual health', 'Just learning'];
const SUBJECT = 'You’re on the list — here’s how MedRevolve care works';

function clean(v, m) { return typeof v === 'string' ? v.trim().slice(0, m || 500) : ''; }
function esc(v) { return clean(v, 500).split('&').join('&amp;').split('<').join('&lt;').split('>').join('&gt;'); }
function tok() { const a = new Uint8Array(24); crypto.getRandomValues(a); return Array.from(a).map(function (b) { return b.toString(16).padStart(2, '0'); }).join(''); }
function validEmail(e) { const at = e.indexOf('@'); return at > 0 && e.indexOf('.', at) > at + 1 && e.indexOf(' ') === -1; }
function escapeRegex(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
function welcomeHtml(u) { const paras = ['Hi - thanks for joining the list.', 'MedRevolve is online care, intake first: you complete a health intake, a licensed clinician reviews it and decides whether a prescription is appropriate, and - if it is - medication is dispensed by a licensed pharmacy and shipped to you. Nothing is prescribed automatically, and not every treatment is right for every person.', 'We are opening intake in stages. When your area and interest open, you will get one email from us with the link to start.', 'Questions meanwhile? Call (833) 633-7385.', '- The MedRevolve team', 'MedRevolve Corporation, 11455 Lower Rocky River Road, Concord, NC 28025', 'You are receiving this because you joined the list at medrevolve.com. Unsubscribe: ' + u]; return paras.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join(''); }

// One record per email, always. Exact match first, then a case-insensitive exact match,
// and the oldest record wins so a duplicate can never become the canonical one.
async function findExisting(base44, email) {
  const rows = function (res) { if (Array.isArray(res)) return res; return (res && res.items) || []; };
  const exact = await base44.asServiceRole.entities.ConsumerCapture
    .filter({ email: email })
    .catch(function (e) { console.error('consumerCapture exact lookup failed', e && e.message ? e.message : e); return []; });
  let items = rows(exact);
  if (!items.length) {
    const loose = await base44.asServiceRole.entities.ConsumerCapture
      .filter({ email: { $regex: '^' + escapeRegex(email) + '$' } })
      .catch(function (e) { console.error('consumerCapture regex lookup failed', e && e.message ? e.message : e); return []; });
    items = rows(loose);
  }
  return items
    .slice()
    .sort(function (a, b) { return (Date.parse(a.created_date || '') || 0) - (Date.parse(b.created_date || '') || 0); });
}

Deno.serve(async (req) => {
  if (req.method !== 'POST') return Response.json({ error: 'Method not allowed' }, { status: 405 });
  const origin = req.headers.get('origin') || '';
  if (origin) {
    let host = '';
    try { host = new URL(origin).hostname.toLowerCase(); } catch (e) { host = ''; }
    const ok = ALLOWED.some(function (s) { return host === s || host.endsWith('.' + s); });
    if (!ok) return Response.json({ error: 'Origin not allowed.' }, { status: 403 });
  }
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json().catch(function () { return {}; });
    const action = clean(body.action, 40) || 'subscribe';

    if (action === 'unsubscribe') {
      const id = clean(body.id, 80);
      const t = clean(body.token, 100);
      if (!id || !t) return Response.json({ error: 'Missing unsubscribe details.' }, { status: 400 });
      const rec = await base44.asServiceRole.entities.ConsumerCapture.get(id).catch(function () { return null; });
      if (!rec || rec.unsubscribe_token !== t) return Response.json({ error: 'That unsubscribe link is not valid.' }, { status: 400 });
      if (rec.status !== 'unsubscribed') await base44.asServiceRole.entities.ConsumerCapture.update(id, { status: 'unsubscribed' });
      return Response.json({ success: true, status: 'unsubscribed' });
    }

    if (action !== 'subscribe') return Response.json({ error: 'Unknown action.' }, { status: 400 });
    if (clean(body.company_website_confirm)) return Response.json({ success: true, already: false });

    const email = clean(body.email, 200).trim().toLowerCase();
    if (!validEmail(email)) return Response.json({ error: 'Please enter a valid email address.' }, { status: 400 });

    const ir = clean(body.interest, 80);
    const interest = INTERESTS.indexOf(ir) >= 0 ? ir : '';
    const page = clean(body.page, 500) || 'https://medrevolve.com/';
    const source = clean(body.source, 120) || 'homepage';
    const utm_source = clean(body.utm_source, 120);
    const utm_medium = clean(body.utm_medium, 120);
    const utm_campaign = clean(body.utm_campaign, 120);
    const referrer = clean(body.referrer, 500);
    const now = new Date();

    const found = await findExisting(base44, email);
    const record = found[0] || null;

    const unsubFor = function (r) {
      return 'https://medrevolve.com/unsubscribe?id=' + encodeURIComponent(r.id) + '&token=' + encodeURIComponent(r.unsubscribe_token || '');
    };

    if (record) {
      // Update that one record only. An unsubscribed record is never flipped back,
      // and its welcome email is never sent again.
      const isUnsubscribed = record.status === 'unsubscribed';
      const patch = {
        interest: interest || record.interest || '',
        source: source,
        page: page,
        utm_source: utm_source || record.utm_source || '',
        utm_medium: utm_medium || record.utm_medium || '',
        utm_campaign: utm_campaign || record.utm_campaign || '',
        referrer: referrer || record.referrer || '',
        consent_ts: now.toISOString(),
      };
      if (!isUnsubscribed) patch.status = 'subscribed';
      await base44.asServiceRole.entities.ConsumerCapture.update(record.id, patch);

      if (isUnsubscribed || record.welcome_sent === true) {
        return Response.json({ success: true, already: true, id: record.id });
      }

      try {
        await base44.asServiceRole.integrations.Core.SendEmail({ from_name: 'MedRevolve', to: email, subject: SUBJECT, body: welcomeHtml(unsubFor(record)) });
        await base44.asServiceRole.entities.ConsumerCapture.update(record.id, { welcome_sent: true });
      } catch (e) {
        console.error('consumerCapture welcome email failed', e && e.message ? e.message : e);
      }
      return Response.json({ success: true, already: true, id: record.id });
    }

    const created = await base44.asServiceRole.entities.ConsumerCapture.create({
      email: email,
      interest: interest,
      source: source,
      page: page,
      utm_source: utm_source,
      utm_medium: utm_medium,
      utm_campaign: utm_campaign,
      referrer: referrer,
      consent_ts: now.toISOString(),
      status: 'subscribed',
      welcome_sent: false,
      unsubscribe_token: tok(),
    });

    let welcomeSent = false;
    try {
      await base44.asServiceRole.integrations.Core.SendEmail({ from_name: 'MedRevolve', to: email, subject: SUBJECT, body: welcomeHtml(unsubFor(created)) });
      welcomeSent = true;
    } catch (e) {
      console.error('consumerCapture welcome email failed', e && e.message ? e.message : e);
    }
    if (welcomeSent) await base44.asServiceRole.entities.ConsumerCapture.update(created.id, { welcome_sent: true });

    return Response.json({ success: true, already: false, id: created.id, welcome_sent: welcomeSent });
  } catch (error) {
    console.error('consumerCapture error:', error && error.message ? error.message : error);
    return Response.json({ error: 'That did not go through. Please try again.' }, { status: 500 });
  }
});