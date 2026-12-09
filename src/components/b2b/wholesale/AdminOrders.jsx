import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { ORDER_STATUSES, STATUS_LABEL, usd } from '@/lib/b2b/pricing';

const input = 'h-8 w-full border border-ruo-line bg-ruo-bg px-2 text-[12px]';

function OrderEditor({ order, onSaved }) {
  const [o, setO] = useState(order);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  const set = (k) => (e) => setO({ ...o, [k]: e.target.value });
  const setLine = (i, k, val) => {
    const lines = [...(o.lines || [])];
    lines[i] = { ...lines[i], [k]: val };
    setO({ ...o, lines });
  };

  const save = async () => {
    setBusy(true);
    setErr('');
    try {
      await base44.entities.B2BOrder.update(o.id, {
        status: o.status,
        carrier: o.carrier || '',
        tracking_number: o.tracking_number || '',
        invoice_url: o.invoice_url || '',
        admin_note: o.admin_note || '',
        lines: o.lines,
      });
      onSaved();
    } catch (e) {
      setErr(e?.message || 'Could not save.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <article className="border border-ruo-line bg-ruo-surface p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-mono text-[13px] font-semibold">{o.order_number} · {usd(o.total)}</h3>
          <p className="text-[12px] text-ruo-muted">
            {o.business_name || o.buyer_email} · {new Date(o.created_date).toLocaleString('en-US')}{o.po_number ? ` · PO ${o.po_number}` : ''}
          </p>
          <p className="text-[11px] text-ruo-muted">Ship to: {o.ship_to || 'not on file'}</p>
          {o.buyer_notes && <p className="mt-1 text-[11px]">Buyer note: {o.buyer_notes}</p>}
        </div>
        <select value={o.status} onChange={set('status')} className="h-8 border border-ruo-line bg-ruo-bg px-2 font-mono text-[11px]">
          {ORDER_STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
        </select>
      </div>

      <table className="mt-4 w-full border-collapse text-[12px]">
        <thead>
          <tr className="border-b border-ruo-line text-left font-mono text-[9px] uppercase tracking-[0.12em] text-ruo-muted">
            <th className="py-1">Line</th><th className="py-1">Lot</th><th className="py-1">COA link</th><th className="py-1 text-right">Total</th>
          </tr>
        </thead>
        <tbody>
          {(o.lines || []).map((l, i) => (
            <tr key={i} className="border-b border-ruo-line last:border-b-0">
              <td className="py-2 pr-2">{l.product_name} {l.strength_label} · {l.cases} cs · {usd(l.unit_price)}/vial</td>
              <td className="py-2 pr-2"><input value={l.coa_lot || ''} onChange={(e) => setLine(i, 'coa_lot', e.target.value)} className={input} /></td>
              <td className="py-2 pr-2"><input value={l.coa_url || ''} onChange={(e) => setLine(i, 'coa_url', e.target.value)} placeholder="https://" className={input} /></td>
              <td className="py-2 text-right font-mono">{usd(l.line_total)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="mt-4 grid gap-2 sm:grid-cols-3">
        <input placeholder="Carrier" value={o.carrier || ''} onChange={set('carrier')} className={input} />
        <input placeholder="Tracking number" value={o.tracking_number || ''} onChange={set('tracking_number')} className={input} />
        <input placeholder="Invoice link" value={o.invoice_url || ''} onChange={set('invoice_url')} className={input} />
        <input placeholder="Note the buyer sees" value={o.admin_note || ''} onChange={set('admin_note')} className={`${input} sm:col-span-3`} />
      </div>
      {err && <p className="mt-2 text-[11px] text-ruo-warn">{err}</p>}
      <button type="button" onClick={save} disabled={busy} className="mt-3 bg-ruo-ink px-4 py-2 font-mono text-[9px] uppercase tracking-[0.14em] text-ruo-bg disabled:opacity-40">
        {busy ? 'Saving…' : 'Save order'}
      </button>
    </article>
  );
}

export default function AdminOrders() {
  const qc = useQueryClient();
  const { data: orders = [], isLoading } = useQuery({
    queryKey: ['b2b-admin-orders'],
    queryFn: () => base44.entities.B2BOrder.list('-created_date', 200),
  });

  if (isLoading) return <p className="font-mono text-[11px] text-ruo-muted">Loading…</p>;
  if (!orders.length) return <p className="text-[13px] text-ruo-muted">No wholesale orders yet.</p>;

  return (
    <div className="space-y-4">
      {orders.map((o) => (
        <OrderEditor key={o.id + o.updated_date} order={o} onSaved={() => qc.invalidateQueries({ queryKey: ['b2b-admin-orders'] })} />
      ))}
    </div>
  );
}
