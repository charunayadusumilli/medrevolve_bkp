import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { usd } from '@/lib/b2b/pricing';

const input = 'h-8 w-full border border-ruo-line bg-ruo-bg px-2 text-[12px]';

function Row({ row, onSaved }) {
  const [r, setR] = useState(row);
  const [busy, setBusy] = useState(false);
  const dirty = JSON.stringify(r) !== JSON.stringify(row);

  const save = async () => {
    setBusy(true);
    try {
      await base44.entities.B2BPriceSheet.update(r.id, {
        list_unit_price: r.list_unit_price === '' || r.list_unit_price === null ? null : Number(r.list_unit_price),
        case_size: Number(r.case_size) || 10,
        origin: r.origin || '',
        ship_days: r.ship_days || '',
        available: !!r.available,
        admin_note: r.admin_note || '',
      });
      onSaved();
    } finally {
      setBusy(false);
    }
  };

  return (
    <tr className="border-b border-ruo-line last:border-b-0">
      <td className="py-2 pr-2 text-[12px]">
        <div className="font-semibold">{r.product_name} <span className="font-normal text-ruo-muted">{r.strength_label}</span></div>
        {r.admin_note && <div className="text-[10px] text-ruo-warn">{r.admin_note}</div>}
      </td>
      <td className="w-24 py-2 pr-2"><input type="number" step="0.01" value={r.list_unit_price ?? ''} onChange={(e) => setR({ ...r, list_unit_price: e.target.value })} className={input} /></td>
      <td className="w-16 py-2 pr-2"><input type="number" value={r.case_size ?? 10} onChange={(e) => setR({ ...r, case_size: e.target.value })} className={input} /></td>
      <td className="w-24 py-2 pr-2"><input value={r.ship_days || ''} onChange={(e) => setR({ ...r, ship_days: e.target.value })} placeholder="e.g. 2-3" className={input} /></td>
      <td className="w-28 py-2 pr-2"><input value={r.origin || ''} onChange={(e) => setR({ ...r, origin: e.target.value })} className={input} /></td>
      <td className="py-2 pr-2 text-center"><input type="checkbox" checked={!!r.available} onChange={(e) => setR({ ...r, available: e.target.checked })} /></td>
      <td className="py-2 text-right">
        <button type="button" disabled={!dirty || busy} onClick={save} className="border border-ruo-ink px-3 py-1 font-mono text-[9px] uppercase tracking-[0.12em] disabled:opacity-30">
          Save
        </button>
      </td>
    </tr>
  );
}

export default function AdminPriceSheet() {
  const qc = useQueryClient();
  const { data: rows = [], isLoading } = useQuery({
    queryKey: ['b2b-admin-price-sheet'],
    queryFn: () => base44.entities.B2BPriceSheet.list('sort_order', 300),
  });

  if (isLoading) return <p className="font-mono text-[11px] text-ruo-muted">Loading…</p>;

  return (
    <div>
      <p className="max-w-2xl text-[12px] leading-relaxed text-ruo-muted">
        List price per vial before the case ladder (5+ cases 15%, 10+ 22%, 25+ 30% off, per line). Leave a price empty to
        show "On request". Only approved accounts see this sheet. COA and lot come from each product's record in the RUO
        store, and you can set them per order line when you ship.
      </p>
      <div className="mt-5 overflow-x-auto border border-ruo-line bg-ruo-surface px-4">
        <table className="w-full border-collapse">
          <thead>
            <tr className="border-b border-ruo-line text-left font-mono text-[9px] uppercase tracking-[0.12em] text-ruo-muted">
              <th className="py-2">Product</th><th className="py-2">List / vial</th><th className="py-2">Case</th><th className="py-2">Ship days</th><th className="py-2">Origin</th><th className="py-2 text-center">Live</th><th />
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <Row key={r.id + r.updated_date} row={r} onSaved={() => qc.invalidateQueries({ queryKey: ['b2b-admin-price-sheet'] })} />
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-[11px] text-ruo-muted">{rows.length} products · lowest list {usd(Math.min(...rows.map((r) => r.list_unit_price || Infinity)))}</p>
    </div>
  );
}
