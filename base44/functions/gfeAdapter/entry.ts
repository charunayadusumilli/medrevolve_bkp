import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

/**
 * gfeAdapter — good-faith exam (GFE) integration adapter.
 *
 * Vendors in play: SpaKinect, GoodFaithExams, GFEase. None are contracted yet.
 * With no credentials this function never fakes an exam: it parks the patient in
 * the intake / waitlist state and reports pending_credentials.
 *
 * POST { action: 'status' }                      → is a vendor configured?
 * POST { action: 'create', state, intake_reference, patient_* }  → submit an exam order
 * POST { action: 'webhook' }  (vendor callback)  → map the vendor result onto RxApproval
 */

const VENDORS = ['spakinect', 'goodfaithexams', 'gfease'];

// Fields every vendor result is mapped onto, whatever shape they send back.
const ORDER_RETURN_FIELDS = [
  'gfe_reference',
  'exam_status',
  'exam_completed_at',
  'provider_name',
  'provider_npi',
  'notes_url',
];

function config() {
  const vendor = (Deno.env.get('GFE_VENDOR') || '').toLowerCase();
  const apiKey = Deno.env.get('GFE_API_KEY') || '';
  const baseUrl = Deno.env.get('GFE_BASE_URL') || '';
  const configured = VENDORS.includes(vendor) && Boolean(apiKey && baseUrl);
  return { vendor: VENDORS.includes(vendor) ? vendor : null, apiKey, baseUrl, configured };
}

function clean(v, max = 300) {
  return typeof v === 'string' ? v.trim().slice(0, max) : '';
}

Deno.serve(async (req) => {
  if (req.method !== 'POST') return Response.json({ error: 'Method not allowed' }, { status: 405 });

  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json().catch(() => ({}));
    const action = clean(body.action, 20) || 'status';
    const cfg = config();

    // ── Vendor callback ──────────────────────────────────────────────────────
    if (action === 'webhook') {
      const secret = Deno.env.get('GFE_WEBHOOK_SECRET') || '';
      const url = new URL(req.url);
      const supplied = url.searchParams.get('token') || req.headers.get('x-gfe-signature') || '';
      if (!secret || supplied !== secret) {
        return Response.json({ error: 'Invalid signature' }, { status: 401 });
      }

      const reference = clean(body.gfe_reference || body.reference || body.order_id, 120);
      if (!reference) return Response.json({ error: 'gfe_reference is required' }, { status: 400 });

      const { items } = await base44.asServiceRole.entities.RxApproval.filter(
        { gfe_reference: reference },
        { limit: 1 },
      );
      const approval = items[0];
      if (!approval) return Response.json({ error: 'No matching case' }, { status: 404 });

      const rawStatus = String(body.exam_status || body.status || '').toLowerCase();
      const completed = ['complete', 'completed', 'signed', 'finished'].includes(rawStatus);
      const patch = {
        gfe_vendor: cfg.vendor || approval.gfe_vendor,
        gfe_reference: reference,
        audit_note: `GFE callback ${rawStatus || 'unknown'} at ${new Date().toISOString()}`,
      };
      if (completed) {
        patch.status = 'in_review';
        patch.gfe_completed_at = body.exam_completed_at || new Date().toISOString();
        if (body.provider_name) patch.prescriber_name = clean(body.provider_name, 120);
        if (body.provider_npi) patch.prescriber_npi = clean(body.provider_npi, 20);
      }
      await base44.asServiceRole.entities.RxApproval.update(approval.id, patch);

      return Response.json({ received: true, approval_id: approval.id, status: patch.status || approval.status });
    }

    // ── Everything else needs a signed-in account ────────────────────────────
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    if (action === 'status') {
      return Response.json({
        configured: cfg.configured,
        vendor: cfg.vendor,
        status: cfg.configured ? 'ready' : 'pending_credentials',
        return_fields: ORDER_RETURN_FIELDS,
      });
    }

    if (action !== 'create') return Response.json({ error: 'Unknown action' }, { status: 400 });

    const state = clean(body.state, 2).toUpperCase();
    if (!/^[A-Z]{2}$/.test(state)) {
      return Response.json({ error: 'A two-letter state is required' }, { status: 400 });
    }

    // One open case per patient at a time.
    const { items: open } = await base44.asServiceRole.entities.RxApproval.filter(
      { patient_email: user.email, status: { $in: ['pending_gfe', 'gfe_complete', 'in_review'] } },
      { limit: 1 },
    );
    if (open.length) {
      return Response.json({
        approval_id: open[0].id,
        status: open[0].status,
        configured: cfg.configured,
        reused: true,
      });
    }

    const record = await base44.asServiceRole.entities.RxApproval.create({
      patient_email: user.email,
      patient_name: clean(body.patient_name || user.full_name, 120),
      status: 'pending_gfe',
      state,
      gfe_vendor: cfg.vendor || undefined,
      intake_reference: clean(body.intake_reference, 120) || undefined,
      audit_note: `GFE case opened ${new Date().toISOString()}`,
    });

    if (!cfg.configured) {
      return Response.json({
        approval_id: record.id,
        status: 'pending_gfe',
        configured: false,
        vendor_status: 'pending_credentials',
        message:
          'Your intake is saved. A clinician review opens as soon as our exam and prescriber partners are active in your state — you are on the waitlist until then.',
      });
    }

    const res = await fetch(`${cfg.baseUrl.replace(/\/$/, '')}/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${cfg.apiKey}` },
      signal: AbortSignal.timeout(15000),
      body: JSON.stringify({
        external_id: record.id,
        patient: {
          name: record.patient_name,
          email: record.patient_email,
        },
        state,
        intake_reference: record.intake_reference || null,
        callback_url: `${new URL(req.url).origin}/functions/gfeAdapter?token=`,
      }),
    });

    if (!res.ok) {
      const detail = await res.text().catch(() => '');
      console.error(`gfeAdapter: vendor ${cfg.vendor} rejected order ${record.id} (${res.status}) ${detail.slice(0, 300)}`);
      await base44.asServiceRole.entities.RxApproval.update(record.id, {
        audit_note: `Vendor rejected order at ${new Date().toISOString()} (${res.status})`,
      });
      return Response.json({
        approval_id: record.id,
        status: 'pending_gfe',
        configured: true,
        vendor_status: 'error',
        message: 'We could not reach the exam provider. Your intake is saved and our team will follow up.',
      }, { status: 502 });
    }

    const data = await res.json().catch(() => ({}));
    const reference = clean(data.gfe_reference || data.reference || data.order_id, 120);
    if (reference) {
      await base44.asServiceRole.entities.RxApproval.update(record.id, {
        gfe_reference: reference,
        audit_note: `Exam order submitted at ${new Date().toISOString()}`,
      });
    }

    return Response.json({
      approval_id: record.id,
      status: 'pending_gfe',
      configured: true,
      vendor_status: 'submitted',
      gfe_reference: reference || null,
    });
  } catch (error) {
    console.error('gfeAdapter error:', error?.message || error);
    return Response.json({ error: 'The exam step is unavailable right now.' }, { status: 500 });
  }
});