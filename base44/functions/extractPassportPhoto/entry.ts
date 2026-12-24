import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json().catch(() => ({}));
    const file_url = typeof body.file_url === 'string' ? body.file_url.trim() : '';
    if (!file_url) return Response.json({ error: 'A passport photo file_url is required' }, { status: 400 });
    const result = await base44.integrations.Core.InvokeLLM({ prompt: 'Read this passport photo page. Extract name, date of birth, passport number, nationality, passport expiry date and passport issue date. Return only JSON. Use empty strings for anything unclear. Dates must be YYYY-MM-DD. Nationality is the 3-letter code if shown.', file_urls: [file_url], response_json_schema: { type: 'object', properties: { name: { type: 'string' }, date_of_birth: { type: 'string' }, passport_number: { type: 'string' }, nationality: { type: 'string' }, passport_expiry_date: { type: 'string' }, passport_issue_date: { type: 'string' }, unclear_fields: { type: 'array', items: { type: 'string' } } } } });
    const out = result || {};
    const extracted = { name: out.name || '', date_of_birth: out.date_of_birth || '', passport_number: (out.passport_number || '').replace(/ /g, ''), nationality: out.nationality || '', passport_expiry_date: out.passport_expiry_date || '', passport_issue_date: out.passport_issue_date || '' };
    const unclear = Array.isArray(out.unclear_fields) ? out.unclear_fields : [];
    return Response.json({ ok: true, extracted, unclear_fields: unclear });
  } catch (e) { return Response.json({ error: e.message || 'Could not read the passport photo' }, { status: 500 }); }
});
