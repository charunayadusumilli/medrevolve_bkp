import React, { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import useB2BAccess from '@/lib/b2b/useB2BAccess';
import CatalogOrder from '@/components/b2b/wholesale/CatalogOrder';
import OrderHistory from '@/components/b2b/wholesale/OrderHistory';
import PharmacyIntegration from '@/components/b2b/wholesale/PharmacyIntegration';

const TABS = [
  { key: 'catalog', label: 'Catalog and order' },
  { key: 'orders', label: 'Orders' },
  { key: 'pharmacy', label: 'Pharmacy integration' },
];

export default function WholesalePortal() {
  const { data, isLoading } = useB2BAccess();
  const [tab, setTab] = useState('catalog');
  const [me, setMe] = useState(null);
  const [placed, setPlaced] = useState(null);

  useEffect(() => {
    base44.auth.isAuthenticated().then((ok) => {
      if (!ok) base44.auth.redirectToLogin(window.location.href);
      else base44.auth.me().then(setMe);
    });
  }, []);

  if (isLoading || !me) return <p className="font-mono text-[11px] text-ruo-muted">Loading…</p>;
  if (data?.access !== 'approved') return <Navigate to="/wholesale/request" replace />;

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-ruo-muted">Wholesale portal</p>
          <h1 className="mt-1 text-[26px] font-semibold tracking-tight">{data?.request?.business_name || me.email}</h1>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap gap-1 border-b border-ruo-line">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={`-mb-px border-b-2 px-4 py-2 font-mono text-[10px] uppercase tracking-[0.14em] ${tab === t.key ? 'border-ruo-ink text-ruo-ink' : 'border-transparent text-ruo-muted'}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {placed && (
        <div className="mt-6 border border-ruo-accent p-4 text-[13px]">
          Order {placed.order_number} is in. We confirm stock and lots, then send the invoice.
        </div>
      )}

      <div className="mt-8">
        {tab === 'catalog' && (
          <CatalogOrder onPlaced={(o) => { setPlaced(o); setTab('orders'); }} />
        )}
        {tab === 'orders' && <OrderHistory userId={me.id} />}
        {tab === 'pharmacy' && <PharmacyIntegration />}
      </div>
    </div>
  );
}
