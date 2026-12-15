import { createClientFromRequest } from 'npm:@base44/sdk@0.8.20';

// Public: returns one agreement for the signing page, found by its unguessable token.
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const { token } = await req.json();
    if (!token || String(token).length < 20) return Response.json({ error: 'Invalid link' }, { status: 400 });

    const found = await base44.asServiceRole.entities.Agreement.filter({ sign_token: token });
    const a = (found?.items ?? found ?? [])[0];
    if (!a || a.status === 'void' || a.status === 'draft') return Response.json({ error: 'This link is not active' }, { status: 404 });

    if (a.status === 'sent') {
      await base44.asServiceRole.entities.Agreement.update(a.id, { status: 'viewed', viewed_at: new Date().toISOString() });
    }

    return Response.json({
      title: a.title,
      party_name: a.party_name,
      body: a.body,
      version: a.version,
      status: a.status === 'sent' ? 'viewed' : a.status,
      signed_at: a.signed_at || null,
      signer_name: a.signer_name || null,
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});
