import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

// Admins may act on any record; other users only on a record that belongs to them.
async function ownsRecord(base44, record, user) {
  const email = String(user.email || '').toLowerCase();
  if (!email) return false;
  if (record.partner_type === 'creator') return String(record.partner_id).toLowerCase() === email;
  const sources = {
    partner: ['Partner', 'email'],
    pharmacy: ['PharmacyContract', 'contact_email'],
    provider: ['ProviderContract', 'contact_email'],
  };
  const source = sources[record.partner_type];
  if (!source) return false;
  const [entity, field] = source;
  const owner = await base44.asServiceRole.entities[entity].get(record.partner_id).catch(() => null);
  return String(owner?.[field] || '').toLowerCase() === email;
}

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch(() => null);
    if (!user) {
      return Response.json({ error: 'Sign in required' }, { status: 401 });
    }
    const { compliance_id, document_type, file_url, expiry_date } = await req.json();

    if (!compliance_id || !document_type || !file_url) {
      return Response.json({ 
        error: 'compliance_id, document_type, and file_url required' 
      }, { status: 400 });
    }

    // Get compliance record
    const record = await base44.asServiceRole.entities.ComplianceRecord.get(compliance_id);
    if (!record) {
      return Response.json({ error: 'Compliance record not found' }, { status: 404 });
    }
    if (user.role !== 'admin' && !(await ownsRecord(base44, record, user))) {
      return Response.json({ error: 'Not allowed for this record' }, { status: 403 });
    }

    // Update the document status
    const updatedDocs = (record.documents_required || []).map(doc => {
      if (doc.document_type === document_type) {
        return {
          ...doc,
          status: 'submitted',
          file_url,
          expiry_date: expiry_date || doc.expiry_date
        };
      }
      return doc;
    });

    const updated = await base44.asServiceRole.entities.ComplianceRecord.update(compliance_id, {
      documents_required: updatedDocs
    });

    return Response.json({
      success: true,
      compliance_record: updated,
      message: `Document "${document_type}" submitted successfully`
    });

  } catch (error) {
    console.error('Upload compliance document error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});