import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

// Returns the signed-in account's B2B access, and syncs the locked b2b_access
// field from the newest decided request for that email. Access only ever comes
// from a request that an admin set to approved.

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) {
      return Response.json({ signed_in: false, access: 'none' }, { status: 200 });
    }

    const svc = base44.asServiceRole.entities;
    const email = String(user.email || '').toLowerCase();

    const byUser = await svc.RUOWholesaleApplication.filter({ user_email: email }, '-updated_date', 20);
    const byContact = await svc.RUOWholesaleApplication.filter({ email }, '-updated_date', 20);
    const seen = new Set();
    const apps = [...byUser, ...byContact]
      .filter((a: any) => (seen.has(a.id) ? false : (seen.add(a.id), true)))
      .sort((a: any, b: any) => String(b.updated_date).localeCompare(String(a.updated_date)));

    const approved = apps.find((a: any) => a.status === 'approved');
    const suspended = apps.find((a: any) => a.status === 'suspended');

    let access = 'none';
    let applicationId = '';
    if (approved) {
      access = 'approved';
      applicationId = approved.id;
    } else if (suspended) {
      access = 'suspended';
      applicationId = suspended.id;
    }

    if (user.role === 'admin') {
      access = 'approved';
    } else if ((user.b2b_access || 'none') !== access || (user.b2b_application_id || '') !== applicationId) {
      await svc.User.update(user.id, { b2b_access: access, b2b_application_id: applicationId });
    }

    const latest = apps[0] || null;
    return Response.json({
      signed_in: true,
      is_admin: user.role === 'admin',
      access,
      request: latest
        ? {
            id: latest.id,
            status: latest.status,
            business_name: latest.business_name,
            created_date: latest.created_date,
            services_requested: latest.services_requested || [],
          }
        : null,
    });
  } catch (error) {
    console.error('b2bMyAccess error:', error);
    return Response.json({ error: 'Could not check access' }, { status: 500 });
  }
});
