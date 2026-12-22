import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import Stripe from 'npm:stripe@17.5.0';

/**
 * Storefront checkout for all three rails (commerce, prescription, research).
 *
 * Every amount is resolved server-side from the StorefrontProduct record — the
 * buyer never supplies a price. Products without a stored stripe_price_id are
 * charged with inline price_data so any SKU can be sold without pre-creating a
 * Stripe price.
 */

const FREE_SHIPPING_THRESHOLD = 50;
const FLAT_SHIPPING = 5.95;
const TAX_RATE = 0.0825;

const round = (v) => Math.round(Number(v || 0) * 100) / 100;
const cents = (v) => Math.round(Number(v || 0) * 100);

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json().catch(() => ({}));

    const appUrl = req.headers.get('X-Base44-App-Url');
    if (!appUrl) {
      console.error('storefrontStripeCheckout: X-Base44-App-Url header missing');
      return Response.json({ error: 'Checkout is unavailable right now.' }, { status: 500 });
    }

    const secret = Deno.env.get('STRIPE_SECRET_KEY');
    if (!secret) {
      console.error('storefrontStripeCheckout: STRIPE_SECRET_KEY not set');
      return Response.json({ error: 'Payment is not configured.' }, { status: 500 });
    }

    const lines = Array.isArray(body.lines) ? body.lines.slice(0, 40) : [];
    const customer = body.customer || {};
    if (lines.length === 0) return Response.json({ error: 'Your basket is empty.' }, { status: 400 });
    if (!customer.email || !String(customer.email).includes('@')) {
      return Response.json({ error: 'A valid email is required for the receipt.' }, { status: 400 });
    }
    if (!customer.name || !body.shipAddress || !body.shipCity || !body.shipState || !body.shipZip) {
      return Response.json({ error: 'A complete shipping address is required.' }, { status: 400 });
    }

    // ── Resolve every line against the catalog ──
    const skus = [...new Set(lines.map((l) => String(l.sku || '')).filter(Boolean))];
    if (skus.length === 0) return Response.json({ error: 'Your basket is empty.' }, { status: 400 });

    const { items } = await base44.asServiceRole.entities.StorefrontProduct.filter(
      { sku: { $in: skus } },
      { limit: 200 },
    );
    const bySku = new Map(items.map((p) => [p.sku, p]));

    const resolved = [];
    for (const line of lines) {
      const product = bySku.get(String(line.sku));
      if (!product) return Response.json({ error: `Unknown product ${line.sku}` }, { status: 400 });
      if (product.active === false) return Response.json({ error: `${product.display_name} is no longer listed` }, { status: 400 });
      if (product.in_stock === false) return Response.json({ error: `${product.display_name} is out of stock` }, { status: 400 });

      const limit = Number(product.quantity_limit) || 6;
      const quantity = Math.max(1, Math.min(Number(line.quantity) || 1, limit));
      const isSub = line.purchase_type === 'subscription' && product.subscription_price != null;
      const dose = (product.dose_options || []).find((d) => d.label === line.dose_label);
      const base = isSub ? Number(product.subscription_price) : Number(product.price);
      const unit = round(base + Number(dose?.price_delta || 0));
      if (!(unit > 0)) return Response.json({ error: `Pricing is not published for ${product.display_name}` }, { status: 400 });

      resolved.push({
        sku: product.sku,
        slug: product.slug,
        name: product.display_name + (dose?.label ? ` — ${dose.label}` : ''),
        rail: product.rail || 'commerce',
        unit,
        quantity,
        subscription: isSub,
        cadenceDays: isSub ? Number(product.subscription_cadences?.[0] || 30) : null,
        stripePriceId: product.stripe_price_id || null,
        requiresAgeGate: product.requires_age_gate === true,
        rxRequired: product.rx_required === true || product.rail === 'prescription',
      });
    }

    // ── Research rail is retired: nothing research-use-only can be bought ──
    const researchLines = resolved.filter((l) => l.rail === 'research');
    if (researchLines.length > 0) {
      return Response.json(
        { error: 'Research-use products are no longer sold.', code: 'RESEARCH_RAIL_RETIRED' },
        { status: 403 },
      );
    }

    // ── Prescription gate: no clinician approval, no payment ────────────────
    const rxLines = resolved.filter((l) => l.rxRequired);
    if (rxLines.length > 0) {
      const approvalId = String(body.rxApprovalId || '').trim();
      if (!approvalId) {
        return Response.json(
          {
            error: 'Prescription treatment needs a completed provider review before payment. Start your intake first.',
            code: 'RX_APPROVAL_REQUIRED',
          },
          { status: 403 },
        );
      }

      const approval = await base44.asServiceRole.entities.RxApproval
        .get(approvalId)
        .catch((e) => (e.status === 404 ? null : Promise.reject(e)));

      const expired = approval?.expires_at ? Date.parse(approval.expires_at) <= Date.now() : false;
      const approvedSkus = new Set(Array.isArray(approval?.approved_skus) ? approval.approved_skus : []);
      const samePatient =
        String(approval?.patient_email || '').toLowerCase() === String(customer.email).toLowerCase();
      const coversBasket = rxLines.every((l) => approvedSkus.has(l.sku));

      if (!approval || approval.status !== 'approved' || expired || !samePatient || !coversBasket) {
        console.error(
          `storefrontStripeCheckout: Rx gate blocked order — approval=${approvalId} status=${approval?.status || 'missing'} expired=${expired} patient=${samePatient} covers=${coversBasket}`,
        );
        return Response.json(
          {
            error: 'This basket is not covered by a current provider approval. Please complete your intake or contact support.',
            code: 'RX_APPROVAL_REQUIRED',
          },
          { status: 403 },
        );
      }
    }

    const gross = round(resolved.reduce((sum, l) => sum + l.unit * l.quantity, 0));
    const shipping = gross >= FREE_SHIPPING_THRESHOLD ? 0 : FLAT_SHIPPING;
    const tax = round(gross * TAX_RATE);

    const lineItems = resolved.map((l) => ({
      quantity: l.quantity,
      ...(l.stripePriceId
        ? { price: l.stripePriceId }
        : {
            price_data: {
              currency: 'usd',
              unit_amount: cents(l.unit),
              product_data: { name: l.name, metadata: { sku: l.sku, rail: l.rail } },
            },
          }),
    }));
    if (shipping > 0) {
      lineItems.push({
        quantity: 1,
        price_data: {
          currency: 'usd',
          unit_amount: cents(shipping),
          product_data: { name: 'Shipping' },
        },
      });
    }
    if (tax > 0) {
      lineItems.push({
        quantity: 1,
        price_data: {
          currency: 'usd',
          unit_amount: cents(tax),
          product_data: { name: 'Estimated sales tax' },
        },
      });
    }

    const rails = [...new Set(resolved.map((l) => l.rail))];
    const orderRail = rails.includes('prescription')
      ? 'prescription'
      : rails.includes('research')
        ? 'research'
        : 'commerce';
    const orderNumber = `MR-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;

    const stripe = new Stripe(secret, { apiVersion: '2024-12-18.acacia' });

    const session = await stripe.checkout.sessions.create(
      {
        mode: 'payment',
        payment_method_types: ['card'],
        customer_email: customer.email,
        client_reference_id: orderNumber,
        line_items: lineItems,
        success_url: `${appUrl}/checkout/success?session_id={CHECKOUT_SESSION_ID}&value=${round(gross + shipping + tax).toFixed(2)}`,
        cancel_url: `${appUrl}/checkout?status=canceled`,
        metadata: {
          base44_app_id: Deno.env.get('BASE44_APP_ID') || '',
          source: 'storefront',
          order_number: orderNumber,
          order_rail: orderRail,
          rails: rails.join(','),
          skus: resolved.map((l) => l.sku).join(',').slice(0, 480),
          patient_name: String(customer.name).slice(0, 120),
          patient_email: String(customer.email).slice(0, 180),
          patient_phone: String(customer.phone || '').slice(0, 40),
          ship_address: String(body.shipAddress).slice(0, 180),
          ship_city: String(body.shipCity).slice(0, 80),
          ship_state: String(body.shipState).slice(0, 4),
          ship_zip: String(body.shipZip).slice(0, 12),
          subtotal: String(gross),
          shipping: String(shipping),
          tax: String(tax),
        },
      },
      { idempotencyKey: crypto.randomUUID() },
    );

    console.log(`storefrontStripeCheckout: session=${session.id} order=${orderNumber} rail=${orderRail} total=${gross + shipping + tax}`);

    // Immediate no-PHI admin alert (source / why / service only).
    await base44.asServiceRole.functions.invoke('workflowNotifications', {
      notify: { label: 'Storefront checkout', source: 'storefront', why: 'Checkout started', service: `${orderRail} rail · ${resolved.length} item${resolved.length === 1 ? '' : 's'}`, amount: `$${round(gross + shipping + tax).toFixed(2)}`, record_id: orderNumber, entity_name: 'Checkout' },
    }).catch((e) => console.error('Admin notification failed (non-blocking):', e?.message || e));

    return Response.json({
      success: true,
      sessionId: session.id,
      url: session.url,
      orderNumber,
      total: round(gross + shipping + tax),
    });
  } catch (error) {
    console.error('storefrontStripeCheckout error:', error?.message || error);
    return Response.json({ error: error?.message || 'Checkout could not be started.' }, { status: 500 });
  }
});