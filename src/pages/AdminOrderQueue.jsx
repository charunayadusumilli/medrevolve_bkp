import React, { useEffect, useMemo, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { money } from '@/lib/storefront/catalog';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { ClipboardCopy, Download, RefreshCw } from 'lucide-react';

const RX_FLOW = ['pending_provider_review', 'sent_to_pharmacy', 'shipped', 'cancelled', 'refunded'];
const FULFILLMENT_FLOW = ['pending_fulfillment', 'packed', 'shipped', 'cancelled', 'refunded'];

const LABELS = {
  pending_provider_review: 'Pending provider review',
  sent_to_pharmacy: 'Sent to pharmacy',
  pending_fulfillment: 'Pending fulfillment',
  packed: 'Packed',
  shipped: 'Shipped',
  cancelled: 'Cancelled',
  refunded: 'Refunded',
};

const STATUS_CLASS = {
  pending_provider_review: 'bg-amber-100 text-amber-800',
  sent_to_pharmacy: 'bg-blue-100 text-blue-800',
  pending_fulfillment: 'bg-amber-100 text-amber-800',
  packed: 'bg-blue-100 text-blue-800',
  shipped: 'bg-emerald-100 text-emerald-800',
  cancelled: 'bg-slate-200 text-slate-600',
  refunded: 'bg-red-100 text-red-700',
};

const flowFor = (rail) => (rail === 'prescription' || rail === 'mixed' ? RX_FLOW : FULFILLMENT_FLOW);

function orderSummary(record) {
  const items = (record.items || [])
    .map((i) => `${i.quantity} × ${i.name} (${money(i.unit_price)})`)
    .join('\n');
  return [
    `Order ${record.order_number || record.id.slice(-6).toUpperCase()}`,
    `Rail: ${record.rail || 'commerce'} · Status: ${LABELS[record.order_status] || record.order_status}`,
    `Customer: ${record.patient_name || '—'}`,
    `Email: ${record.patient_email || '—'}`,
    `Phone: ${record.patient_phone || '—'}`,
    `Ship to: ${[record.shipping_address, record.shipping_city, record.shipping_state, record.shipping_zip].filter(Boolean).join(', ')}`,
    '',
    items || 'No line items recorded',
    '',
    `Total: ${money(record.amount)}`,
    record.notes ? `Notes: ${record.notes}` : '',
  ]
    .filter(Boolean)
    .join('\n');
}

export default function AdminOrderQueue() {
  const [records, setRecords] = useState(null);
  const [filter, setFilter] = useState('all');
  const { toast } = useToast();

  const load = async () => {
    const page = await base44.entities.PaymentRecord.filter(
      { source: 'storefront' },
      { sort: '-created_date', limit: 200 }
    );
    setRecords(page.items || []);
  };

  useEffect(() => {
    load();
  }, []);

  const rows = useMemo(() => {
    if (!records) return null;
    if (filter === 'all') return records;
    return records.filter((r) => (r.order_status || 'pending_fulfillment') === filter);
  }, [records, filter]);

  const updateStatus = async (record, status) => {
    setRecords((prev) => prev.map((r) => (r.id === record.id ? { ...r, order_status: status } : r)));
    await base44.entities.PaymentRecord.update(record.id, { order_status: status });
    toast({ title: 'Status updated', description: `${record.order_number || record.id} → ${LABELS[status]}` });
  };

  const copy = async (record) => {
    await navigator.clipboard.writeText(orderSummary(record));
    toast({ title: 'Order summary copied' });
  };

  const exportCsv = () => {
    const header = ['order', 'customer', 'email', 'phone', 'items', 'rail', 'amount', 'status', 'created'];
    const lines = (rows || []).map((r) =>
      [
        r.order_number || r.id,
        r.patient_name || '',
        r.patient_email || '',
        r.patient_phone || '',
        (r.items || []).map((i) => `${i.quantity}x ${i.name}`).join(' | '),
        r.rail || '',
        r.amount ?? '',
        r.order_status || '',
        r.created_date || '',
      ]
        .map((v) => `"${String(v).replace(/"/g, '""')}"`)
        .join(',')
    );
    const blob = new Blob([[header.join(','), ...lines].join('\n')], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `medrevolve-orders-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-[32px] tracking-tight">Order queue</h1>
          <p className="mt-1 text-[13px] text-slate-500">
            Every paid storefront order across prescription, research and commerce rails.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="rounded-lg border border-slate-200 px-3 py-2 text-[12px]"
          >
            <option value="all">All statuses</option>
            {Object.entries(LABELS).map(([k, v]) => (
              <option key={k} value={k}>{v}</option>
            ))}
          </select>
          <Button variant="outline" size="sm" onClick={load}>
            <RefreshCw className="mr-1.5 h-3.5 w-3.5" /> Refresh
          </Button>
          <Button variant="outline" size="sm" onClick={exportCsv}>
            <Download className="mr-1.5 h-3.5 w-3.5" /> CSV
          </Button>
        </div>
      </div>

      {rows === null ? (
        <div className="mt-8 h-40 animate-pulse rounded-xl bg-slate-100" />
      ) : rows.length === 0 ? (
        <p className="mt-10 rounded-xl border border-slate-200 p-8 text-center text-[13px] text-slate-500">
          No orders in this view yet.
        </p>
      ) : (
        <div className="mt-8 space-y-3">
          {rows.map((record) => {
            const status = record.order_status || 'pending_fulfillment';
            return (
              <div key={record.id} className="rounded-xl border border-slate-200 bg-white p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[13px] font-bold">
                      {record.order_number || record.id.slice(-6).toUpperCase()}
                      <span className={`ml-2 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${STATUS_CLASS[status] || ''}`}>
                        {LABELS[status] || status}
                      </span>
                    </p>
                    <p className="mt-1 text-[12px] text-slate-600">
                      {record.patient_name || '—'} · {record.patient_email || '—'}
                      {record.patient_phone ? ` · ${record.patient_phone}` : ''}
                    </p>
                    <p className="mt-1 text-[12px] text-slate-500">
                      {(record.items || []).map((i) => `${i.quantity}× ${i.name}`).join(' · ') || 'No items'}
                    </p>
                    <p className="mt-1 text-[11px] text-slate-400">
                      {[record.shipping_address, record.shipping_city, record.shipping_state, record.shipping_zip]
                        .filter(Boolean)
                        .join(', ')}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-[14px] font-bold">{money(record.amount)}</span>
                    <select
                      value={status}
                      onChange={(e) => updateStatus(record, e.target.value)}
                      className="rounded-lg border border-slate-200 px-2 py-1.5 text-[12px]"
                    >
                      {flowFor(record.rail).map((s) => (
                        <option key={s} value={s}>{LABELS[s]}</option>
                      ))}
                    </select>
                    <Button variant="ghost" size="sm" onClick={() => copy(record)} title="Copy order summary">
                      <ClipboardCopy className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}