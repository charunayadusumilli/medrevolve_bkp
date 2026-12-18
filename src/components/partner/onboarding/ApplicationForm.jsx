import React, { useMemo, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Loader2 } from 'lucide-react';
import { PARTNER_ROLES, SERVICE_OPTIONS, US_STATES } from '@/lib/partner/roles';

const ENTITY_TYPES = ['Professional Corporation', 'LLC', 'C-Corporation', 'S-Corporation', 'Partnership', 'Sole Proprietor', 'Other'];

export default function ApplicationForm({ application, onSaved }) {
  const [form, setForm] = useState({
    partner_role: application?.partner_role || '',
    applicant_name: application?.applicant_name || '',
    legal_entity_name: application?.legal_entity_name || '',
    dba_name: application?.dba_name || '',
    entity_type: application?.entity_type || '',
    state_of_formation: application?.state_of_formation || '',
    ein_last4: application?.ein_last4 || '',
    contact_phone: application?.contact_phone || '',
    website: application?.website || '',
    npi: application?.npi || '',
    licenses: application?.licenses || [],
    states_serviced: (application?.states_serviced || []).join(', '),
    services: application?.services || [],
    ownership: application?.ownership || [],
    scope_acknowledged: application?.scope_acknowledged || false,
  });
  const [step, setStep] = useState(application ? Math.max(application.progress_step || 1, 1) : 0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const config = form.partner_role ? PARTNER_ROLES[form.partner_role] : null;

  const steps = useMemo(() => {
    if (!form.partner_role) return ['role'];
    return ['entity', 'licences', 'services', ...(config?.needsOwnership ? ['ownership'] : []), 'review'];
  }, [form.partner_role, config]);

  const current = steps[Math.min(step, steps.length - 1)];
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const persist = async (extra = {}) => {
    setBusy(true);
    setError('');
    try {
      const res = await base44.functions.invoke('partnerOnboarding', {
        action: 'save',
        application_id: application?.id,
        partner_role: form.partner_role,
        applicant_name: form.applicant_name,
        legal_entity_name: form.legal_entity_name,
        dba_name: form.dba_name,
        entity_type: form.entity_type,
        state_of_formation: form.state_of_formation,
        ein_last4: form.ein_last4,
        contact_phone: form.contact_phone,
        website: form.website,
        npi: form.npi,
        licenses: form.licenses,
        states_serviced: form.states_serviced.split(',').map((s) => s.trim().toUpperCase()).filter(Boolean),
        services: form.services,
        ownership: form.ownership,
        scope_acknowledged: form.scope_acknowledged,
        progress_step: Math.min(step + 1, steps.length - 1),
        ...extra,
      });
      onSaved(res.data);
      setStep((s) => Math.min(s + 1, steps.length - 1));
    } catch (err) {
      setError(err?.response?.data?.error || 'That did not save. Try again.');
    } finally {
      setBusy(false);
    }
  };

  const submit = async () => {
    setBusy(true);
    setError('');
    try {
      await base44.functions.invoke('partnerOnboarding', {
        action: 'save',
        application_id: application?.id,
        scope_acknowledged: form.scope_acknowledged,
      });
      const res = await base44.functions.invoke('partnerOnboarding', { action: 'submit', application_id: application?.id });
      onSaved(res.data);
    } catch (err) {
      setError(err?.response?.data?.error || 'That did not submit. Try again.');
    } finally {
      setBusy(false);
    }
  };

  const inputClass = 'mt-1 w-full border-b border-site-line bg-transparent py-2 text-[14px] text-site-moss outline-none focus:border-site-rust';
  const labelClass = 'text-[11px] font-semibold uppercase tracking-[0.12em] text-site-greige';

  return (
    <div className="border-t border-site-line pt-6">
      <ol className="flex flex-wrap gap-x-5 gap-y-2">
        {steps.map((s, i) => (
          <li key={s} className={`border-b pb-0.5 text-[11.5px] ${i === step ? 'border-site-rust font-semibold text-site-moss' : 'border-transparent text-site-greige'}`}>
            {String(i + 1).padStart(2, '0')} {s}
          </li>
        ))}
      </ol>

      <div className="mt-6">
        {current === 'role' && (
          <fieldset>
            <legend className="font-display text-[22px] font-light tracking-tight text-site-moss">Which track are you applying for?</legend>
            <div className="mt-4 border-t border-site-line">
              {Object.entries(PARTNER_ROLES).map(([key, role]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => { set('partner_role', key); setStep(1); }}
                  className="flex w-full items-start justify-between gap-4 border-b border-site-line py-4 text-left hover:bg-site-surface"
                >
                  <span>
                    <span className="block text-[14px] font-medium text-site-moss">{role.label}</span>
                    <span className="mt-0.5 block text-[12px] leading-relaxed text-site-greige">{role.blurb}</span>
                  </span>
                  <span className="text-[11px] font-semibold uppercase tracking-wide text-site-rust">Select</span>
                </button>
              ))}
            </div>
          </fieldset>
        )}

        {current === 'entity' && (
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className={labelClass}>Your name</span>
              <input value={form.applicant_name} onChange={(e) => set('applicant_name', e.target.value)} className={inputClass} autoComplete="name" />
            </label>
            <label className="block">
              <span className={labelClass}>Legal entity or practice name</span>
              <input value={form.legal_entity_name} onChange={(e) => set('legal_entity_name', e.target.value)} className={inputClass} />
            </label>
            <label className="block">
              <span className={labelClass}>DBA (optional)</span>
              <input value={form.dba_name} onChange={(e) => set('dba_name', e.target.value)} className={inputClass} />
            </label>
            <label className="block">
              <span className={labelClass}>Entity type</span>
              <select value={form.entity_type} onChange={(e) => set('entity_type', e.target.value)} className={inputClass}>
                <option value="">Select</option>
                {ENTITY_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </label>
            <label className="block">
              <span className={labelClass}>State of formation</span>
              <select value={form.state_of_formation} onChange={(e) => set('state_of_formation', e.target.value)} className={inputClass}>
                <option value="">Select</option>
                {US_STATES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </label>
            <label className="block">
              <span className={labelClass}>EIN last four</span>
              <input value={form.ein_last4} onChange={(e) => set('ein_last4', e.target.value.replace(/\D/g, '').slice(0, 4))} className={inputClass} inputMode="numeric" />
            </label>
            <label className="block">
              <span className={labelClass}>Contact phone</span>
              <input value={form.contact_phone} onChange={(e) => set('contact_phone', e.target.value)} className={inputClass} autoComplete="tel" />
            </label>
            <label className="block">
              <span className={labelClass}>Website (optional)</span>
              <input value={form.website} onChange={(e) => set('website', e.target.value)} className={inputClass} />
            </label>
            <label className="block">
              <span className={labelClass}>NPI (optional)</span>
              <input value={form.npi} onChange={(e) => set('npi', e.target.value.replace(/\D/g, '').slice(0, 10))} className={inputClass} inputMode="numeric" />
            </label>
            <p className="sm:col-span-2 text-[11px] leading-relaxed text-site-greige">
              Only the last four digits of the EIN are kept here. Full tax identifiers belong on the W-9 you upload.
            </p>
          </div>
        )}

        {current === 'licences' && (
          <div>
            <div className="border-t border-site-line">
              {form.licenses.map((lic, i) => (
                <div key={i} className="grid gap-2 border-b border-site-line py-3 sm:grid-cols-[90px_1fr_1fr_150px_auto]">
                  <select
                    value={lic.state || ''}
                    onChange={(e) => set('licenses', form.licenses.map((x, j) => (j === i ? { ...x, state: e.target.value } : x)))}
                    className={inputClass}
                  >
                    <option value="">State</option>
                    {US_STATES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                  <input
                    value={lic.license_type || ''}
                    placeholder="Licence type"
                    onChange={(e) => set('licenses', form.licenses.map((x, j) => (j === i ? { ...x, license_type: e.target.value } : x)))}
                    className={inputClass}
                  />
                  <input
                    value={lic.license_number || ''}
                    placeholder="Licence number"
                    onChange={(e) => set('licenses', form.licenses.map((x, j) => (j === i ? { ...x, license_number: e.target.value } : x)))}
                    className={inputClass}
                  />
                  <input
                    type="date"
                    value={lic.expires_on || ''}
                    onChange={(e) => set('licenses', form.licenses.map((x, j) => (j === i ? { ...x, expires_on: e.target.value } : x)))}
                    className={inputClass}
                  />
                  <button
                    type="button"
                    onClick={() => set('licenses', form.licenses.filter((_, j) => j !== i))}
                    className="self-end pb-2 text-[11px] font-semibold text-red-700"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={() => set('licenses', [...form.licenses, { state: '', license_type: '', license_number: '', expires_on: '' }])}
              className="mt-3 border-b border-site-moss pb-0.5 text-[12px] font-semibold text-site-moss"
            >
              Add a licence
            </button>
            <label className="mt-6 block">
              <span className={labelClass}>States you will serve (comma separated)</span>
              <input value={form.states_serviced} onChange={(e) => set('states_serviced', e.target.value)} placeholder="TX, FL, AZ" className={inputClass} />
            </label>
          </div>
        )}

        {current === 'services' && (
          <fieldset>
            <legend className={labelClass}>Services you will perform or provide</legend>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {SERVICE_OPTIONS.map((s) => {
                const checked = form.services.includes(s);
                return (
                  <label key={s} className="flex items-center gap-2 text-[13px] text-site-moss">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={(e) => set('services', e.target.checked ? [...form.services, s] : form.services.filter((x) => x !== s))}
                      className="h-4 w-4 accent-site-rust"
                    />
                    {s}
                  </label>
                );
              })}
            </div>
          </fieldset>
        )}

        {current === 'ownership' && (
          <div>
            <div className="border-t border-site-line">
              {form.ownership.map((owner, i) => (
                <div key={i} className="grid gap-2 border-b border-site-line py-3 sm:grid-cols-[1fr_1fr_100px_auto_auto]">
                  <input
                    value={owner.name || ''}
                    placeholder="Name"
                    onChange={(e) => set('ownership', form.ownership.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)))}
                    className={inputClass}
                  />
                  <input
                    value={owner.title || ''}
                    placeholder="Title"
                    onChange={(e) => set('ownership', form.ownership.map((x, j) => (j === i ? { ...x, title: e.target.value } : x)))}
                    className={inputClass}
                  />
                  <input
                    value={owner.ownership_pct ?? ''}
                    placeholder="%"
                    inputMode="numeric"
                    onChange={(e) => set('ownership', form.ownership.map((x, j) => (j === i ? { ...x, ownership_pct: Number(e.target.value.replace(/\D/g, '')) } : x)))}
                    className={inputClass}
                  />
                  <label className="flex items-center gap-1.5 self-end pb-2 text-[11px] text-site-greige">
                    <input
                      type="checkbox"
                      checked={owner.control_person === true}
                      onChange={(e) => set('ownership', form.ownership.map((x, j) => (j === i ? { ...x, control_person: e.target.checked } : x)))}
                      className="h-3.5 w-3.5 accent-site-rust"
                    />
                    Control
                  </label>
                  <button
                    type="button"
                    onClick={() => set('ownership', form.ownership.filter((_, j) => j !== i))}
                    className="self-end pb-2 text-[11px] font-semibold text-red-700"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={() => set('ownership', [...form.ownership, { name: '', title: '', ownership_pct: 0, control_person: false }])}
              className="mt-3 border-b border-site-moss pb-0.5 text-[12px] font-semibold text-site-moss"
            >
              Add an owner or control person
            </button>
            <p className="mt-3 text-[11px] leading-relaxed text-site-greige">
              Names, titles, percentages and control roles only. Do not enter identifiers here.
            </p>
          </div>
        )}

        {current === 'review' && (
          <div>
            <dl className="grid gap-3 border-t border-site-line pt-4 text-[12.5px] sm:grid-cols-2">
              <div><dt className="text-site-greige">Track</dt><dd className="text-site-moss">{config?.label}</dd></div>
              <div><dt className="text-site-greige">Entity</dt><dd className="text-site-moss">{form.legal_entity_name || '—'}</dd></div>
              <div><dt className="text-site-greige">States served</dt><dd className="text-site-moss">{form.states_serviced || '—'}</dd></div>
              <div><dt className="text-site-greige">Licences listed</dt><dd className="text-site-moss">{form.licenses.length}</dd></div>
              <div><dt className="text-site-greige">Services</dt><dd className="text-site-moss">{form.services.join(', ') || '—'}</dd></div>
              <div><dt className="text-site-greige">Owners listed</dt><dd className="text-site-moss">{form.ownership.length}</dd></div>
            </dl>

            <label className="mt-5 flex items-start gap-3 text-[12px] leading-relaxed text-site-greige">
              <input
                type="checkbox"
                checked={form.scope_acknowledged}
                onChange={(e) => set('scope_acknowledged', e.target.checked)}
                className="mt-0.5 h-4 w-4 accent-site-rust"
              />
              I understand that no clinical tools, patient information or workspace access unlock until the agreement,
              credentialing and BAA are verified, and that verification is done by MedRevolve Corporation, not by this
              form.
            </label>

            <div className="mt-5 flex items-center justify-between border-t border-site-line pt-4">
              <button type="button" onClick={() => setStep((s) => Math.max(s - 1, 0))} className="text-[12px] text-site-greige underline underline-offset-4">
                Back
              </button>
              <button
                type="button"
                onClick={submit}
                disabled={busy || !form.scope_acknowledged}
                className="inline-flex items-center gap-2 rounded-full bg-site-moss px-5 py-2.5 text-[12.5px] font-semibold text-site-cream disabled:opacity-50"
              >
                {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                Submit application
              </button>
            </div>
          </div>
        )}
      </div>

      {error && <p className="mt-4 text-[12.5px] text-red-600">{error}</p>}

      {current !== 'role' && current !== 'review' && (
        <div className="mt-6 flex items-center justify-between border-t border-site-line pt-4">
          <button type="button" onClick={() => setStep((s) => Math.max(s - 1, 0))} className="text-[12px] text-site-greige underline underline-offset-4">
            Back
          </button>
          <button
            type="button"
            onClick={() => persist()}
            disabled={busy}
            className="inline-flex items-center gap-2 rounded-full bg-site-moss px-5 py-2.5 text-[12.5px] font-semibold text-site-cream disabled:opacity-50"
          >
            {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            Save and continue
          </button>
        </div>
      )}
    </div>
  );
}