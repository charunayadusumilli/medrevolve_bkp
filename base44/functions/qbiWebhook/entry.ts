import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

// Shared-secret check for inbound webhooks. The sender must present the secret as the
// "x-webhook-secret" header or the "secret" query parameter. Fails closed.
async function sameSecret(given, expected) {
  const digest = async (value) =>
    new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value)));
  const [a, b] = await Promise.all([digest(given), digest(expected)]);
  return a.reduce((diff, byte, i) => diff | (byte ^ b[i]), 0) === 0;
}

async function rejectUnknownCaller(req, secretName) {
  const expected = Deno.env.get(secretName);
  if (!expected) {
    console.error(`Webhook rejected: ${secretName} is not set`);
    return Response.json({ error: 'Webhook not configured' }, { status: 503 });
  }
  const given = req.headers.get('x-webhook-secret') || new URL(req.url).searchParams.get('secret') || '';
  if (!given || !(await sameSecret(given, expected))) {
    console.warn('Webhook rejected: missing or wrong secret');
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }
  return null;
}

/**
 * QBI Gateway payment webhook.
 *
 * Storefront charges are confirmed synchronously by storefrontCheckout, so this
 * endpoint is a reconciliation path: it settles orders whose browser response
 * was lost, and records refunds / voids raised in the QBI control panel.
 *
 * Point the QBI webhook at: https://<your-app-domain>/functions/qbiWebhook?secret=<QBI_WEBHOOK_SECRET>
 * Calls are rejected until the QBI_WEBHOOK_SECRET app secret is set.
 */
Deno.serve(async (req) => {
  if (req.method !== 'POST') {
    return Response.json({ error: 'Method not allowed' }, { status: 405 });
  }

  try {
    const rejected = await rejectUnknownCaller(req, 'QBI_WEBHOOK_SECRET');
    if (rejected) return rejected;

    const base44 = createClientFromRequest(req);
    const body = await req.json().catch(() => ({}));
    console.log('QBI webhook received:', JSON.stringify(body).slice(0, 2000));

    // QBI payloads vary by event; read the common shapes.
    const transaction = body?.transaction || body?.data || body?.payload || body;
    const reference = String(
      transaction?.reference_number || transaction?.reference || transaction?.transaction_id || ''
    );
    const invoice = String(transaction?.invoice_number || transaction?.transaction_details?.invoice_number || '');
    const status = String(transaction?.status || transaction?.status_code || '').toLowerCase();
    const amount = Number(transaction?.amount ?? transaction?.auth_amount ?? 0);
    const event = String(body?.event || body?.event_type || body?.type || '').toLowerCase();

    const isRefund = ['refund', 'refunded', 'void', 'voided', 'reversal'].some((k) => event.includes(k) || status.includes(k));
    const isApproved = status === 'approved' || status === 'a' || status === 'partially approved' || event.includes('approv') || event.includes('captur');

    if (!reference && !invoice) {
      console.log('QBI webhook: no reference or invoice in payload, ignoring');
      return Response.json({ received: true, matched: false });
    }

    // Match the order we created: reference first, then invoice number in notes.
    let order = null;
    if (reference) {
      const { items } = await base44.asServiceRole.entities.Order.filter({ payment_reference: reference }, { limit: 1 });
      order = items?.[0] || null;
    }
    if (!order && invoice) {
      const { items } = await base44.asServiceRole.entities.Order.filter({}, { sort: '-created_date', limit: 50 });
      order = items.find((o) => (o.notes || '').includes(invoice) || o.id.slice(-8).toUpperCase() === invoice.replace(/^MR-/, '')) || null;
    }

    if (!order) {
      console.log(`QBI webhook: no order matched (ref=${reference}, invoice=${invoice})`);
      return Response.json({ received: true, matched: false });
    }

    if (isRefund) {
      await base44.asServiceRole.entities.Order.update(order.id, {
        status: 'refunded',
        notes: `${order.notes || ''}; qbi_webhook=refund amount=${amount || 'n/a'}${reference ? ` ref=${reference}` : ''}`,
      });
      return Response.json({ received: true, matched: true, status: 'refunded' });
    }

    // Settle a charge that the checkout response lost: only when the order is
    // still pending and the confirmed amount matches what we charged.
    const amountMatches = Math.abs(amount - Number(order.total || 0)) < 0.01;
    if (isApproved && order.status === 'pending' && amountMatches) {
      await base44.asServiceRole.entities.Order.update(order.id, {
        status: 'paid',
        payment_provider: 'qbi',
        payment_reference: reference || order.payment_reference || '',
        notes: `${order.notes || ''}; qbi_webhook=settled amount=${amount}`,
      });
      return Response.json({ received: true, matched: true, status: 'paid' });
    }

    console.log(`QBI webhook: recorded only (order=${order.id} status=${order.status} event=${event} amount=${amount})`);
    return Response.json({ received: true, matched: true, status: order.status });
  } catch (error) {
    console.error('QBI webhook error:', error);
    return Response.json({ received: false, error: error?.message || 'Webhook failed' }, { status: 500 });
  }
});