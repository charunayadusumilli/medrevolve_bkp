import { createClientFromRequest } from 'npm:@base44/sdk@0.8.20';

// Qualiphy patient consultation webhook.
// Events: consultation complete (approve / reject / defer), prescription confirmed,
// prescription tracking. Only a non-clinical status is written to PatientIntake.
const STATUSES = ['approved', 'rejected', 'deferred', 'rx_confirmed', 'shipped'];

function parseAdditional(raw) {
  if (!raw) return {};
  if (typeof raw === 'object') return raw;
  try {
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

function resolveStatus(payload) {
  const text = [
    payload.status,
    payload.exam_status,
    payload.decision,
    payload.event,
    payload.event_type,
    payload.type,
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

  if (!text) return null;
  if (/reject|declin|not.?approved/.test(text)) return 'rejected';
  if (/defer|hold|needs?.?(more|review)/.test(text)) return 'deferred';
  if (/ship|track/.test(text)) return 'shipped';
  if (/rx|prescription/.test(text) && /confirm/.test(text)) return 'rx_confirmed';
  if (/approv|complete|pass|done/.test(text)) return 'approved';
  return null;
}

async function findIntake(base44, { intakeId, patientExamId, meetingUuid }) {
  const entities = base44.asServiceRole.entities.PatientIntake;

  if (intakeId) {
    try {
      const record = await entities.get(intakeId);
      if (record) return record;
    } catch {
      // fall through to the identifiers below
    }
  }
  if (patientExamId) {
    const matches = await entities.filter({ qualiphy_patient_exam_id: patientExamId });
    if (matches?.length) return matches[0];
  }
  if (meetingUuid) {
    const matches = await entities.filter({ qualiphy_meeting_uuid: meetingUuid });
    if (matches?.length) return matches[0];
  }
  return null;
}

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);

    const expectedToken = Deno.env.get('QUALIPHY_WEBHOOK_TOKEN');
    if (expectedToken) {
      const url = new URL(req.url);
      if (url.searchParams.get('token') !== expectedToken) {
        console.warn('Qualiphy webhook rejected: bad token');
        return Response.json({ error: 'Invalid webhook token' }, { status: 401 });
      }
    }

    const payload = await req.json().catch(() => ({}));
    const additional = parseAdditional(payload.additional_data ?? payload.additionalData);

    const intakeId = additional.patient_intake_id || payload.patient_intake_id || null;
    const patientExamId = payload.patient_exam_id ? String(payload.patient_exam_id) : null;
    const meetingUuid = payload.meeting_uuid || payload.meetingUuid || null;
    const trackingNumber = payload.tracking_number || payload.trackingNumber || null;
    const nextStatus = resolveStatus(payload);

    const intake = await findIntake(base44, { intakeId, patientExamId, meetingUuid });

    if (intake) {
      const update: Record<string, unknown> = {};
      if (nextStatus && STATUSES.includes(nextStatus) && intake.qualiphy_status !== nextStatus) {
        update.qualiphy_status = nextStatus;
      }
      if (trackingNumber && intake.qualiphy_tracking_number !== trackingNumber) {
        update.qualiphy_tracking_number = trackingNumber;
      }
      if (!patientExamId && !intake.qualiphy_patient_exam_id && payload.patient_exam_id) {
        update.qualiphy_patient_exam_id = patientExamId;
      }
      if (!meetingUuid && !intake.qualiphy_meeting_uuid && payload.meeting_uuid) {
        update.qualiphy_meeting_uuid = meetingUuid;
      }

      if (!Object.keys(update).length) {
        console.log('Qualiphy webhook: nothing to change for intake', intake.id);
        return Response.json({ success: true, handled: 'patient', changed: false });
      }

      await base44.asServiceRole.entities.PatientIntake.update(intake.id, update);
      console.log('Qualiphy webhook updated intake', intake.id, JSON.stringify(update));
      return Response.json({ success: true, handled: 'patient', changed: true, status: update.qualiphy_status || intake.qualiphy_status });
    }

    // Legacy provider qualification events still arrive with a provider email.
    const providerEmail = payload.provider_email || payload.email;
    if (providerEmail) {
      const providers = await base44.asServiceRole.entities.ProviderIntake.filter({ email: providerEmail });
      const provider = providers?.[0];
      if (provider) {
        const score = Number(payload.score ?? payload.exam_score ?? 0);
        const passed = payload.passed === true || (Number.isFinite(score) && score >= 70);
        await base44.asServiceRole.entities.ProviderIntake.update(provider.id, {
          status: passed ? 'under_review' : 'pending',
          qualiphy_score: Number.isFinite(score) ? score : null,
          qualiphy_passed: passed,
          qualiphy_completed_at: new Date().toISOString(),
        });
        console.log('Qualiphy webhook updated legacy provider intake', provider.id);
        return Response.json({ success: true, handled: 'provider_legacy' });
      }
    }

    console.log('Qualiphy webhook: no matching record', JSON.stringify({ intakeId, patientExamId, meetingUuid, nextStatus }));
    return Response.json({ success: true, handled: 'none' });
  } catch (error) {
    console.error('qualiphyWebhook error:', error?.message || error);
    return Response.json({ error: 'Webhook processing failed' }, { status: 500 });
  }
});