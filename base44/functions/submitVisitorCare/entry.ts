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
    if (!data.sponsor_name || !data.sponsor_email) return Response.json({ error: 'Sponsor name and email are required' }, { status: 400 });
    const record = await base44.asServiceRole.entities.VisitorCareIntake.create({ ...data, status: 'new' });
    let notification_sent = false;
    try {
      const travelers = [1, 2].filter((n) => n === 1 || data.travelers_count === 2).map((n) => {
        const p = 'traveler' + n + '_';
        return '<li><strong>' + (data[p + 'name'] || 'Parent ' + n) + '</strong> — DOB: ' + (data[p + 'date_of_birth'] || 'not given') + ', passport: ' + (data[p + 'passport_number'] || 'not given') + ', expiry: ' + (data[p + 'passport_expiry_date'] || 'not given') + '</li>';
      }).join('');
      const html = '<h2>New Parents Visitor Care request</h2>' +
        '<p><strong>Sponsor:</strong> ' + data.sponsor_name + ' (' + data.sponsor_email + ', sign-in: ' + (data.signin_method || 'not recorded') + ')</p>' +
        '<p><strong>Trip:</strong> arrival ' + (data.arrival_date || '') + ', ' + (data.stay_days || '') + ' days (' + (data.stay_months || '') + ' months), staying in ' + (data.stay_city || '') + ', ' + (data.stay_state || '') + '</p>' +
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
