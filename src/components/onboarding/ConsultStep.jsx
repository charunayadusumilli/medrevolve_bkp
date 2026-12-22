import React, { useEffect, useRef, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import ConsultModePicker from '@/components/consult/ConsultModePicker';
import ConsultLaunch from '@/components/consult/ConsultLaunch';
import IntakeQuote from '@/components/consumer/journey/IntakeQuote';
import { findLane } from '@/lib/consumer/lanes';

const GOALS = [
  ['weight_loss', 'Weight management'],
  ['testosterone', 'Testosterone / hormone health'],
  ['hair', 'Hair loss'],
  ['skin', 'Skin and anti-aging'],
  ['mental_health', 'Mental health'],
  ['sexual_health', 'Sexual health'],
  ['general_wellness', 'General wellness'],
  ['other', 'Something else'],
];

// Each goal maps to the care lane whose treatment list is the catalog source
// for this intake's price summary. Goals without a lane show no quote.
const GOAL_LANES = {
  weight_loss: 'weight-loss',
  testosterone: 'mens-health',
  hair: 'hair',
  skin: 'skin',
  sexual_health: 'sexual-health',
  general_wellness: 'longevity',
};

const splitName = (full) => {
  const parts = String(full || '').trim().split(/\s+/).filter(Boolean);
  if (parts.length <= 1) return [parts[0] || '', ''];
  return [parts[0], parts.slice(1).join(' ')];
};

const input =
  'mt-1.5 w-full min-h-[48px] rounded-xl border border-[#E8E0D5] bg-white px-3.5 py-2.5 text-[15px] text-[#2D3A2D] outline-none focus:border-[#4A6741]';
const label = 'block text-xs font-semibold text-[#2D3A2D]';

export default function ConsultStep({ profileData, intakeId, onIntakeSaved }) {
  const [firstName, lastName] = splitName(profileData.full_name);
  const [form, setForm] = useState({
    first_name: firstName,
    last_name: lastName,
    tele_state: String(profileData.state || '').toUpperCase().slice(0, 2),
    primary_goal: '',
    medical_notes: '',
  });
  const [consultMode, setConsultMode] = useState('sync');
  const [testMode, setTestMode] = useState(true);
  const [exams, setExams] = useState([]);
  const [examId, setExamId] = useState('');
  const [savedId, setSavedId] = useState(intakeId || '');
  const [invite, setInvite] = useState(null);
  const [status, setStatus] = useState(intakeId ? 'intake_completed' : '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  // Selected treatment and the catalog price that goes onto the intake record
  // the consultation invite references. Never typed in by the patient.
  const [quote, setQuote] = useState(null);
  const orderRef = useRef(`MRQ-${Math.random().toString(36).slice(2, 8).toUpperCase()}`);
  const lane = findLane(GOAL_LANES[form.primary_goal]);

  useEffect(() => {
    base44.functions
      .invoke('qualiphyGetExams')
      .then((response) => setExams(response?.data?.exams || []))
      .catch(() => setExams([]));
  }, []);

  const set = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }));

  // A different goal means a different treatment list, so the quote starts clean
  // rather than carrying a price from the previous category.
  useEffect(() => {
    setQuote(null);
  }, [form.primary_goal]);

  const validate = () => {
    if (!form.first_name.trim() || !form.last_name.trim()) return 'Enter your first and last name.';
    if (!/^[A-Za-z]{2}$/.test(form.tele_state.trim())) return 'Enter your two-letter state code (e.g. NY).';
    if (!form.primary_goal) return 'Choose what you would like help with.';
    if (!testMode && !examId) return 'Choose the consultation type you need.';
    return '';
  };

  async function saveAndInvite() {
    const problem = validate();
    if (problem) {
      setError(problem);
      return;
    }
    setError('');
    setBusy(true);
    try {
      let id = savedId;
      if (!id) {
        const intake = await base44.entities.PatientIntake.create({
          email: profileData.email,
          first_name: form.first_name.trim(),
          last_name: form.last_name.trim(),
          dob: profileData.date_of_birth || undefined,
          phone_number: profileData.phone || undefined,
          tele_state: form.tele_state.trim().toUpperCase(),
          primary_goal: form.primary_goal,
          consult_mode: consultMode,
          selected_exam_ids: testMode ? [] : [Number(examId)].filter(Boolean),
          test_mode: testMode,
          qualiphy_status: 'intake_completed',
          selected_treatment_slugs: quote?.selected ? [quote.selected.slug] : [],
          quoted_amount_usd: quote?.selected?.price_published ? quote.selected.unit : undefined,
          quote_lines_json: JSON.stringify(
            (quote?.lines || []).map((line) => ({
              slug: line.slug,
              name: line.name,
              primary: line.primary,
              price_published: line.price_published,
              unit: line.unit,
            }))
          ),
          quote_captured_at: new Date().toISOString(),
          order_reference: orderRef.current,
          answers_json: JSON.stringify({
            profile: profileData,
            primary_goal: form.primary_goal,
            treatment: quote?.selected?.slug || null,
            order_reference: orderRef.current,
            medical_notes: form.medical_notes,
            consult_mode: consultMode,
            submitted_at: new Date().toISOString(),
          }),
        });
        id = intake?.id || '';
        if (!id) throw new Error('Your intake could not be saved.');
        setSavedId(id);
        onIntakeSaved?.(id);
      }
      setStatus('intake_completed');

      const response = await base44.functions.invoke('qualiphySendInvite', {
        first_name: form.first_name.trim(),
        last_name: form.last_name.trim(),
        email: profileData.email,
        dob: profileData.date_of_birth || undefined,
        phone_number: profileData.phone || undefined,
        tele_state: form.tele_state.trim().toUpperCase(),
        state: form.tele_state.trim().toUpperCase(),
        address_line_1: profileData.address || undefined,
        city: profileData.city || undefined,
        zip_code: profileData.zip_code || undefined,
        exams: testMode ? [] : [Number(examId)],
        consult_mode: consultMode,
        patient_intake_id: id,
        order_reference: orderRef.current,
        quoted_amount_usd: quote?.selected?.price_published ? quote.selected.unit : undefined,
        test_mode: testMode,
      });

      const data = response?.data;
      if (!data?.success) throw new Error(data?.error || 'The consultation link could not be created.');
      setInvite(data);
      setStatus('invited');
    } catch (requestError) {
      setError(requestError?.response?.data?.error || requestError?.message || 'Something went wrong. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-white p-8">
        <h2 className="text-xl font-light text-[#2D3A2D]">Your consultation intake</h2>
        <p className="mt-2 text-sm leading-relaxed text-[#5A6B5A]">
          This is saved first. Nothing is charged to see a provider, and a prescription is never guaranteed — a licensed
          provider reviews your intake and decides what is appropriate.
        </p>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div>
            <label className={label}>First name *</label>
            <input className={input} value={form.first_name} onChange={set('first_name')} autoComplete="given-name" />
          </div>
          <div>
            <label className={label}>Last name *</label>
            <input className={input} value={form.last_name} onChange={set('last_name')} autoComplete="family-name" />
          </div>
          <div>
            <label className={label}>Email</label>
            <input className={input} value={profileData.email} readOnly disabled />
          </div>
          <div>
            <label className={label}>Date of birth</label>
            <input className={input} value={profileData.date_of_birth} readOnly disabled />
          </div>
          <div>
            <label className={label}>Phone</label>
            <input className={input} value={profileData.phone} readOnly disabled />
          </div>
          <div>
            <label className={label}>State you are in for the visit (2 letters) *</label>
            <input
              className={input}
              maxLength={2}
              value={form.tele_state}
              onChange={(event) => setForm((c) => ({ ...c, tele_state: event.target.value.toUpperCase() }))}
              placeholder="NY"
            />
          </div>
        </div>

        <div className="mt-5 grid gap-4">
          <div>
            <label className={label}>What would you like help with? *</label>
            <select className={input} value={form.primary_goal} onChange={set('primary_goal')}>
              <option value="">Choose one</option>
              {GOALS.map(([value, text]) => (
                <option key={value} value={value}>
                  {text}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={label}>Medical intake — conditions, medications, allergies, anything the provider should know</label>
            <textarea
              className={`${input} min-h-[110px]`}
              value={form.medical_notes}
              onChange={set('medical_notes')}
              placeholder="No diagnosis is needed here. Do not include insurance IDs or payment details."
            />
          </div>
        </div>

        {lane && (
          <IntakeQuote
            slugs={lane.products}
            value={quote?.selected?.slug || ''}
            onChange={setQuote}
            note={`Quote reference ${orderRef.current}. This is the amount your consultation and order summary reference.`}
          />
        )}

        <div className="mt-6">
          <ConsultModePicker
            value={consultMode}
            onChange={setConsultMode}
            testMode={testMode}
            onTestMode={setTestMode}
          />
        </div>

        {!testMode && (
          <div className="mt-4">
            <label className={label}>Consultation type *</label>
            <select className={input} value={examId} onChange={(event) => setExamId(event.target.value)}>
              <option value="">{exams.length ? 'Choose a consultation' : 'Loading consultations…'}</option>
              {exams.map((exam) => (
                <option key={exam.id} value={exam.id}>
                  {exam.title}
                </option>
              ))}
            </select>
          </div>
        )}

        <button
          type="button"
          onClick={saveAndInvite}
          disabled={busy}
          className="mt-6 inline-flex min-h-[52px] items-center justify-center gap-2 rounded-full bg-[#4A6741] px-7 text-[15px] font-semibold text-white transition-colors hover:bg-[#3D5636] disabled:opacity-60"
        >
          {busy && <Loader2 className="h-4 w-4 animate-spin" />}
          {savedId ? 'Get my consultation link' : 'Save intake and get my consultation link'}
        </button>
        <p className="mt-2 text-xs leading-relaxed text-[#5A6B5A]">
          No card is required. Your intake is stored privately and is only used for your care.
        </p>
      </div>

      {(invite || error || status) && (
        <ConsultLaunch
          invite={invite}
          status={status}
          testMode={testMode}
          busy={busy}
          error={error}
          onRetry={savedId ? saveAndInvite : undefined}
          fallbackHref="/QualiphyConsult"
        />
      )}
    </div>
  );
}