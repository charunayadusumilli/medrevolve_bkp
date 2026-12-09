import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { STATUS_LABEL, usd } from '@/lib/b2b/pricing';

export default function OrderHistory({ userId }) {
  const { data: orders = [], isLoading } = useQuery({
    queryKey: ['b2b-my-orders', userId],
    queryFn: () => base44.entities.B2BOrder.filter({ buyer_user_id: userId }, '-created_date', 100),
    enabled: !!userId,
  });

  if (isLoading) return <p className="font-mono text-[11px] text-ruo-muted">Loading orders…</p>;
  if (!orders.length) return <p className="text-[13px] text-ruo-muted">No orders yet.</p>;

  return (
    <div className="space-y-5">
      {orders.map((o) => (
        <article key={o.id} className="border border-ruo-line bg-ruo-surface">
          <header className="flex flex-wrap items-center justify-between gap-3 border-b border-ruo-line px-4 py-3">
            <div>
              <p className="font-mono text-[12px] font-semibold">{o.order_number}</p>
              <p className="font-mono text-[10px] text-ruo-muted">
                {new Date(o.created_date).toLocaleDateString('en-US')}{o.po_number ? ` · PO ${o.po_number}` : ''}
              </p>
            </div>
            <div className="flex items-center gap-4">
              <span className="border border-ruo-line px-2 py-1 font-mono text-[9px] uppercase tracking-[0.12em]">
                {STATUS_LABEL[o.status] || o.status}
              </span>
              <span className="font-mono text-[13px] font-semibold tabular-nums">{usd(o.total)}</span>
            </div>
          </header>
          <ul>
            {(o.lines || []).map((l, i) => (
              <li key={i} className="flex flex-wrap items-center justify-between gap-3 border-b border-ruo-line px-4 py-2 text-[12px] last:border-b-0">
                <span>
                  {l.product_name} {l.strength_label} · {l.cases} cases ({l.units} vials) at {usd(l.unit_price)}
                </span>
                <span className="flex items-center gap-4">
                  {l.coa_url ? (
                    <a href={l.coa_url} target="_blank" rel="noreferrer" download className="font-mono text-[10px] underline underline-offset-2">
                      Download COA{l.coa_lot ? ` · lot ${l.coa_lot}` : ''}
                    </a>
                  ) : (
                    <span className="font-mono text-[10px] text-ruo-muted">COA pending</span>
                  )}
                  <span className="font-mono tabular-nums">{usd(l.line_total)}</span>
                </span>
              </li>
            ))}
          </ul>
          {(o.tracking_number || o.invoice_url || o.admin_note) && (
            <footer className="space-y-1 border-t border-ruo-line px-4 py-3 text-[11px] text-ruo-muted">
              {o.tracking_number && <p>Tracking: {o.carrier ? `${o.carrier} ` : ''}{o.tracking_number}</p>}
              {o.invoice_url && (
                <p><a href={o.invoice_url} target="_blank" rel="noreferrer" className="underline underline-offset-2">View invoice</a></p>
              )}
              {o.admin_note && <p>{o.admin_note}</p>}
            </footer>
          )}
        </article>
      ))}
    </div>
  );
}
