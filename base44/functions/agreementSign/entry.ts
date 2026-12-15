import { createClientFromRequest } from 'npm:@base44/sdk@0.8.20';

const CONSENT =
  'I agree to sign this agreement electronically. I understand my typed name is my legal signature, I have read the full agreement, and I can print or save a copy.';

const sha256 = async (text: string) => {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
};

async function sendEmail(base44, { to, subject, html }) {
  const { accessToken } = await base44.asServiceRole.connectors.getConnection('gmail');
  const lines = [
    'From: MedRevolve <noreply@medrevolve.com>',
    `To: ${to}`,
    `Subject: ${subject.replace(/[^\x20-\x7E]/g, '')}`,
    'MIME-Version: 1.0',
    'Content-Type: text/html; charset=UTF-8',
    '',
    html,
  ];
  const raw = btoa(unescape(encodeURIComponent(lines.join('\r\n')))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
    method: 'POST',
    headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ raw }),
  });
}

// Public: records a typed-name signature against the agreement found by token.
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const { token, signer_name, signer_title, agreed } = await req.json();
    if (!token || !signer_name || String(signer_name).trim().length < 3 || agreed !== true) {
      return Response.json({ error: 'Name and consent are required' }, { status: 400 });
    }

    const found = await base44.asServiceRole.entities.Agreement.filter({ sign_token: token });
    const a = (found?.items ?? found ?? [])[0];
    if (!a || !['sent', 'viewed'].includes(a.status)) return Response.json({ error: 'This agreement cannot be signed' }, { status: 409 });

    const signedAt = new Date().toISOString();
    const ip = (req.headers.get('x-forwarded-for') || '').split(',')[0].trim();
    await base44.asServiceRole.entities.Agreement.update(a.id, {
      status: 'signed',
      signed_at: signedAt,
      signer_name: String(signer_name).trim(),
      signer_title: String(signer_title || '').trim(),
      signer_ip: ip,
      consent_text: CONSENT,
      signed_body_sha256: await sha256(a.body),
    });

    const html = `<p>${a.title} was signed electronically by ${String(signer_name).trim()} for ${a.party_name} on ${signedAt}.</p><p>MedRevolve will countersign and send the final copy.</p>`;
    const admin = Deno.env.get('ADMIN_EMAIL');
    try {
      await sendEmail(base44, { to: a.party_email, subject: `Signed: ${a.title}`, html });
      if (admin) await sendEmail(base44, { to: admin, subject: `Signed by ${a.party_name}: ${a.title}`, html });
    } catch (_) { /* the signature is saved even if the email fails */ }

    return Response.json({ ok: true, signed_at: signedAt });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});
