import React, { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import AdminRequests from '@/components/b2b/wholesale/AdminRequests';
import AdminOrders from '@/components/b2b/wholesale/AdminOrders';
import AdminPriceSheet from '@/components/b2b/wholesale/AdminPriceSheet';

const TABS = [
  { key: 'requests', label: 'Access requests' },
  { key: 'orders', label: 'Orders' },
  { key: 'prices', label: 'Price sheet' },
];

export default function WholesaleAdmin() {
  const [me, setMe] = useState(null);
  const [tab, setTab] = useState('requests');

  useEffect(() => {
    base44.auth.isAuthenticated().then((ok) => {
      if (!ok) base44.auth.redirectToLogin(window.location.href);
      else base44.auth.me().then(setMe);
    });
  }, []);

  if (!me) return <p className="font-mono text-[11px] text-ruo-muted">Loading…</p>;
  if (me.role !== 'admin') return <p className="text-[13px] text-ruo-muted">This page is for MedRevolve admins.</p>;

  return (
    <div>
      <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-ruo-muted">B2B admin</p>
      <h1 className="mt-1 text-[26px] font-semibold tracking-tight">Wholesale and pharmacy accounts</h1>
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
      <div className="mt-8">
        {tab === 'requests' && <AdminRequests />}
        {tab === 'orders' && <AdminOrders />}
        {tab === 'prices' && <AdminPriceSheet />}
      </div>
    </div>
  );
}
