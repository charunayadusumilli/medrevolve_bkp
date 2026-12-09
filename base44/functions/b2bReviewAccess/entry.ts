import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

// Admin only. Approves, declines, suspends or reopens a B2B access request,
// and keeps the requesting account's locked b2b_access field in step.

const DECISIONS: Record<string, { status: string; access: string }> = {
  approve: { status: 'approved', access: 'approved' },
  decline: { status: 'declined', access: 'none' },
  suspend: { status: 'suspended', access: 'suspended' },
  reopen: { status: 'reviewing', access: 'none' },
};

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user || user.role !== 'admin') {
      return Response.json({ error: 'Admin access required' }, { status: 403 });
    }

    const body = await req.json().catch(() => ({}));
    const applicationId = String(body.application_id || '').trim();
    const decision = DECISIONS[String(body.decision || '')];
    const note = typeof body.note === 'string' ? body.note.slice(0, 2000) : undefined;

    if (!applicationId || !decision) {
      return Response.json({ error: 'application_id and a valid decision are required' }, { status: 400 });
    }

    const svc = base44.asServiceRole.entities;
    const found = await svc.RUOWholesaleApplication.filter({ id: applicationId });
    const app = found[0];
    if (!app) {
      return Response.json({ error: 'Request not found' }, { status: 404 });
    }

    const update: Record<string, unknown> = {
      status: decision.status,
      reviewed_at: new Date().toISOString(),
      reviewed_by: user.email,
    };
    if (note !== undefined) update.notes = note;
    const saved = await svc.RUOWholesaleApplication.update(applicationId, update);

    // Find the account that asked: the signed-in requester first, then the contact email.
    const emails = [app.user_email, app.email].filter(Boolean).map((e: string) => e.toLowerCase());
    let account = null;
    for (const email of emails) {
      const users = await svc.User.filter({ email });
      if (users.length) {
        account = users[0];
        break;
      }
    }

    let accountUpdated = false;
    if (account) {
      await svc.User.update(account.id, {
        b2b_access: decision.access,
        b2b_application_id: decision.access === 'none' ? '' : applicationId,
      });
      accountUpdated = true;
    }

    return Response.json({
      ok: true,
      application: saved,
      account_updated: accountUpdated,
      // When no account exists yet, access is granted the first time that email signs in (b2bMyAccess).
      account_pending_signup: !account && decision.access === 'approved',
    });
  } catch (error) {
    console.error('b2bReviewAccess error:', error);
    return Response.json({ error: 'Could not save the decision' }, { status: 500 });
  }
});
