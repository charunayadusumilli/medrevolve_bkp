import React, { useMemo, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { LADDER, MIN_ORDER_USD, priceLine, usd } from '@/lib/b2b/pricing';

const cell = 'px-3 py-2 text-[12px]';
const head = 'px-3 py-2 text-left font-mono text-[9px] uppercase tracking-[0.12em] text-ruo-muted';

export default function CatalogOrder({ onPlaced }) {
  const qc = useQueryClient();
  const [qty, setQty] = useState({});
  const [po, setPo] = useState('');
  const [notes, setNotes] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const { data: rows = [], isLoading } = useQuery({
    queryKey: ['b2b-price-sheet'],
    queryFn: () => base44.entities.B2BPriceSheet.filter({ available: true }, 'sort_order', 200),
  });
  const { data: products = [] } = useQuery({
    queryKey: ['b2b-ruo-products'],
    queryFn: () => base44.entities.RuoProduct.list('name', 200),
  });
  const coaById = useMemo(() => Object.fromEntries(products.map((p) => [p.id, p])), [products]);

  const lines = rows
    .filter((r) => (qty[r.id] || 0) > 0 && r.list_unit_price > 0)
    .map((r) => ({ row: r, ...priceLine(r, qty[r.id]) }));
  const total = Math.round(lines.reduce((s, l) => s + l.total, 0) * 100) / 100;
  const short = total > 0 && total < MIN_ORDER_USD;

  const setCases = (id, n) => {
    const v = Math.max(0, Math.min(500, Math.floor(Number(n) || 0)));
    setQty({ ...qty, [id]: v });
  };

  const place = async () => {
    setError('');
    setBusy(true);
    try {
      const res = await base44.functions.invoke('b2bPlaceOrder', {
        lines: lines.map((l) => ({ price_sheet_id: l.row.id, cases: l.cases })),
        po_number: po,
        notes,
      });
      if (res.data?.error) throw new Error(res.data.error);
      setQty({});
      setPo('');
      setNotes('');
      qc.invalidateQueries({ queryKey: ['b2b-my-orders'] });
      onPlaced(res.data.order);
    } catch (err) {
      setError(err?.response?.data?.error || err?.message || 'The order could not be placed.');
    } finally {
      setBusy(false);
    }
  };

  if (isLoading) return <p className="font-mono text-[11px] text-ruo-muted">Loading price sheet…</p>;

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
      <div className="overflow-x-auto border border-ruo-line bg-ruo-surface">
        <table className="w-full border-collapse">
          <thead className="border-b border-ruo-line">
            <tr>
              <th className={head}>Product</th>
              <th className={head}>Case</th>
              <th className={`${head} text-right`}>List / vial</th>
              <th className={head}>COA</th>
              <th className={`${head} text-right`}>Cases</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const p = coaById[r.ruo_product_id];
              return (
                <tr key={r.id} className="border-b border-ruo-line last:border-b-0">
                  <td className={cell}>
                    <div className="font-semibold">{r.product_name} <span className="font-normal text-ruo-muted">{r.strength_label}</span></div>
                    <div className="font-mono text-[9px] uppercase tracking-[0.1em] text-ruo-muted">
                      {r.research_area}{r.ship_days ? ` · ships in ${r.ship_days} days` : ''}{r.origin ? ` · ${r.origin}` : ''}
                    </div>
                  </td>
                  <td className={`${cell} font-mono`}>{r.case_size || 10} vials</td>
                  <td className={`${cell} text-right font-mono tabular-nums`}>
                    {r.list_unit_price > 0 ? usd(r.list_unit_price) : 'On request'}
                  </td>
                  <td className={cell}>
                    {p?.coa_url ? (
                      <a href={p.coa_url} target="_blank" rel="noreferrer" className="font-mono text-[10px] underline underline-offset-2">
                        Lot {p.coa_lot || 'current'}
                      </a>
                    ) : (
                      <span className="font-mono text-[10px] text-ruo-muted">COA pending</span>
                    )}
                  </td>
                  <td className={`${cell} text-right`}>
                    <input
                      type="number"
                      min={0}
                      max={500}
                      disabled={!(r.list_unit_price > 0)}
                      value={qty[r.id] || ''}
                      onChange={(e) => setCases(r.id, e.target.value)}
                      className="h-8 w-16 border border-ruo-line bg-ruo-bg px-2 text-right font-mono text-[12px] disabled:opacity-40"
                    />
                  </td>
                </tr>
              );
            })}
            {!rows.length && (
              <tr><td colSpan={5} className={`${cell} text-ruo-muted`}>The price sheet is being prepared.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <aside className="h-fit space-y-5 border border-ruo-line bg-ruo-surface p-5">
        <div>
          <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-ruo-muted">Case pricing, per line</p>
          <ul className="mt-2 space-y-1 font-mono text-[11px]">
            {[...LADDER].reverse().map((t) => (
              <li key={t.min_cases} className="flex justify-between"><span>{t.min_cases}+ cases</span><span>{t.pct}% off list</span></li>
            ))}
          </ul>
        </div>

        <div className="border-t border-ruo-line pt-4">
          <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-ruo-muted">Purchase order</p>
          {lines.length ? (
            <ul className="mt-2 space-y-2 text-[12px]">
              {lines.map((l) => (
                <li key={l.row.id} className="flex justify-between gap-3">
                  <span>{l.row.product_name} {l.row.strength_label} × {l.cases}{l.pct ? ` (−${l.pct}%)` : ''}</span>
                  <span className="font-mono tabular-nums">{usd(l.total)}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-[12px] text-ruo-muted">Enter cases to build an order.</p>
          )}
          <div className="mt-3 flex justify-between border-t border-ruo-line pt-3 text-[14px] font-semibold">
            <span>Total</span><span className="font-mono tabular-nums">{usd(total)}</span>
          </div>
          <p className="mt-1 text-[10px] text-ruo-muted">Before shipping and tax. Minimum order {usd(MIN_ORDER_USD)}.</p>
        </div>

        <input placeholder="Your PO number (optional)" value={po} onChange={(e) => setPo(e.target.value)} className="h-9 w-full border border-ruo-line bg-ruo-bg px-3 text-[12px]" />
        <textarea placeholder="Notes (optional)" value={notes} onChange={(e) => setNotes(e.target.value)} className="min-h-[64px] w-full border border-ruo-line bg-ruo-bg px-3 py-2 text-[12px]" />

        {short && <p className="text-[11px] text-ruo-warn">Add {usd(MIN_ORDER_USD - total)} more to reach the minimum.</p>}
        {error && <p className="text-[11px] text-ruo-warn">{error}</p>}

        <button
          type="button"
          onClick={place}
          disabled={busy || !lines.length || short}
          className="w-full bg-ruo-ink px-4 py-3 font-mono text-[10px] uppercase tracking-[0.16em] text-ruo-bg disabled:opacity-40"
        >
          {busy ? 'Sending…' : 'Submit purchase order'}
        </button>
        <p className="text-[10px] leading-relaxed text-ruo-muted">
          No payment is taken here. We confirm stock and lots, then send an invoice. Orders ship to your registered business address.
        </p>
      </aside>
    </div>
  );
}
