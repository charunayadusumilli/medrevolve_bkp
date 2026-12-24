import { createClientFromRequest } from 'npm:@base44/sdk@0.8.20';

async function sendEmail(base44, { to, subject, html }) {
  const { accessToken } = await base44.asServiceRole.connectors.getConnection('gmail');
  const emailLines = [
    'From: MedRevolve <noreply@medrevolve.com>',
    'To: ' + to,
    'Subject: ' + subject,
    'MIME-Version: 1.0',
    'Content-Type: text/html; charset=UTF-8',
    '',
    html,
  ];
  const raw = btoa(unescape(encodeURIComponent(emailLines.join('\r\n')))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const res = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', { method: 'POST', headers: { Authorization: 'Bearer ' + accessToken, 'Content-Type': 'application/json' }, body: JSON.stringify({ raw }) });
  const data = await res.json();
  if (!res.ok) { console.error('Gmail error:', JSON.stringify(data)); throw new Error(data.error?.message || 'Gmail send failed'); }
}

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const data = await req.json();
    // Comfort-first IS the telehealth-visits package: the stored flag must always match the chosen package, never the separate question alone.
    if (data.chosen_path === 'comfort') data.telehealth_visits_included = true;
    // Member cards: a ticket naming 2+ travelers means both parents — never store a blank Parent 2. Fill traveler2 from the ticket when it is empty.
    const _pass = Array.isArray(data.flight_passengers) ? data.flight_passengers.filter(Boolean) : [];
    if (_pass.length >= 2) {
      if (!data.traveler1_name) data.traveler1_name = _pass[0];
      if (!data.traveler2_name) data.traveler2_name = _pass[1];
      data.travelers_count = Math.max(Number(data.travelers_count) || 1, 2);
    }
    if (data.traveler2_name) data.travelers_count = Math.max(Number(data.travelers_count) || 1, 2);
    // ONE day count: US stay window only (arrival in the USA to departure from the USA). Recompute — never trust a travel-span count.
    if (data.arrival_date && data.departure_date) {
      const _d = Math.round((new Date(data.departure_date + 'T12:00:00') - new Date(data.arrival_date + 'T12:00:00')) / 86400000);
      if (_d > 0) data.stay_days = _d;
    }
    // Flight Watch legs: outbound flights on the outbound leg only, return flights on the return leg only.
    if (Array.isArray(data.flight_legs) && data.flight_legs.length === 2 && data.flight_flights && data.flight_legs[0].flight === data.flight_legs[1].flight) {
      const _list = String(data.flight_flights).split(',').map((s) => s.trim()).filter(Boolean);
      const _half = Math.ceil(_list.length / 2);
      const _out = _list.slice(0, _half).join(', '); const _ret = _list.slice(_half).join(', ');
      if (_out && _ret) { data.flight_legs[0].flight = _out; data.flight_legs[1].flight = _ret; data.flight_outbound_flights = _out; data.flight_return_flights = _ret; }
    }
    // Lead plan is always the cheapest real plan, VisitorSecure. Atlas America is a switch-up option only, never the recommended plan.
    if (data.recommended_plan === 'Atlas America') data.recommended_plan = 'VisitorSecure — the cheapest plan (lead cover)';
    if (!data.package_start_tier) data.package_start_tier = 'basic';
    if (!data.package_switch_up_plan) data.package_switch_up_plan = data.recommended_plan || '';
    if (!data.package_shape_note) data.package_shape_note = 'Start basic today. Switch to complete cover any day - you only pay the fuller cover for the days that remain.';
    if (!data.sponsor_name || !data.sponsor_email) return Response.json({ error: 'Sponsor name and email are required' }, { status: 400 });
    const record = await base44.asServiceRole.entities.VisitorCareIntake.create({ ...data, status: 'new' });
    // One ticket, many travelers: if this ticket names other family members whose intakes have no ticket yet, link the same shared ticket to them automatically (and fill a blank travel window from it) instead of asking them again. Matching is by the full name as written on the ticket.
    try {
      const passengers = Array.isArray(data.flight_passengers) ? data.flight_passengers.filter(Boolean) : [];
      const hasTicket = data.flight_ticket_file_url || data.flight_booking_reference;
      if (hasTicket && passengers.length) {
        const ticketPatch = { flight_ticket_file_url: data.flight_ticket_file_url || '', flight_booking_reference: data.flight_booking_reference || '', flight_airline: data.flight_airline || '', flight_route: data.flight_route || '', flight_passengers: passengers, flight_flights: data.flight_flights || '', flight_legs: Array.isArray(data.flight_legs) ? data.flight_legs : [] };
        for (const name of passengers) {
          for (const field of ['traveler1_name', 'traveler2_name']) {
            const matches = await base44.asServiceRole.entities.VisitorCareIntake.filter({ [field]: name });
            for (const m of matches || []) {
              if (m.id === record.id) continue;
              if (m.flight_ticket_file_url || m.flight_booking_reference) continue;
              const patch = { ...ticketPatch };
              if (!m.departure_date && data.departure_date) patch.departure_date = data.departure_date;
              if (!m.arrival_date && data.arrival_date) patch.arrival_date = data.arrival_date;
              await base44.asServiceRole.entities.VisitorCareIntake.update(m.id, patch);
            }
          }
        }
      }
    } catch (e) { console.error('Shared ticket auto-link failed:', e); }
    let notification_sent = false;
    try {
      const travelers = [1, 2].filter((n) => n === 1 || data.travelers_count === 2).map((n) => {
        const p = 'traveler' + n + '_';
        return '<li><strong>' + (data[p + 'name'] || 'Parent ' + n) + '</strong> — DOB: ' + (data[p + 'date_of_birth'] || 'not given') + ', passport: ' + (data[p + 'passport_number'] || 'not given') + ', expiry: ' + (data[p + 'passport_expiry_date'] || 'not given') + '</li>';
      }).join('');
      const html = '<h2>New Parents Visitor Care request</h2>' +
        '<p><strong>Sponsor:</strong> ' + data.sponsor_name + ' (' + data.sponsor_email + ', sign-in: ' + (data.signin_method || 'not recorded') + ')</p>' +
        '<p><strong>WhatsApp:</strong> sponsor ' + (data.whatsapp_number || 'not given') + (data.whatsapp_opt_in === true ? ' - opted in to WhatsApp messages about this stay' : ' - not opted in') + (data.traveler1_whatsapp_number ? '; traveler 1 ' + data.traveler1_whatsapp_number + (data.traveler1_whatsapp_opt_in === true ? ' (opted in)' : '') : '') + (data.traveler2_whatsapp_number ? '; traveler 2 ' + data.traveler2_whatsapp_number + (data.traveler2_whatsapp_opt_in === true ? ' (opted in)' : '') : '') + (data.traveler3_whatsapp_number ? '; traveler 3 ' + data.traveler3_whatsapp_number + (data.traveler3_whatsapp_opt_in === true ? ' (opted in)' : '') : '') + '</p>' +
        '<p><strong>Trip:</strong> arrival ' + (data.arrival_date || '') + ', ' + (data.stay_days || '') + ' days (' + (data.stay_months || '') + ' months), staying in ' + (data.stay_city || '') + ', ' + (data.stay_state || '') + '</p>' +
        '<p><strong>Flight ticket:</strong> ' + (data.flight_ticket_file_url ? 'uploaded' : 'not uploaded') + (data.flight_booking_reference ? ' — booking ' + data.flight_booking_reference : '') + (data.flight_airline ? ' (' + data.flight_airline + ')' : '') + ' — passengers on the ticket: ' + ((data.flight_passengers || []).join(', ') || 'not listed') + ' — route: ' + (data.flight_route || '') + '</p>' +
        '<p><strong>Travelers:</strong></p><ul>' + travelers + '</ul>' +
        '<p><strong>What they most need cover for:</strong> ' + (data.need_main || '') + ' ' + (data.need_main_other || '') + '</p>' +
        '<p><strong>Care they might need:</strong> ' + ((data.care_types || []).join(', ')) + '</p>' +
        '<p><strong>Doctor visits expected:</strong> ' + (data.doctor_visits_expected || '') + '</p>' +
        '<p><strong>Recommended plan:</strong> ' + (data.recommended_plan || '') + ' | <strong>Selected plan:</strong> ' + (data.selected_plan || '') + ' | <strong>Estimated total:</strong> $' + (data.estimated_total ?? '') + '</p>' +
        '<p><strong>MedRevolve telehealth visits for everyday care:</strong> ' + (data.telehealth_visits_included === true ? 'Yes' : data.telehealth_visits_included === false ? 'No' : 'Not answered') + ' — visits arranged through partner providers, subject to provider availability, priced by MedRevolve with the family quote (no visits price in this request).</p>' +
        '<p><strong>Bringing own medications from India:</strong> ' + (data.bringing_medications_from_india || 'Not answered') + '</p>' +
        '<p><strong>Which medications:</strong> ' + (data.medications_list || '—') + '</p>' +
        '<p><strong>Needs US refills or pharmacy help:</strong> ' + (data.needs_us_refills === true ? 'Yes' : 'No') + '</p>' +
        '<p><strong>Conditions to plan around:</strong> ' + ((data.conditions || []).join(', ') || 'None given') + ' ' + (data.conditions_other || '') + '</p>' +
        '<p><strong>Chosen path:</strong> ' + (data.chosen_path || '') + '</p>' +
        '<p><strong>What MedRevolve should handle:</strong> ' + ((data.help_with || []).join(', ') || 'Not chosen') + '</p>' +
        '<p><strong>MedRevolve programs they asked to hear more about:</strong> ' + ((data.programs_interest || []).join(', ') || 'None') + '</p>' +
        '<p>Record ID: ' + record.id + '. Please prepare their options for click-to-approve. Nothing has been purchased.</p>';
      await sendEmail(base44, { to: 'rned@medrevolve.com', subject: 'New Parents Visitor Care request — ' + data.sponsor_name, html });
      notification_sent = true;
    } catch (e) { console.error('Visitor Care notification failed:', e); }
    if (notification_sent) { try { await base44.asServiceRole.entities.VisitorCareIntake.update(record.id, { notification_sent: true }); } catch {} }
    return Response.json({ ok: true, id: record.id, notification_sent });
  } catch (e) { console.error(e); return Response.json({ error: e.message || 'Failed to submit Visitor Care request' }, { status: 500 }); }
});
