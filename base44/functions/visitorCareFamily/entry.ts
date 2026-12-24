import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

const MEDREVOLVE_PHONE = '+18336337385';

function newToken() {
  const a = new Uint8Array(24);
  crypto.getRandomValues(a);
  return Array.from(a).map((b) => b.toString(16).padStart(2, '0')).join('');
}

function text(v) {
  return typeof v === 'string' ? v.trim() : '';
}

// Only what a parent needs to see. Never passport numbers, dates of birth or file references.
function parentPayload(record, which, cardUrl) {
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
      status: coverActive ? 'active' : 'arranging',
      plan_name: coverActive ? text(record.insurance_plan_name) : '',
      carrier: coverActive ? text(record.insurance_carrier) : '',
      policy_number: coverActive ? text(record.insurance_policy_number) : '',
      valid_to: coverActive ? text(record.insurance_valid_to) : '',
      card_url: coverActive ? cardUrl : '',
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
      let cardUrl = '';
      const cardUri = text(record.insurance_card_url);
      if (record.insurance_status === 'active' && cardUri) {
        try {
          const signed = await base44.asServiceRole.integrations.Core.CreateFileSignedUrl({ file_uri: cardUri, expires_in: 900 });
          cardUrl = signed?.signed_url || '';
        } catch (e) {
          console.error('parent view: card link failed', e?.message || e);
        }
      }
      return Response.json({ ok: true, ...parentPayload(record, Number(body.p) === 2 ? 2 : 1, cardUrl) });
    }

    return Response.json({ error: 'Unknown action.' }, { status: 400 });
  } catch (error) {
    console.error('visitorCareFamily error:', error?.message || error);
    return Response.json({ error: 'Something went wrong. Please try again.' }, { status: 500 });
  }
});