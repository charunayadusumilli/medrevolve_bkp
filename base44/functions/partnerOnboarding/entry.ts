import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

/**
 * Partner onboarding: application, agreements, credential documents and the workspace gate.
 *
 * Every write goes through this function. The applicant cannot set status, stage,
 * workspace_unlocked, verification or a signed agreement — only an admin review can.
 * The gate is recomputed server-side from stored records on every check.
 */

const DOC_KEYS = {
  medical_director: ['state_license', 'board_certification', 'dea_registration', 'malpractice_insurance', 'entity_documents', 'cv', 'w9'],
  provider: ['state_license', 'board_certification', 'dea_registration', 'malpractice_insurance', 'cv', 'w9'],
  pharmacy: ['pharmacy_license', 'npi_confirmation', 'dea_registration', 'liability_insurance', 'entity_documents', 'w9'],
  clinic: ['entity_documents', 'business_license', 'malpractice_insurance', 'w9'],
};

const REQUIRED_DOCS = {
  medical_director: ['state_license', 'board_certification', 'malpractice_insurance', 'entity_documents'],
  provider: ['state_license', 'malpractice_insurance'],
  pharmacy: ['pharmacy_license', 'liability_insurance'],
  clinic: ['entity_documents', 'business_license', 'malpractice_insurance'],
};

const AGREEMENTS = {
  medical_director: ['medical_director_agreement', 'baa'],
  provider: ['service_agreement', 'baa'],
  pharmacy: ['pharmacy_agreement', 'baa'],
  clinic: ['service_agreement', 'baa'],
};

const AGREEMENT_LABEL = {
  service_agreement: 'Service agreement',
  baa: 'Business associate agreement',
  medical_director_agreement: 'Medical director agreement',
  pharmacy_agreement: 'Pharmacy services agreement',
  clinic_agreement: 'Clinic agreement',
};

const DOC_LABEL = {
  state_license: 'State licence',
  board_certification: 'Board certification',
  dea_registration: 'DEA registration',
  malpractice_insurance: 'Malpractice insurance certificate',
  liability_insurance: 'Liability insurance certificate',
  entity_documents: 'Entity formation documents',
  business_license: 'Business licence',
  pharmacy_license: 'Pharmacy licence',
  npi_confirmation: 'NPI confirmation',
  cv: 'CV or resume',
  w9: 'W-9',
};

const APPLICANT_FIELDS = [
  'applicant_name', 'legal_entity_name', 'dba_name', 'entity_type', 'state_of_formation',
  'ein_last4', 'contact_phone', 'website', 'npi', 'licenses', 'states_serviced',
  'services', 'ownership', 'scope_acknowledged', 'progress_step',
];

const isExpired = (dateStr) => {
  if (!dateStr) return false;
  const t = new Date(dateStr).getTime();
  return Number.isFinite(t) && t < Date.now();
};

async function loadApplication(base44, id) {
  return await base44.asServiceRole.entities.PartnerApplication.get(id)
    .catch((e) => (e.status === 404 ? null : Promise.reject(e)));
}

/** Recompute stage, missing items and the unlock flag from stored records. */
async function evaluate(base44, app) {
  const [docPage, agrPage] = await Promise.all([
    base44.asServiceRole.entities.PartnerDocument.filter({ application_id: app.id }, { limit: 100 }),
    base44.asServiceRole.entities.PartnerAgreement.filter({ application_id: app.id }, { limit: 50 }),
  ]);
  const docs = docPage.items || [];
  const agreements = agrPage.items || [];
  const missing = [];
  const expired = [];

  for (const key of REQUIRED_DOCS[app.partner_role] || []) {
    const matches = docs.filter((d) => d.checklist_key === key).sort((a, b) => new Date(b.created_date) - new Date(a.created_date));
    const doc = matches[0];
    if (!doc) {
      missing.push(`${DOC_LABEL[key] || key} — not uploaded`);
      continue;
    }
    if (doc.status === 'expired' || isExpired(doc.expires_on)) {
      missing.push(`${DOC_LABEL[key] || key} — expired, re-upload required`);
      expired.push({ kind: 'document', label: DOC_LABEL[key] || key, date: doc.expires_on });
      continue;
    }
    if (doc.status === 'rejected') {
      missing.push(`${DOC_LABEL[key] || key} — rejected, re-upload required`);
      continue;
    }
    if (doc.status !== 'verified') missing.push(`${DOC_LABEL[key] || key} — awaiting review`);
  }

  for (const type of AGREEMENTS[app.partner_role] || []) {
    const agreement = agreements.find((a) => a.agreement_type === type);
    if (!agreement) {
      missing.push(`${AGREEMENT_LABEL[type]} — not on file`);
      continue;
    }
    if (agreement.status === 'expired' || isExpired(agreement.expires_on)) {
      missing.push(`${AGREEMENT_LABEL[type]} — expired, re-sign or re-upload`);
      expired.push({ kind: 'agreement', label: AGREEMENT_LABEL[type], date: agreement.expires_on });
      continue;
    }
    if (agreement.status !== 'verified') missing.push(`${AGREEMENT_LABEL[type]} — not verified`);
  }

  let stage = 'applied';
  if (app.status === 'declined') stage = 'declined';
  else if (app.status === 'needs_information') stage = 'needs_information';
  else if (app.status === 'approved' && missing.length === 0) stage = 'approved';
  else {
    const agreementsPending = (AGREEMENTS[app.partner_role] || []).some((t) => {
      const a = agreements.find((x) => x.agreement_type === t);
      return !a || (a.status !== 'verified' && a.status !== 'expired');
    });
    const docsPendingReview = docs.some((d) => d.status === 'pending_review');
    const baaPending = (AGREEMENTS[app.partner_role] || []).includes('baa') &&
      !agreements.some((a) => a.agreement_type === 'baa' && a.status === 'verified');
    if (agreementsPending) stage = 'agreement';
    else if (missing.some((m) => m.includes('not uploaded') || m.includes('re-upload'))) stage = 'documents';
    else if (docsPendingReview) stage = 'credentialing_review';
    else if (baaPending) stage = 'baa';
    else stage = 'credentialing_review';
  }

  const unlocked = app.status === 'approved' && missing.length === 0 && expired.length === 0;

  return { docs, agreements, missing, expired, stage, unlocked };
}

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json().catch(() => ({}));
    const action = body.action || 'gate';

    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Sign in to continue.' }, { status: 401 });

    // ── Applicant actions ──────────────────────────────────────────────────────
    if (['save', 'submit', 'gate', 'add_document', 'upload_agreement'].includes(action)) {
      let app = null;
      if (body.application_id) {
        app = await loadApplication(base44, body.application_id);
        if (!app || app.applicant_email !== user.email) {
          return Response.json({ error: 'Application not found.' }, { status: 404 });
        }
      } else {
        const page = await base44.asServiceRole.entities.PartnerApplication.filter(
          { applicant_email: user.email },
          { sort: '-created_date', limit: 1 },
        );
        app = (page.items || [])[0] || null;
      }

      if (action === 'save') {
        const patch = {};
        for (const key of APPLICANT_FIELDS) {
          if (body[key] !== undefined) patch[key] = body[key];
        }
        if (app && (app.status === 'approved' || app.status === 'declined')) {
          return Response.json({ error: 'This application is closed. Contact the partner team to reopen it.' }, { status: 409 });
        }
        if (!app) {
          if (!body.partner_role || !DOC_KEYS[body.partner_role]) {
            return Response.json({ error: 'Choose a partner track first.' }, { status: 400 });
          }
          app = await base44.asServiceRole.entities.PartnerApplication.create({
            applicant_email: user.email,
            partner_role: body.partner_role,
            status: 'draft',
            stage: 'applied',
            ...patch,
          });
        } else {
          app = await base44.asServiceRole.entities.PartnerApplication.update(app.id, patch);
        }
        const result = await evaluate(base44, app);
        return Response.json({ application: app, gate: result });
      }

      if (!app) return Response.json({ error: 'Start an application first.' }, { status: 404 });

      if (action === 'submit') {
        const required = ['legal_entity_name', 'contact_phone'];
        const absent = required.filter((f) => !app[f]);
        if (absent.length > 0) {
          return Response.json({
            error: `Still needed: ${absent.join(', ')}.`,
            code: 'INCOMPLETE',
            missing_fields: absent,
          }, { status: 422 });
        }
        if (!app.scope_acknowledged) {
          return Response.json({ error: 'Acknowledge the access conditions before submitting.', code: 'ACK_REQUIRED' }, { status: 422 });
        }
        const updated = await base44.asServiceRole.entities.PartnerApplication.update(app.id, {
          status: 'submitted',
          stage: 'agreement',
          submitted_at: new Date().toISOString(),
        });
        const result = await evaluate(base44, updated);
        return Response.json({ application: updated, gate: result });
      }

      if (action === 'add_document') {
        const key = body.checklist_key;
        if (!key || !(DOC_KEYS[app.partner_role] || []).includes(key)) {
          return Response.json({ error: 'Unknown checklist item for this track.' }, { status: 400 });
        }
        if (!body.file_uri) {
          return Response.json({ error: 'Upload a file first.' }, { status: 400 });
        }
        if (app.status === 'approved' || app.status === 'declined') {
          return Response.json({ error: 'This application is closed.' }, { status: 409 });
        }
        const page = await base44.asServiceRole.entities.PartnerDocument.filter(
          { application_id: app.id, checklist_key: key },
          { sort: '-created_date', limit: 1 },
        );
        const previous = (page.items || [])[0];
        await base44.asServiceRole.entities.PartnerDocument.create({
          application_id: app.id,
          applicant_email: user.email,
          partner_role: app.partner_role,
          checklist_key: key,
          label: DOC_LABEL[key] || key,
          filename: body.filename || '',
          file_uri: body.file_uri,
          expires_on: body.expires_on || undefined,
          status: 'pending_review',
          replaces_document_id: previous?.id,
        });
        const refreshed = await loadApplication(base44, app.id);
        const result = await evaluate(base44, refreshed);
        const updated = await base44.asServiceRole.entities.PartnerApplication.update(app.id, {
          stage: result.stage,
          missing_items: result.missing,
          workspace_unlocked: result.unlocked,
        });
        return Response.json({ application: updated, gate: result });
      }

      if (action === 'upload_agreement') {
        const type = body.agreement_type;
        if (!type || !(AGREEMENTS[app.partner_role] || []).includes(type)) {
          return Response.json({ error: 'Unknown agreement for this track.' }, { status: 400 });
        }
        if (!body.file_uri) return Response.json({ error: 'Upload the signed copy first.' }, { status: 400 });
        const page = await base44.asServiceRole.entities.PartnerAgreement.filter(
          { application_id: app.id, agreement_type: type },
          { limit: 1 },
        );
        const existing = (page.items || [])[0];
        const payload = {
          application_id: app.id,
          applicant_email: user.email,
          agreement_type: type,
          status: 'submitted',
          verification_method: 'none',
          file_uri: body.file_uri,
          note: 'Signed copy uploaded by the applicant for manual review.',
        };
        if (existing) await base44.asServiceRole.entities.PartnerAgreement.update(existing.id, payload);
        else await base44.asServiceRole.entities.PartnerAgreement.create(payload);
        const refreshed = await loadApplication(base44, app.id);
        const result = await evaluate(base44, refreshed);
        return Response.json({ application: refreshed, gate: result });
      }

      // gate
      const result = await evaluate(base44, app);
      if (app.stage !== result.stage || app.workspace_unlocked !== result.unlocked) {
        await base44.asServiceRole.entities.PartnerApplication.update(app.id, {
          stage: result.stage,
          missing_items: result.missing,
          workspace_unlocked: result.unlocked,
        });
      }
      return Response.json({
        application: app,
        gate: result,
        signed_in_as: user.email,
      });
    }

    // ── Admin actions ──────────────────────────────────────────────────────────
    if (user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });

    if (action === 'verify_document') {
      const doc = await base44.asServiceRole.entities.PartnerDocument.get(body.document_id)
        .catch((e) => (e.status === 404 ? null : Promise.reject(e)));
      if (!doc) return Response.json({ error: 'Document not found.' }, { status: 404 });
      if (!['verified', 'rejected', 'expired'].includes(body.status)) {
        return Response.json({ error: 'Unknown review status.' }, { status: 400 });
      }
      await base44.asServiceRole.entities.PartnerDocument.update(doc.id, {
        status: body.status,
        review_note: body.review_note || '',
        verified_by: user.email,
        verified_at: new Date().toISOString(),
      });
      const app = await loadApplication(base44, doc.application_id);
      if (!app) return Response.json({ verified: true });
      const result = await evaluate(base44, app);
      const updated = await base44.asServiceRole.entities.PartnerApplication.update(app.id, {
        stage: result.stage,
        missing_items: result.missing,
        workspace_unlocked: result.unlocked,
      });
      return Response.json({ application: updated, gate: result });
    }

    if (action === 'verify_agreement') {
      const app = await loadApplication(base44, body.application_id);
      if (!app) return Response.json({ error: 'Application not found.' }, { status: 404 });
      const type = body.agreement_type;
      if (!type) return Response.json({ error: 'agreement_type is required.' }, { status: 400 });

      // An agreement is only ever verified from a real signing event or a reviewed signed copy.
      const method = body.verification_method;
      if (method !== 'esign_webhook' && method !== 'admin_verified_upload') {
        return Response.json({
          error: 'An agreement can only be verified from an e-sign event or an admin-verified signed document.',
          code: 'VERIFICATION_REQUIRED',
        }, { status: 422 });
      }
      if (method === 'esign_webhook' && !body.signing_reference) {
        return Response.json({ error: 'A signing reference is required for an e-sign verification.' }, { status: 422 });
      }
      if (method === 'admin_verified_upload' && !body.file_uri) {
        return Response.json({ error: 'Attach the countersigned document being verified.' }, { status: 422 });
      }

      const page = await base44.asServiceRole.entities.PartnerAgreement.filter(
        { application_id: app.id, agreement_type: type },
        { limit: 1 },
      );
      const existing = (page.items || [])[0];
      const payload = {
        application_id: app.id,
        applicant_email: app.applicant_email,
        agreement_type: type,
        status: body.status === 'expired' ? 'expired' : 'verified',
        verification_method: method,
        signing_reference: body.signing_reference || existing?.signing_reference || '',
        file_uri: body.file_uri || existing?.file_uri || undefined,
        signed_at: body.signed_at || existing?.signed_at || new Date().toISOString(),
        expires_on: body.expires_on || existing?.expires_on || undefined,
        verified_by: user.email,
        verified_at: new Date().toISOString(),
        note: body.note || existing?.note || '',
      };
      if (existing) await base44.asServiceRole.entities.PartnerAgreement.update(existing.id, payload);
      else await base44.asServiceRole.entities.PartnerAgreement.create(payload);

      const result = await evaluate(base44, app);
      const updated = await base44.asServiceRole.entities.PartnerApplication.update(app.id, {
        stage: result.stage,
        missing_items: result.missing,
        workspace_unlocked: result.unlocked,
      });
      return Response.json({ application: updated, gate: result });
    }

    if (action === 'decide') {
      const app = await loadApplication(base44, body.application_id);
      if (!app) return Response.json({ error: 'Application not found.' }, { status: 404 });
      if (!['approved', 'declined', 'needs_information', 'in_review'].includes(body.decision)) {
        return Response.json({ error: 'Unknown decision.' }, { status: 400 });
      }
      const result = await evaluate(base44, app);
      if (body.decision === 'approved' && !result.unlocked) {
        return Response.json({
          error: 'Cannot approve yet. Agreements, documents or the BAA are still open.',
          code: 'GATE_NOT_MET',
          missing: result.missing,
        }, { status: 422 });
      }
      const updated = await base44.asServiceRole.entities.PartnerApplication.update(app.id, {
        status: body.decision === 'in_review' ? 'in_review' : body.decision,
        stage: body.decision === 'approved' ? 'approved' : result.stage,
        decision_reason: body.reason || '',
        decided_by: user.email,
        decided_at: new Date().toISOString(),
        admin_notes: body.admin_notes ?? app.admin_notes,
        missing_items: result.missing,
        workspace_unlocked: body.decision === 'approved' && result.unlocked,
      });
      return Response.json({ application: updated, gate: result });
    }

    if (action === 'recheck_expiry') {
      const [docPage, agrPage] = await Promise.all([
        base44.asServiceRole.entities.PartnerDocument.list({ sort: '-created_date', limit: 200 }),
        base44.asServiceRole.entities.PartnerAgreement.list({ sort: '-created_date', limit: 200 }),
      ]);
      let documentsExpired = 0;
      let agreementsExpired = 0;
      for (const doc of docPage.items || []) {
        if (doc.status !== 'expired' && isExpired(doc.expires_on)) {
          await base44.asServiceRole.entities.PartnerDocument.update(doc.id, { status: 'expired' });
          documentsExpired += 1;
        }
      }
      for (const agreement of agrPage.items || []) {
        if (agreement.status !== 'expired' && isExpired(agreement.expires_on)) {
          await base44.asServiceRole.entities.PartnerAgreement.update(agreement.id, { status: 'expired' });
          agreementsExpired += 1;
        }
      }
      const apps = await base44.asServiceRole.entities.PartnerApplication.list({ sort: '-created_date', limit: 100 });
      let relocked = 0;
      for (const app of apps.items || []) {
        const result = await evaluate(base44, app);
        if (app.workspace_unlocked && !result.unlocked) relocked += 1;
        if (app.stage !== result.stage || app.workspace_unlocked !== result.unlocked) {
          await base44.asServiceRole.entities.PartnerApplication.update(app.id, {
            stage: result.stage,
            missing_items: result.missing,
            workspace_unlocked: result.unlocked,
            status: app.status === 'approved' && !result.unlocked ? 'needs_information' : app.status,
          });
        }
      }
      return Response.json({ documents_expired: documentsExpired, agreements_expired: agreementsExpired, workspaces_relocked: relocked });
    }

    return Response.json({ error: 'Unknown action.' }, { status: 400 });
  } catch (error) {
    console.error('partnerOnboarding error', error?.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
});