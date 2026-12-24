import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

const MEDREVOLVE_PHONE = '+18779999062';

function newToken() {
  const a = new Uint8Array(24);
  crypto.getRandomValues(a);
  return Array.from(a).map((b) => b.toString(16).padStart(2, '0')).join('');
}

function text(v) {
  return typeof v === 'string' ? v.trim() : '';
}

// Only what a parent needs to see. Never passport numbers, dates of birth or file references.
const PORTAL_URL = 'https://worldtrips.my.site.com/MemberPortal';
function visitorSecureCoverage(record) {
  const status = text(record.policy_status);
  const hasPolicy = status === 'purchased' || status === 'active' || text(record.insurance_status) === 'active';
  if (!hasPolicy && !text(record.policy_id_card_url) && !text(record.policy_certificate_url)) return null;
  const planName = text(record.insurance_plan_name);
  if (planName && planName.toLowerCase().indexOf('visitorsecure') === -1) return null;
  return {
    plan_name: planName || 'VisitorSecure - Plan A',
    certificate_number: text(record.policy_certificate_number),
    cover_from: text(record.arrival_date),
    cover_to: text(record.departure_date),
    plan_maximum: '$50,000',
    deductible: '$100',
    portal_url: text(record.carrier_portal_url) || PORTAL_URL,
    phone: '(877) 999-9062',
    items: [
      { label: 'Emergencies and new illness or injury', amount: 'up to $50,000', note: 'the plan maximum - $100 deductible per injury / illness' },
      { label: 'Emergency room', amount: 'up to $375 per incident', note: 'deductible waived' },
      { label: 'Hospital stay', amount: 'up to $1,450', note: 'up to 30 days' },
      { label: 'Doctor / urgent care visits', amount: 'up to $70 per visit', note: '' },
      { label: 'Prescriptions', amount: 'up to $150', note: '' },
      { label: 'Emergency dental', amount: 'up to $550', note: '' },
      { label: 'Emergency medical evacuation', amount: 'up to $100,000', note: '' },
      { label: 'Repatriation', amount: 'up to $25,000', note: '' },
      { label: 'COVID-19', amount: 'covered as any other illness', note: '' },
    ],
    preexisting_note: 'Conditions she already has (like diabetes or blood pressure) are covered for a sudden, acute flare - not for routine care. For everyday needs, call us first and we will guide you.',
  };
}

function prettyShort(v) { const s = text(v); if (!s) return ''; const d = new Date(s.length <= 10 ? s + 'T12:00:00' : s); if (Number.isNaN(d.getTime())) return s; return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }); }

// Ask Hanu: instant answers come ONLY from this family's own file.
// Anything the file cannot answer returns null, and the question is
// saved as a TravelHelpRequest for the MedRevolve team instead.
function instantAnswer(record, question) {
  const q = String(question || '').toLowerCase();
  const cov = visitorSecureCoverage(record);
  const hasPolicy = !!cov;
  const cert = text(record.policy_certificate_number);
  const from = prettyShort(record.arrival_date);
  const to = prettyShort(record.departure_date);
  if (q.includes('emergency') || q.includes('911') || q.includes('urgent') || q.includes('chest pain') || q.includes('breathing') || q.includes('hurt') || q.includes('accident')) return 'If it is an emergency - chest pain, trouble breathing, a bad fall or anything that cannot wait - call 911 straight away. For anything else, call MedRevolve first, before you go for care: (877) 999-9062, in Telugu, Hindi or English. We will guide you to the right care.';
  if (q.includes('certificate number') || q.includes('cert number') || q.includes('policy number') || q.includes('member number')) return cert ? 'Your certificate number is ' + cert + '. Use it to log in to the WorldTrips Member Portal.' : 'No certificate number is on file yet - your cover is still being arranged. Once the policy is bought, the number will show here and on your insurance card.';
  if (q.includes('cover date') || q.includes('when am i covered') || q.includes('when is my cover') || q.includes('cover until') || q.includes('how long') || q.includes('dates')) return (from || to) ? 'Your cover dates are ' + (from || 'to be confirmed') + (to ? ' to ' + to : '') + '.' : 'Your cover dates are not set yet - they will be the dates of the stay, once the trip dates are confirmed.';
  if (q.includes('covered') || q.includes('coverage') || q.includes('what does') || q.includes('benefit') || q.includes('what am i covered')) {
    if (!hasPolicy) return 'Your cover is still being arranged - no policy has been bought yet, so there are no cover amounts to show. Once it is bought, the full What this cover includes panel will show here.';
    return 'You are covered by ' + cov.plan_name + ' (certificate ' + (cert || 'on your card') + '), ' + from + ' to ' + to + '. Emergencies and new illness or injury: up to $50,000 (the plan maximum), $100 deductible per injury or illness. Emergency room: up to $375 per incident, deductible waived. Hospital stay: up to $1,450, up to 30 days. Doctor / urgent care visits: up to $70 per visit. Prescriptions: up to $150. Emergency dental: up to $550. Emergency medical evacuation: up to $100,000. Repatriation: up to $25,000. COVID-19 is covered as any other illness. Conditions already had (like diabetes or blood pressure) are covered for a sudden, acute flare - not for routine care. Call us first on (877) 999-9062 and we will guide you.';
  }
  if (q.includes('card') || q.includes('certificate') || q.includes('document')) {
    if (!hasPolicy) return 'Your insurance card is not ready yet - your cover is still being arranged. Once the policy is bought, your card and certificate will show in the Your insurance card and documents section of your family dashboard.';
    return 'Your insurance card and certificate are in the Your insurance card and documents section of your family dashboard, under What this cover includes. You can download the ID card and the policy certificate there, and show the card at a hospital or clinic.';
  }
  if (q.includes('flight') || q.includes('plane') || q.includes('airport') || q.includes('arrival') || q.includes('departure')) {
    const legs = Array.isArray(record.flight_legs) ? record.flight_legs : [];
    const booking = text(record.flight_booking_reference);
    const route = text(record.flight_route);
    if (!legs.length && !booking && !route && !text(record.flight_flights)) return 'No flight ticket is on file yet for this family, so there is nothing to check. Add the ticket and MedRevolve will watch the flights for you.';
    const legText = legs.length ? legs.map((l) => (text(l.flight) || 'Flight') + ' ' + (text(l.from) || '') + ' to ' + (text(l.to) || '') + (text(l.date) ? ' on ' + text(l.date) : '') + ' - ' + (text(l.status) === 'scheduled' ? 'on schedule' : text(l.status) === 'watching' || !text(l.status) ? 'watching' : text(l.status)) + (text(l.change_note) ? ' (change: ' + text(l.change_note) + ')' : '')).join('; ') : (text(record.flight_flights) || route || '');
    return 'Your flights' + (booking ? ' (booking ' + booking + ')' : '') + ': ' + legText + '. Live flight status is not connected yet, so this is what your ticket says and any change MedRevolve has flagged for you.';
  }
  if (q.includes('who') || q.includes('on this file') || q.includes('traveler') || q.includes('traveller') || q.includes('family')) {
    const names = [text(record.traveler1_name), text(record.traveler2_name), text(record.traveler3_name)].filter(Boolean);
    return names.length ? 'On this family file: ' + names.join(', ') + '. Your family contact is ' + (text(record.sponsor_name) || 'your sponsor') + '.' : 'No travelers are named on this file yet.';
  }
  if (q.includes('portal') || q.includes('worldtrips') || q.includes('member portal') || q.includes('log in') || q.includes('login')) return 'The WorldTrips Member Portal is at worldtrips.my.site.com/MemberPortal. Log in with your certificate number' + (cert ? ' (' + cert + ')' : '') + '. You can also open it from the Your insurance card and documents section.';
  if (q.includes('doctor') || q.includes('telehealth') || q.includes('see a doctor') || q.includes('sick') || q.includes('ill')) return 'For everyday care, call MedRevolve first on (877) 999-9062 - in Telugu, Hindi or English - and we will guide you, including starting a telehealth visit where that fits. If it is an emergency, call 911 straight away.';
  if (q.includes('call') || q.includes('phone') || q.includes('reach') || q.includes('contact') || q.includes('talk to')) return 'Call MedRevolve on (877) 999-9062, in Telugu, Hindi or English. For an emergency, call 911 straight away.';
  return null;
}

function parentPayload(record, which, cardUrl, policyUrls) {
  const n = which === 2 ? 2 : 1;
  const rawName = text(record['traveler' + n + '_name']);
  const firstName = rawName ? rawName.split(/\s+/)[0] : '';
  const familyName = text(record.sponsor_name);
  const coverActive = record.insurance_status === 'active';
  return {
    parent: { first_name: firstName, full_name: rawName },
    family: {
      first_name: familyName ? familyName.split(/\s+/)[0] : '',
      full_name: familyName,
      phone: text(record.sponsor_phone),
      email: text(record.sponsor_email),
    },
    trip: {
      arrival_date: text(record.arrival_date),
      departure_date: text(record.departure_date),
      stay_days: typeof record.stay_days === 'number' ? record.stay_days : null,
      city: text(record.stay_city),
      state: text(record.stay_state),
      flight_booking_reference: text(record.flight_booking_reference),
      flight_airline: text(record.flight_airline),
      flight_route: text(record.flight_route),
      flight_flights: text(record.flight_flights),
      flight_passengers: Array.isArray(record.flight_passengers) ? record.flight_passengers : [],
      flight_legs: Array.isArray(record.flight_legs) ? record.flight_legs : [],
      flight_last_checked: text(record.flight_last_checked),
    },
    cover: {
      status: (coverActive || text(record.policy_status) === 'purchased' || text(record.policy_status) === 'active' || !!(policyUrls && (policyUrls.idCardUrl || policyUrls.certUrl))) ? 'active' : 'arranging',
      plan_name: text(record.insurance_plan_name) || (visitorSecureCoverage(record) ? visitorSecureCoverage(record).plan_name : ''),
      carrier: text(record.insurance_carrier),
      policy_number: text(record.policy_certificate_number) || text(record.insurance_policy_number),
      valid_to: text(record.insurance_valid_to),
      card_url: (policyUrls && policyUrls.idCardUrl) ? policyUrls.idCardUrl : (coverActive ? cardUrl : ''),
      policy_id_card_url: policyUrls && policyUrls.idCardUrl ? policyUrls.idCardUrl : '',
      policy_certificate_url: policyUrls && policyUrls.certUrl ? policyUrls.certUrl : '',
      policy_certificate_number: text(record.policy_certificate_number),
      policy_status: text(record.policy_status) || 'none',
      carrier_portal_url: text(record.carrier_portal_url) || PORTAL_URL,
      cover_from: text(record.arrival_date),
      cover_to: text(record.departure_date),
      coverage: visitorSecureCoverage(record),
    },
    telehealth: {
      // Comfort-first IS the telehealth-visits package, so the parent view must agree with the chosen package even for older records stored before the flag was fixed.
      included: record.telehealth_visits_included === true || record.chosen_path === 'comfort',
      phone: MEDREVOLVE_PHONE,
    },
  };
}

Deno.serve(async (req) => {
  if (req.method !== 'POST') return Response.json({ error: 'Method not allowed' }, { status: 405 });
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json().catch(() => ({}));
    const action = text(body.action);
    const recordId = text(body.record_id);

    // Persistent family dashboard: a signed-in sponsor can return to their dashboard any time, from the site menu or /visitor-care/dashboard. Returns their own records only. Needs no record id.
    if (action === 'dashboard') {
      const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
      if (!user) return Response.json({ error: 'Please sign in to see your family dashboard.' }, { status: 401 });
      const email = text(user.email).toLowerCase();
      // Case-insensitive, whitespace-tolerant match: the signed-in Google email resolves the family file however the sponsor email was cased or typed.
      const escaped = email.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const all = email ? await base44.asServiceRole.entities.VisitorCareIntake.filter({ sponsor_email: { $regex: escaped, $options: 'i' } }) : [];
      const mine = (all || []).filter((r) => text(r.sponsor_email).toLowerCase() === email).sort((a, b) => String(b.created_date || '').localeCompare(String(a.created_date || '')));
      const stayDays = (r) => { if (!r.arrival_date || !r.departure_date) return typeof r.stay_days === 'number' ? r.stay_days : null; const d = Math.round((new Date(r.departure_date + 'T12:00:00') - new Date(r.arrival_date + 'T12:00:00')) / 86400000); return d > 0 ? d : (typeof r.stay_days === 'number' ? r.stay_days : null); };
      const ageOn = (dob, on) => { if (!dob || !on) return null; const b = new Date(dob); const o = new Date(on); if (isNaN(b) || isNaN(o)) return null; let a = o.getFullYear() - b.getFullYear(); const m = o.getMonth() - b.getMonth(); if (m < 0 || (m === 0 && o.getDate() < b.getDate())) a--; return a; };
      const vsMonthly = (a) => a === null || a < 65 ? 29.82 : a < 70 ? 53.41 : a < 80 ? 88.8 : 145.5;
      const leadTotals = (r) => { const days = stayDays(r) || 0; const ages = [r.traveler1_date_of_birth, r.traveler2_date_of_birth].slice(0, r.travelers_count === 2 ? 2 : 1).map((dob) => ageOn(dob, r.arrival_date)); const monthly = ages.reduce((t, a) => t + vsMonthly(a), 0); const total = (monthly / 30) * days; const service = total * 0.11; const anyUnknown = ages.some((a) => a === null); const anyVerified = ages.some((a) => a !== null && a >= 65 && a < 70); return { monthly, total, service, totalWithService: total + service, monthlyWithService: monthly * 1.11, days, basis: anyUnknown ? "estimate-under65" : anyVerified ? "verified-quote" : "estimate", ages }; };
      const totals = (r, monthly60, monthly70) => { const days = stayDays(r) || 0; const ages = [r.traveler1_date_of_birth, r.traveler2_date_of_birth].slice(0, r.travelers_count === 2 ? 2 : 1).map((dob) => ageOn(dob, r.arrival_date)); const monthly = ages.reduce((s, a) => s + (a === null || a < 65 ? monthly60 : monthly70), 0); const total = (monthly / 30) * days; const service = total * 0.11; return { monthly, total, service, totalWithService: total + service, monthlyWithService: monthly * 1.11, days }; };
      const splitLegs = (r) => {
        if (Array.isArray(r.flight_legs) && r.flight_legs.length) {
          const legs = r.flight_legs;
          if (legs.length === 2 && legs[0].flight && legs[0].flight === legs[1].flight && r.flight_flights) {
            const list = String(r.flight_flights).split(',').map((s) => s.trim()).filter(Boolean); const half = Math.ceil(list.length / 2);
            return [{ ...legs[0], flight: list.slice(0, half).join(', ') }, { ...legs[1], flight: list.slice(half).join(', ') }];
          }
          return legs;
        }
        return [];
      };
      const members = (r) => {
        const out = []; const seen = new Set();
        const push = (name, passport, extra, whatsappNumber, whatsappOptIn) => { const n = text(name); if (!n) return; const k = n.toLowerCase(); if (seen.has(k)) return; seen.add(k); out.push({ name: n, passportOnFile: !!passport, extraTicketPassenger: !!extra, whatsapp_number: text(whatsappNumber), whatsapp_opt_in: whatsappOptIn === true }); };
        push(r.traveler1_name, r.traveler1_passport_number || r.traveler1_passport_file_url, false, r.traveler1_whatsapp_number, r.traveler1_whatsapp_opt_in);
        push(r.traveler2_name, r.traveler2_passport_number || r.traveler2_passport_file_url, false, r.traveler2_whatsapp_number, r.traveler2_whatsapp_opt_in);
        if (r.traveler3_name) push(r.traveler3_name, false, false, r.traveler3_whatsapp_number, r.traveler3_whatsapp_opt_in);
        (Array.isArray(r.additional_travelers) ? r.additional_travelers : []).forEach((n) => push(n, false, true));
        (Array.isArray(r.flight_passengers) ? r.flight_passengers : []).forEach((n) => push(n, false, true));
        return out;
      };
      const signedUrl = async (uri) => { const u = text(uri); if (!u) return ''; if (u.startsWith('http')) return u; try { const s = await base44.asServiceRole.integrations.Core.CreateFileSignedUrl({ file_uri: u, expires_in: 900 }); return s?.signed_url || ''; } catch (e) { console.error('policy document link failed', e?.message || e); return ''; } };
      const summarise = async (r) => {
        const days = stayDays(r);
        const lead = leadTotals(r); // VisitorSecure, cheapest plan — monthly $91 under 65, $163 at 65+
        const atlas = totals(r, 241, 494); // Atlas America — one switch-up option only, never the lead
        return {
          id: r.id, sponsor_name: text(r.sponsor_name), sponsor_email: text(r.sponsor_email), created_date: r.created_date || '',
          whatsapp_number: text(r.whatsapp_number), sponsor_whatsapp_number: text(r.whatsapp_number), whatsapp_opt_in: r.whatsapp_opt_in === true, sponsor_whatsapp_opt_in: r.whatsapp_opt_in === true,
          family_contact_name: text(r.family_contact_name), family_contact_whatsapp_number: text(r.family_contact_whatsapp_number), family_contact_whatsapp_opt_in: r.family_contact_whatsapp_opt_in === true,
          traveler1_name: text(r.traveler1_name), traveler1_whatsapp_number: text(r.traveler1_whatsapp_number), traveler1_whatsapp_opt_in: r.traveler1_whatsapp_opt_in === true,
          traveler2_name: text(r.traveler2_name), traveler2_whatsapp_number: text(r.traveler2_whatsapp_number), traveler2_whatsapp_opt_in: r.traveler2_whatsapp_opt_in === true,
          traveler3_name: text(r.traveler3_name), traveler3_whatsapp_number: text(r.traveler3_whatsapp_number), traveler3_whatsapp_opt_in: r.traveler3_whatsapp_opt_in === true,
          members: members(r), travelers_count: r.travelers_count || members(r).length,
          arrival_date: text(r.arrival_date), departure_date: text(r.departure_date), stay_days: days, stay_city: text(r.stay_city), stay_state: text(r.stay_state),
          chosen_path: text(r.chosen_path), telehealth_visits_included: r.telehealth_visits_included === true || r.chosen_path === 'comfort',
          insurance_status: text(r.insurance_status) || 'arranging', insurance_plan_name: text(r.insurance_plan_name),
          policy_id_card_url: await signedUrl(text(r.policy_id_card_url) || text(r.insurance_card_url)), policy_certificate_url: await signedUrl(r.policy_certificate_url), policy_certificate_number: text(r.policy_certificate_number), policy_status: text(r.policy_status) || 'none', carrier_portal_url: text(r.carrier_portal_url) || 'https://worldtrips.my.site.com/MemberPortal', coverage: visitorSecureCoverage(r),
          flight_booking_reference: text(r.flight_booking_reference), flight_airline: text(r.flight_airline), flight_route: text(r.flight_route), flight_flights: text(r.flight_flights), flight_outbound_flights: text(r.flight_outbound_flights), flight_return_flights: text(r.flight_return_flights), flight_passengers: Array.isArray(r.flight_passengers) ? r.flight_passengers : [], flight_ticket_file_url: text(r.flight_ticket_file_url), flight_legs: splitLegs(r),
          lead_plan: { name: 'VisitorSecure', total: lead.total, service: lead.service, totalWithService: lead.totalWithService, monthly: lead.monthly, monthlyWithService: lead.monthlyWithService, pricing_basis: lead.basis },
          switch_up_atlas: { name: 'Atlas America', total: atlas.total, service: atlas.service, totalWithService: atlas.totalWithService, monthly: atlas.monthly, monthlyWithService: atlas.monthlyWithService },
          package_shape_note: text(r.package_shape_note) || 'Start basic today. Switch to complete cover any day — you only pay the fuller cover for the days that remain.',
        };
      };
      return Response.json({ ok: true, email: user.email, records: await Promise.all(mine.map(summarise)) });
    }

    if (!recordId) return Response.json({ error: 'Missing family record.' }, { status: 400 });

    if (action === 'link') {
      const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
      if (!user) return Response.json({ error: 'Please sign in again to open the parent view.' }, { status: 401 });
      const record = await base44.asServiceRole.entities.VisitorCareIntake.get(recordId).catch((e) => (e.status === 404 ? null : Promise.reject(e)));
      if (!record) return Response.json({ error: 'Not found' }, { status: 404 });
      const isOwner = text(record.sponsor_email).toLowerCase() === text(user.email).toLowerCase();
      if (!isOwner && user.role !== 'admin') return Response.json({ error: 'Not found' }, { status: 404 });
      let token = text(record.parent_token);
      if (!token) {
        token = newToken();
        await base44.asServiceRole.entities.VisitorCareIntake.update(recordId, { parent_token: token });
      }
      return Response.json({ ok: true, token, record_id: recordId, travelers: record.travelers_count === 2 ? 2 : 1 });
    }

    if (action === 'view') {
      const token = text(body.k);
      if (!token) return Response.json({ error: 'This parent link is incomplete.' }, { status: 400 });
      const record = await base44.asServiceRole.entities.VisitorCareIntake.get(recordId).catch((e) => (e.status === 404 ? null : Promise.reject(e)));
      if (!record || !text(record.parent_token) || text(record.parent_token) !== token) {
        return Response.json({ error: 'This parent link is not valid. Ask your family for a fresh one.' }, { status: 404 });
      }
      const signedFor = async (uri) => { const u = text(uri); if (!u) return ''; if (u.startsWith('http')) return u; try { const s = await base44.asServiceRole.integrations.Core.CreateFileSignedUrl({ file_uri: u, expires_in: 900 }); return s?.signed_url || ''; } catch (e) { console.error('parent view: card link failed', e?.message || e); return ''; } };
      let cardUrl = '';
      const cardUri = text(record.insurance_card_url);
      if (record.insurance_status === 'active' && cardUri) { cardUrl = await signedFor(cardUri); }
      const policyIdCardUrl = await signedFor(text(record.policy_id_card_url) || cardUri);
      const policyCertUrl = await signedFor(record.policy_certificate_url);
      return Response.json({ ok: true, ...parentPayload(record, Number(body.p) === 2 ? 2 : 1, cardUrl, { idCardUrl: policyIdCardUrl, certUrl: policyCertUrl }) });
    }

    if (action === 'thread' || action === 'ask') {
      const token = text(body.k);
      let record = null;
      let askedBy = 'sponsor';
      if (token) {
        record = await base44.asServiceRole.entities.VisitorCareIntake.get(recordId).catch((e) => (e.status === 404 ? null : Promise.reject(e)));
        if (!record || text(record.parent_token) !== token) return Response.json({ error: 'This parent link is not valid. Ask your family for a fresh one.' }, { status: 404 });
        askedBy = 'parent';
      } else {
        const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
        if (!user) return Response.json({ error: 'Please sign in to ask Hanu.' }, { status: 401 });
        record = await base44.asServiceRole.entities.VisitorCareIntake.get(recordId).catch((e) => (e.status === 404 ? null : Promise.reject(e)));
        if (!record) return Response.json({ error: 'Not found' }, { status: 404 });
        const isOwner = text(record.sponsor_email).toLowerCase() === text(user.email).toLowerCase();
        if (!isOwner && user.role !== 'admin') return Response.json({ error: 'Not found' }, { status: 404 });
      }
      const listQuestions = async () => {
        const all = await base44.asServiceRole.entities.HanuQuestion.filter({ record_id: recordId });
        return (all || []).sort((a, b) => String(a.created_date || '').localeCompare(String(b.created_date || ''))).map((q) => ({ id: q.id, question: text(q.question), answer: text(q.answer), status: text(q.status), source: text(q.source), created_date: q.created_date || '' }));
      };
      if (action === 'thread') return Response.json({ ok: true, questions: await listQuestions() });
      const question = text(body.question);
      if (!question) return Response.json({ error: 'Please type a question for Hanu.' }, { status: 400 });
      const instant = instantAnswer(record, question);
      if (instant) {
        const item = await base44.asServiceRole.entities.HanuQuestion.create({ record_id: recordId, asked_by: askedBy, question, answer: instant, status: 'answered-instantly', source: 'family-file' });
        return Response.json({ ok: true, instant: true, item: { id: item.id, question, answer: instant, status: 'answered-instantly', source: 'family-file', created_date: item.created_date || '' }, questions: await listQuestions() });
      }
      const help = await base44.asServiceRole.entities.TravelHelpRequest.create({ record_id: recordId, traveler_name: text(record.traveler1_name), what_happened: question, where_are_you: '', what_needed: 'other', language: 'english', routed_to: 'MedRevolve team', status: 'new' });
      const waiting = 'Hanu has your question - we will answer it here and message you.';
      const item = await base44.asServiceRole.entities.HanuQuestion.create({ record_id: recordId, asked_by: askedBy, question, answer: waiting, status: 'waiting', source: 'team', help_request_id: help?.id || '' });
      return Response.json({ ok: true, instant: false, item: { id: item.id, question, answer: waiting, status: 'waiting', source: 'team', created_date: item.created_date || '' }, questions: await listQuestions() });
    }

    return Response.json({ error: 'Unknown action.' }, { status: 400 });
  } catch (error) {
    console.error('visitorCareFamily error:', error?.message || error);
    return Response.json({ error: 'Something went wrong. Please try again.' }, { status: 500 });
  }
});