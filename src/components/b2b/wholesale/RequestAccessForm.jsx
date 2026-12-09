import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { US_STATES } from '@/lib/storefront/catalog';
import { ACCOUNT_TYPES, SERVICES, VOLUMES } from '@/lib/b2b/pricing';

const input =
  'h-10 w-full border border-ruo-line bg-ruo-surface px-3 text-[13px] outline-none focus:border-ruo-accent';
const area =
  'min-h-[84px] w-full border border-ruo-line bg-ruo-surface px-3 py-2 text-[13px] outline-none focus:border-ruo-accent';
const label = 'mb-1 block font-mono text-[9px] uppercase tracking-[0.14em] text-ruo-muted';

const PHARMACY_TYPES = ['Pharmacy', 'Compounding pharmacy (503A)', 'Outsourcing facility (503B)'];

export default function RequestAccessForm({ userEmail, onDone }) {
  const [v, setV] = useState({
    business_name: '',
    account_type: ACCOUNT_TYPES[0],
    services_requested: ['wholesale_pricing', 'bulk_ordering'],
    ein: '',
    website: '',
    address: '',
    city: '',
    state: '',
    zip_code: '',
    license_number: '',
    npi_number: '',
    states_serviced: '',
    monthly_volume: VOLUMES[0],
    products_of_interest: '',
    integration_needs: '',
    contact_name: '',
    email: userEmail || '',
    phone: '',
    ruo_acknowledged: false,
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const set = (k) => (e) => setV({ ...v, [k]: e.target.value });
  const toggle = (key) =>
    setV({
      ...v,
      services_requested: v.services_requested.includes(key)
        ? v.services_requested.filter((s) => s !== key)
        : [...v.services_requested, key],
    });

  const isPharmacy = PHARMACY_TYPES.includes(v.account_type);
  const wantsIntegration = v.services_requested.includes('pharmacy_integration');

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (!v.services_requested.length) return setError('Pick at least one service.');
    if (!v.ruo_acknowledged) return setError('Please confirm the research-use terms.');
    if (isPharmacy && !v.license_number.trim()) return setError('Add your pharmacy license number.');
    setBusy(true);
    try {
      const record = await base44.entities.RUOWholesaleApplication.create({
        ...v,
        user_email: userEmail,
        source: 'b2b_portal',
        status: 'new',
      });
      onDone(record);
    } catch (err) {
      setError(err?.message || 'The request could not be sent.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-8 border border-ruo-line bg-ruo-surface p-6">
      <fieldset>
        <legend className="text-[15px] font-semibold">What you need</legend>
        <div className="mt-3 flex flex-wrap gap-2">
          {SERVICES.map((s) => (
            <button
              type="button"
              key={s.key}
              onClick={() => toggle(s.key)}
              className={`border px-3 py-2 font-mono text-[10px] uppercase tracking-[0.12em] ${v.services_requested.includes(s.key) ? 'border-ruo-ink bg-ruo-ink text-ruo-bg' : 'border-ruo-line text-ruo-muted'}`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset className="grid gap-4 sm:grid-cols-2">
        <legend className="mb-3 text-[15px] font-semibold sm:col-span-2">Business</legend>
        <div className="sm:col-span-2">
          <label className={label}>Legal business name</label>
          <input required value={v.business_name} onChange={set('business_name')} className={input} />
        </div>
        <div>
          <label className={label}>Business type</label>
          <select value={v.account_type} onChange={set('account_type')} className={input}>
            {ACCOUNT_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
        <div>
          <label className={label}>EIN</label>
          <input required placeholder="XX-XXXXXXX" value={v.ein} onChange={set('ein')} className={input} />
        </div>
        <div className="sm:col-span-2">
          <label className={label}>Registered street address (orders ship only here)</label>
          <input required value={v.address} onChange={set('address')} className={input} />
        </div>
        <div>
          <label className={label}>City</label>
          <input required value={v.city} onChange={set('city')} className={input} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={label}>State</label>
            <select required value={v.state} onChange={set('state')} className={input}>
              <option value="">—</option>
              {US_STATES.map((s) => <option key={s.code} value={s.code}>{s.code}</option>)}
            </select>
          </div>
          <div>
            <label className={label}>ZIP</label>
            <input required value={v.zip_code} onChange={set('zip_code')} className={input} />
          </div>
        </div>
        <div className="sm:col-span-2">
          <label className={label}>Website (optional)</label>
          <input value={v.website} onChange={set('website')} className={input} />
        </div>
      </fieldset>

      <fieldset className="grid gap-4 sm:grid-cols-2">
        <legend className="mb-3 text-[15px] font-semibold sm:col-span-2">Licensing</legend>
        <div>
          <label className={label}>State license number{isPharmacy ? '' : ' (if any)'}</label>
          <input value={v.license_number} onChange={set('license_number')} className={input} />
        </div>
        <div>
          <label className={label}>Organization NPI (if any)</label>
          <input value={v.npi_number} onChange={set('npi_number')} className={input} />
        </div>
        <div className="sm:col-span-2">
          <label className={label}>States you ship to or dispense in</label>
          <input value={v.states_serviced} onChange={set('states_serviced')} className={input} />
        </div>
      </fieldset>

      <fieldset className="grid gap-4">
        <legend className="mb-3 text-[15px] font-semibold">Volume and products</legend>
        <div>
          <label className={label}>Expected monthly volume</label>
          <select value={v.monthly_volume} onChange={set('monthly_volume')} className={input}>
            {VOLUMES.map((x) => <option key={x} value={x}>{x}</option>)}
          </select>
        </div>
        <div>
          <label className={label}>Products or categories you need</label>
          <textarea value={v.products_of_interest} onChange={set('products_of_interest')} className={area} />
        </div>
        {(wantsIntegration || isPharmacy) && (
          <div>
            <label className={label}>Integration: how you want to receive orders, and the system you use</label>
            <textarea
              placeholder="Order portal, API and webhooks, eRx, or file drop"
              value={v.integration_needs}
              onChange={set('integration_needs')}
              className={area}
            />
          </div>
        )}
      </fieldset>

      <fieldset className="grid gap-4 sm:grid-cols-3">
        <legend className="mb-3 text-[15px] font-semibold sm:col-span-3">Contact</legend>
        <div>
          <label className={label}>Name</label>
          <input required value={v.contact_name} onChange={set('contact_name')} className={input} />
        </div>
        <div>
          <label className={label}>Email</label>
          <input required type="email" value={v.email} onChange={set('email')} className={input} />
        </div>
        <div>
          <label className={label}>Phone</label>
          <input required value={v.phone} onChange={set('phone')} className={input} />
        </div>
      </fieldset>

      <label className="flex items-start gap-3 text-[12px] leading-relaxed">
        <input
          type="checkbox"
          checked={v.ruo_acknowledged}
          onChange={(e) => setV({ ...v, ruo_acknowledged: e.target.checked })}
          className="mt-1"
        />
        <span>
          I understand that research-use-only products are sold for laboratory research and are not for human or
          veterinary use, and that orders ship only to the registered business address above.
        </span>
      </label>

      {error && <p className="text-[12px] text-ruo-warn">{error}</p>}

      <button
        type="submit"
        disabled={busy}
        className="bg-ruo-ink px-6 py-3 font-mono text-[10px] uppercase tracking-[0.16em] text-ruo-bg disabled:opacity-50"
      >
        {busy ? 'Sending…' : 'Send request for review'}
      </button>
    </form>
  );
}
