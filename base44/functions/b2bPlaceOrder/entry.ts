import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

// Places a wholesale purchase-order request for an approved B2B account.
// Prices are recomputed here from the price sheet; nothing priced by the browser is trusted.
// No payment is taken: MedRevolve confirms and invoices the order offline.

// Keep in step with src/lib/b2b/pricing.js
const MIN_ORDER_USD = 2000;
const LADDER = [
  { min_cases: 25, pct: 30 },
  { min_cases: 10, pct: 22 },
  { min_cases: 5, pct: 15 },
];
const MAX_CASES_PER_LINE = 500;

const round2 = (n: number) => Math.round(n * 100) / 100;

function discountFor(cases: number) {
  const tier = LADDER.find((t) => cases >= t.min_cases);
  return tier ? tier.pct : 0;
}

function orderNumber() {
  const d = new Date();
  const ymd = `${d.getUTCFullYear()}${String(d.getUTCMonth() + 1).padStart(2, '0')}${String(d.getUTCDate()).padStart(2, '0')}`;
  const rand = crypto.getRandomValues(new Uint32Array(1))[0] % 10000;
  return `MRB-${ymd}-${String(rand).padStart(4, '0')}`;
}

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) {
      return Response.json({ error: 'Sign in to order' }, { status: 401 });
    }

    const svc = base44.asServiceRole.entities;
    const fresh = (await svc.User.filter({ id: user.id }))[0] || user;
    if (fresh.b2b_access !== 'approved') {
      return Response.json({ error: 'Your wholesale account is not approved yet' }, { status: 403 });
    }

    const body = await req.json().catch(() => ({}));
    const rawLines = Array.isArray(body.lines) ? body.lines.slice(0, 100) : [];
    const poNumber = typeof body.po_number === 'string' ? body.po_number.trim().slice(0, 80) : '';
    const notes = typeof body.notes === 'string' ? body.notes.trim().slice(0, 2000) : '';

    const wanted = new Map<string, number>();
    for (const l of rawLines) {
      const id = String(l?.price_sheet_id || '');
      const cases = Number(l?.cases);
      if (!id || !Number.isInteger(cases) || cases < 1 || cases > MAX_CASES_PER_LINE) {
        return Response.json({ error: 'Each line needs a product and a whole number of cases' }, { status: 400 });
      }
      wanted.set(id, (wanted.get(id) || 0) + cases);
    }
    if (!wanted.size) {
      return Response.json({ error: 'Add at least one product' }, { status: 400 });
    }

    const lines = [];
    let totalCases = 0;
    let subtotalList = 0;
    for (const [id, cases] of wanted) {
      const row = (await svc.B2BPriceSheet.filter({ id }))[0];
      if (!row || row.available === false) {
        return Response.json({ error: 'One of the products is no longer available' }, { status: 409 });
      }
      if (typeof row.list_unit_price !== 'number' || row.list_unit_price <= 0) {
        return Response.json({ error: `${row.product_name} is priced on request. Remove it and ask your onboarding specialist for a quote.` }, { status: 409 });
      }
      const caseSize = Number.isInteger(row.case_size) && row.case_size > 0 ? row.case_size : 10;
      const units = cases * caseSize;
      let coa = { coa_lot: '', coa_url: '', lab_name: '' };
      if (row.ruo_product_id) {
        const p = (await svc.RuoProduct.filter({ id: row.ruo_product_id }))[0];
        if (p) coa = { coa_lot: p.coa_lot || '', coa_url: p.coa_url || '', lab_name: p.lab_name || '' };
      }
      totalCases += cases;
      subtotalList += units * row.list_unit_price;
      lines.push({
        price_sheet_id: row.id,
        ruo_product_id: row.ruo_product_id || '',
        product_name: row.product_name,
        strength_label: row.strength_label || '',
        cases,
        case_size: caseSize,
        units,
        list_unit_price: row.list_unit_price,
        ...coa,
      });
    }

    // The published terms apply the case ladder per line.
    let total = 0;
    for (const l of lines) {
      const pct = discountFor(l.cases);
      const unit = round2(l.list_unit_price * (1 - pct / 100));
      const lineTotal = round2(unit * l.units);
      Object.assign(l, { discount_pct: pct, unit_price: unit, line_total: lineTotal });
      total += lineTotal;
    }
    total = round2(total);

    if (total < MIN_ORDER_USD) {
      return Response.json({ error: `The wholesale minimum is $${MIN_ORDER_USD.toLocaleString('en-US')}. This order comes to $${total.toLocaleString('en-US')}.` }, { status: 400 });
    }

    let app = null;
    if (fresh.b2b_application_id) {
      app = (await svc.RUOWholesaleApplication.filter({ id: fresh.b2b_application_id }))[0] || null;
    }
    const shipTo = app ? [app.address, app.city, app.state, app.zip_code].filter(Boolean).join(', ') : '';

    const order = await svc.B2BOrder.create({
      order_number: orderNumber(),
      buyer_user_id: user.id,
      buyer_email: user.email,
      application_id: app?.id || '',
      business_name: app?.business_name || '',
      ship_to: shipTo,
      po_number: poNumber,
      buyer_notes: notes,
      lines,
      total_cases: totalCases,
      subtotal_list: round2(subtotalList),
      total,
      status: 'submitted',
    });

    return Response.json({ ok: true, order });
  } catch (error) {
    console.error('b2bPlaceOrder error:', error);
    return Response.json({ error: 'Could not place the order' }, { status: 500 });
  }
});
