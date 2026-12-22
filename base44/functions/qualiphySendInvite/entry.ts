import { createClientFromRequest } from 'npm:@base44/sdk@0.8.20';

// Qualiphy patient consultation invite (POST /api/exam_invite).
// test_mode (default true) forces Qualiphy's free test exam 5359, the TE test
// state and Test/Approve names so no live provider is paged and nothing is charged.
const TEST_EXAM_ID = 5359;
const DEFAULT_WEBHOOK_URL = 'https://medi-revolve-care.base44.app/functions/qualiphyWebhook';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json().catch(() => ({}));

    const apiKey = Deno.env.get('QUALIPHY_API_KEY');
    if (!apiKey) {
      console.error('QUALIPHY_API_KEY is not set');
      return Response.json({ error: 'Consultations are not configured yet.' }, { status: 500 });
    }

    const {
      first_name,
      last_name,
      email,
      dob,
      phone_number,
      tele_state,
      state,
      address_line_1,
      city,
      zip_code,
      exams,
      consult_mode,
      patient_intake_id,
      order_reference,
      quoted_amount_usd,
      webhook_url,
      test_mode,
    } = body || {};

    if (!email) {
      return Response.json({ error: 'A patient email is required.' }, { status: 400 });
    }

    // Provider qualification invites are retired: this endpoint now creates patient
    // consultations only, so a legacy provider call never spins up a patient visit.
    const isLegacyProviderCall =
      !patient_intake_id && !first_name && !last_name && !tele_state && !state && Boolean(body?.name);
    if (isLegacyProviderCall) {
      return Response.json(
        { error: 'Provider qualification invites are no longer issued through this endpoint.' },
        { status: 400 }
      );
    }

    const isTest = test_mode !== false;
    const consultMode = consult_mode === 'async' ? 'async' : 'sync';
    const requestedExams = Array.isArray(exams)
      ? exams.map((value) => Number(value)).filter((value) => Number.isFinite(value))
      : [];
    const examIds = isTest ? [TEST_EXAM_ID] : requestedExams;

    if (!examIds.length) {
      return Response.json({ error: 'Select the consultation the patient needs.' }, { status: 400 });
    }

    const payload: Record<string, unknown> = {
      api_key: apiKey,
      first_name: isTest ? 'Test' : (first_name || ''),
      last_name: isTest ? 'Approve' : (last_name || ''),
      email,
      dob: isTest ? '1990-01-01' : dob,
      phone_number: isTest ? '5555555555' : phone_number,
      state: isTest ? 'TE' : (state || tele_state),
      tele_state: isTest ? 'TE' : (tele_state || state),
      city: isTest ? 'Test City' : city,
      zip_code: isTest ? '00000' : zip_code,
      address_line_1: isTest ? '1 Test Street' : address_line_1,
      exams: examIds,
      consult_mode: consultMode,
      // The visit points at the priced intake record: the order reference and the
      // catalog amount travel here, server-side, never in a URL. No PHI.
      additional_data: JSON.stringify({
        patient_intake_id: patient_intake_id || null,
        order_reference: order_reference || null,
        quoted_amount_usd:
          Number.isFinite(Number(quoted_amount_usd)) && Number(quoted_amount_usd) > 0
            ? Number(quoted_amount_usd)
            : null,
        consult_mode: consultMode,
        brand: 'MedRevolve',
      }),
      redirect_approve: 'https://medrevolve.com/QualiphyConsult?outcome=approved',
      redirect_reject: 'https://medrevolve.com/QualiphyConsult?outcome=rejected',
      redirect_missed: 'https://medrevolve.com/QualiphyConsult?outcome=missed',
      webhook_url: webhook_url || DEFAULT_WEBHOOK_URL,
    };

    const response = await fetch('https://api.qualiphy.me/api/exam_invite', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      console.error('Qualiphy exam_invite failed:', response.status, JSON.stringify(data));
      return Response.json(
        { error: data?.message || data?.error || 'Qualiphy could not create the consultation.' },
        { status: 502 }
      );
    }

    const patientExams = Array.isArray(data.patient_exams) ? data.patient_exams : [];
    const meetingUrl = data.meeting_url || data.meetingUrl || null;
    const meetingUuid = data.meeting_uuid || data.meetingUuid || null;

    if (patient_intake_id) {
      const update: Record<string, unknown> = {
        consult_mode: consultMode,
        test_mode: isTest,
        qualiphy_status: 'invited',
      };
      if (meetingUrl) update.qualiphy_meeting_url = meetingUrl;
      if (meetingUuid) update.qualiphy_meeting_uuid = meetingUuid;
      if (patientExams[0]?.patient_exam_id) {
        update.qualiphy_patient_exam_id = String(patientExams[0].patient_exam_id);
      }
      if (requestedExams.length) update.selected_exam_ids = isTest ? [TEST_EXAM_ID] : requestedExams;
      if (order_reference) update.order_reference = String(order_reference).slice(0, 40);
      if (Number.isFinite(Number(quoted_amount_usd)) && Number(quoted_amount_usd) > 0) {
        update.quoted_amount_usd = Number(quoted_amount_usd);
      }

      try {
        await base44.asServiceRole.entities.PatientIntake.update(patient_intake_id, update);
      } catch (updateError) {
        console.error('PatientIntake update failed:', updateError?.message || updateError);
      }
    }

    return Response.json({
      success: true,
      meeting_url: meetingUrl,
      meeting_uuid: meetingUuid,
      patient_exams: patientExams,
      consult_mode: consultMode,
      test_mode: isTest,
    });
  } catch (error) {
    console.error('qualiphySendInvite error:', error?.message || error);
    return Response.json({ error: 'Could not create the consultation.' }, { status: 500 });
  }
});