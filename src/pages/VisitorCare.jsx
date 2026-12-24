import React, { useEffect, useMemo, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { ShieldCheck, Lock, Heart, Plane, FileCheck, CheckCircle2, ArrowRight, ArrowLeft, Upload, Loader2, AlertCircle, CalendarDays, MapPin, Users, Stethoscope } from 'lucide-react';

export const PLANS = [
  { id: 'atlas', name: 'Atlas America', carrier: 'WorldTrips / Tokio Marine HCC', network: 'UnitedHealthcare PPO', max: 'Up to $2M maximum under 65; $50,000 / $100,000 at ages 65-79', acute: 'Acute-onset cover for pre-existing conditions to age 79', m60: 241, m70: 494, tag: 'Best overall', blurb: 'The strongest all-round cover for most visiting parents.' },
  { id: 'safe-travels', name: 'Safe Travels USA Comprehensive', carrier: 'Trawick / Zurich', network: 'Comprehensive visitor plan', max: 'Comprehensive limits - see quote', acute: 'Acute-onset cover to age 89; cardiac caps apply at 70+', m60: 239, m70: 408, tag: 'Best for 70+ or cardiac history', blurb: 'The pick when a parent is 70 or older, or has a heart history.' },
  { id: 'patriot', name: 'Patriot America Plus', carrier: 'IMG', network: 'Comprehensive visitor plan', max: 'Comprehensive limits - see quote', acute: 'No acute-onset cover at age 70+', m60: 226, m70: 431, tag: '', blurb: 'Solid comprehensive cover for younger parents.' },
  { id: 'inf', name: 'INF Elite X', carrier: 'INF', network: 'Comprehensive visitor plan', max: 'Comprehensive limits - see quote', acute: 'Treatment for pre-existing conditions beyond acute onset', m60: 462, m70: 807, tag: 'For pre-existing conditions', blurb: 'For parents who may need treatment for a condition they already have.' },
  { id: 'visitors-protect', name: 'Visitors Protect', carrier: 'Visitors Protect', network: 'Comprehensive visitor plan', max: 'Comprehensive limits - see quote', acute: 'Pre-existing condition cover plus telemedicine', m60: 508, m70: 883, tag: 'Pre-existing + telemedicine', blurb: 'Pre-existing cover with telemedicine included.' },
  { id: 'visitorsecure', name: 'VisitorSecure', carrier: 'VisitorSecure', network: 'Fixed / limited benefit plan', max: 'Fixed benefit limits - see quote', acute: 'Pays fixed amounts per service', m60: 91, m70: 163, tag: 'Cheapest - basic backstop only', blurb: 'Basic backstop only: it pays fixed amounts per service, not full costs. Only choose this if budget is the main concern.' },
];

const US_STATES = ['AL','AK','AZ','AR','CA','CO','CT','DE','FL','GA','HI','ID','IL','IN','IA','KS','KY','LA','ME','MD','MA','MI','MN','MS','MO','MT','NE','NV','NH','NJ','NM','NY','NC','ND','OH','OK','OR','PA','RI','SC','SD','TN','TX','UT','VT','VA','WA','WV','WI','WY','DC'];
const NEEDS = ['Peace of mind if there is an emergency', 'Help if they get sick while they are here', 'Cover for a health problem they already have', 'Regular care and check-ups while they are here'];
const CARE_TYPES = ['Emergency care', 'Doctor visits', 'A hospital stay', 'Heart or blood pressure care', 'Diabetes or ongoing medicine care', 'Tests or scans', 'Help with a health problem they already have'];
const VISITS = ['None - hopefully no visits', '1 or 2 times', '3 to 5 times', 'More than 5 times', 'Not sure yet'];

function ageOn(dateStr, onStr) { if (!dateStr || !onStr) return null; const b = new Date(dateStr); const o = new Date(onStr); if (isNaN(b) || isNaN(o)) return null; let a = o.getFullYear() - b.getFullYear(); const m = o.getMonth() - b.getMonth(); if (m < 0 || (m === 0 && o.getDate() < b.getDate())) a--; return a; }
function mrzDate(s) { if (!/^\d{6}$/.test(s)) return ''; const yy = parseInt(s.slice(0, 2), 10); const yyyy = yy >= 30 ? 1900 + yy : 2000 + yy; return yyyy + '-' + s.slice(2, 4) + '-' + s.slice(4, 6); }
function parseMRZ(text) {
  const lines = String(text || '').toUpperCase().replace(/[^A-Z0-9<\n]/g, '').split('\n').map((l) => l.trim()).filter(Boolean);
  const out = {}; const l1 = lines.find((l) => l.startsWith('P<')) || lines[0] || ''; const l2 = lines.find((l) => l !== l1 && l.length >= 30) || lines[1] || '';
  if (l1) { const rest = l1.slice(5); const parts = rest.split('<<'); const surname = (parts[0] || '').replace(/</g, ' ').trim(); const given = (parts[1] || '').replace(/</g, ' ').trim(); if (surname || given) out.name = (given + ' ' + surname).trim(); }
  if (l2 && l2.length >= 27) { out.passport_number = l2.slice(0, 9).replace(/</g, ''); out.nationality = l2.slice(10, 13).replace(/</g, ''); out.date_of_birth = mrzDate(l2.slice(13, 19)); out.passport_expiry_date = mrzDate(l2.slice(21, 27)); }
  return out;
}
function money(n) { return '$' + Math.round(n).toLocaleString('en-US'); }
const emptyTraveler = () => ({ name: '', date_of_birth: '', passport_number: '', passport_issue_date: '', passport_expiry_date: '', nationality: '', passport_file_url: '', mrz: '', extracted: false, uploading: false, uploadError: '' });

export default function VisitorCare() {
  const [step, setStep] = useState(0);
  const [signedIn, setSignedIn] = useState(false);
  const [sponsor, setSponsor] = useState({ name: '', email: '', travelers: 'one', signin: 'google' });
  const [travelers, setTravelers] = useState([emptyTraveler(), emptyTraveler()]);
  const [trip, setTrip] = useState({ arrival_date: '', departure_date: '', stay_months: 3, useExactDates: false, city: '', state: '' });
  const [answers, setAnswers] = useState({ need_main: '', need_other: '', care_types: [], doctor_visits: '', conditions: [], conditions_other: '', bringing_medications: '', medications_list: '', needs_us_refills: '' });
  const [telehealthAnswer, setTelehealthAnswer] = useState('');
  const [includeBackstop, setIncludeBackstop] = useState(false);
  const [chosenPath, setChosenPath] = useState('');
  const [programsInterest, setProgramsInterest] = useState([]);
  const [deductible, setDeductible] = useState('250');
  const [compare, setCompare] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submittedId, setSubmittedId] = useState('');
  const [error, setError] = useState('');
  useEffect(() => { (async () => { try { const ok = await base44.auth.isAuthenticated(); setSignedIn(!!ok); if (ok) { const me = await base44.auth.me(); if (me?.email) setSponsor((s) => ({ ...s, email: s.email || me.email, name: s.name || me.display_name || me.full_name || '' })); } } catch {} })(); }, []);
  const count = sponsor.travelers === 'both' ? 2 : 1;
  const stayDays = useMemo(() => { if (trip.useExactDates && trip.arrival_date && trip.departure_date) { const d = Math.round((new Date(trip.departure_date) - new Date(trip.arrival_date)) / 86400000); return d > 0 ? d : 0; } return trip.stay_months * 30; }, [trip]);
  const ages = travelers.slice(0, count).map((t) => ageOn(t.date_of_birth, trip.arrival_date || new Date().toISOString().slice(0, 10)));
  const oldestAge = ages.filter((a) => a !== null).length ? Math.max(...ages.filter((a) => a !== null)) : null;
  function monthlyFor(plan, age) { if (age === null) return plan.m60; if (age < 65) return plan.m60; return plan.m70; }
  function planTotals(plan) { const monthly = ages.map((a) => monthlyFor(plan, a)).reduce((s, v) => s + v, 0); const perDay = monthly / 30; return { monthly, perDay, total: perDay * (stayDays || 0), total6mo: perDay * 180 }; }
  const recommendedId = useMemo(() => { const pre = answers.need_main.includes('already have') || answers.care_types.includes('Help with a health problem they already have'); const cardiac = answers.care_types.includes('Heart or blood pressure care'); if (pre) return 'inf'; if (oldestAge !== null && oldestAge >= 70) return 'safe-travels'; if (cardiac && oldestAge !== null && oldestAge >= 65) return 'safe-travels'; return 'atlas'; }, [answers, oldestAge]);
  const highRiskReasons = [];
  if (answers.conditions.includes('Heart condition')) highRiskReasons.push('a heart condition');
  if (answers.conditions.includes('Diabetes')) highRiskReasons.push('diabetes');
  if (answers.conditions.includes('Blood pressure')) highRiskReasons.push('blood pressure');
  if (answers.care_types.includes('A hospital stay')) highRiskReasons.push('a possible hospital stay');
  if (answers.need_main.includes('already have')) highRiskReasons.push('a health problem they already have');
  const highRisk = highRiskReasons.length > 0;
  const recommendedPath = highRisk ? 'full' : 'comfort';
  const backstopPlan = PLANS.find((p) => p.id === 'visitorsecure');
  useEffect(() => { if (!selectedPlan) setSelectedPlan(recommendedId); }, [recommendedId]);
  useEffect(() => { if (!chosenPath) setChosenPath(recommendedPath); }, [recommendedPath]);
  const matchedPrograms = [];
  if (oldestAge === null || oldestAge >= 55) matchedPrograms.push({ id: 'longevity', label: 'Longevity and wellness programs', note: 'Ways to stay active and well during the stay.' });
  if (oldestAge === null || (oldestAge >= 45 && oldestAge <= 80)) matchedPrograms.push({ id: 'hormone-energy', label: 'Hormone and energy support', note: 'For energy and everyday wellbeing — ask about it during the stay.' });
  if (answers.conditions.includes('Sleep apnea / uses a CPAP machine')) matchedPrograms.push({ id: 'sleep', label: 'Sleep support', note: 'Help with sleep, CPAP follow-up and equipment or refill help during the stay.' });
  if (answers.conditions.includes('Heart condition') || answers.conditions.includes('Blood pressure')) matchedPrograms.push({ id: 'heart-followup', label: 'Heart and blood pressure follow-up', note: 'Everyday follow-up care to ask about during the stay.' });
  if (answers.conditions.includes('Diabetes')) matchedPrograms.push({ id: 'diabetes-support', label: 'Diabetes care support', note: 'Everyday diabetes follow-up to ask about during the stay.' });
  if (answers.conditions.includes('Mobility help')) matchedPrograms.push({ id: 'mobility', label: 'Mobility support', note: 'Help getting around and staying active during the stay.' });
  const recommended = PLANS.find((p) => p.id === recommendedId);
  const orderedPlans = [recommended, ...PLANS.filter((p) => p.id !== recommendedId)];
  const setTraveler = (i, patch) => setTravelers((ts) => ts.map((t, j) => (j === i ? { ...t, ...patch } : t)));
  async function handleUpload(i, file) { if (!file) return; setTraveler(i, { uploading: true, uploadError: '' }); try { const { file_url } = await base44.integrations.Core.UploadFile({ file }); setTraveler(i, { passport_file_url: file_url, uploading: false }); } catch (e) { setTraveler(i, { uploading: false, uploadError: 'Upload did not work. Please try again, or continue and add the details below.' }); } }
  function applyMRZ(i) { const parsed = parseMRZ(travelers[i].mrz); if (!parsed.name && !parsed.date_of_birth && !parsed.passport_number) { setError('We could not read those passport lines. Please check the two lines at the bottom of the passport photo page, or fill in the details below.'); return; } setError(''); setTraveler(i, { ...parsed, extracted: true }); }
  function canStart() { return sponsor.name.trim() && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(sponsor.email); }
  function startNext() { if (!canStart()) { setError('Please add your name and a valid email address.'); return; } setError(''); if (!signedIn) { try { window.sessionStorage.setItem('visitor_care_sponsor', JSON.stringify(sponsor)); } catch {} base44.auth.redirectToLogin(window.location.origin + '/visitor-care'); return; } setStep(2); }
  function canPassport() { return travelers.slice(0, count).every((t) => t.name.trim() && t.date_of_birth && t.passport_number.trim() && t.passport_expiry_date); }
  function canTrip() { return trip.arrival_date && stayDays > 0 && stayDays <= 186 && trip.city.trim() && trip.state; }
  function canQuestions() { return answers.need_main && answers.care_types.length > 0 && answers.doctor_visits; }
  async function submit() {
    setSubmitting(true); setSubmitError('');
    const sel = PLANS.find((p) => p.id === selectedPlan) || recommended;
    const isComfort = chosenPath === 'comfort';
    const comfortLabel = 'Comfort first - MedRevolve telehealth visits for everyday care' + (includeBackstop ? ' + VisitorSecure emergency backstop' : ' (no emergency backstop chosen)');
    const fullLabel = recommended.name;
    const payload = { sponsor_name: sponsor.name.trim(), sponsor_email: sponsor.email.trim(), signin_method: sponsor.signin, travelers_count: count, traveler1_name: travelers[0].name, traveler1_date_of_birth: travelers[0].date_of_birth, traveler1_passport_number: travelers[0].passport_number, traveler1_passport_issue_date: travelers[0].passport_issue_date || '', traveler1_passport_expiry_date: travelers[0].passport_expiry_date, traveler1_nationality: travelers[0].nationality, traveler1_passport_file_url: travelers[0].passport_file_url, traveler2_name: count === 2 ? travelers[1].name : '', traveler2_date_of_birth: count === 2 ? travelers[1].date_of_birth : '', traveler2_passport_number: count === 2 ? travelers[1].passport_number : '', traveler2_passport_issue_date: count === 2 ? travelers[1].passport_issue_date : '', traveler2_passport_expiry_date: count === 2 ? travelers[1].passport_expiry_date : '', traveler2_nationality: count === 2 ? travelers[1].nationality : '', traveler2_passport_file_url: count === 2 ? travelers[1].passport_file_url : '', arrival_date: trip.arrival_date, departure_date: trip.departure_date || '', stay_months: trip.useExactDates ? Math.max(1, Math.ceil(stayDays / 30)) : trip.stay_months, stay_days: stayDays, stay_city: trip.city.trim(), stay_state: trip.state, need_main: answers.need_main, need_main_other: answers.need_other, care_types: answers.care_types, doctor_visits_expected: answers.doctor_visits, recommended_plan: recommendedPath === 'comfort' ? comfortLabel : fullLabel, selected_plan: isComfort ? comfortLabel : sel.name, estimated_total: Math.round(isComfort ? (includeBackstop ? planTotals(backstopPlan).total : 0) : planTotals(sel).total), telehealth_visits_included: telehealthAnswer === 'yes', bringing_medications_from_india: answers.bringing_medications, medications_list: answers.medications_list, needs_us_refills: answers.needs_us_refills === 'yes', conditions: answers.conditions, conditions_other: answers.conditions_other, programs_interest: programsInterest, chosen_path: chosenPath };
    try { const res = await base44.functions.invoke('submitVisitorCare', payload); if (res?.data?.id) { setSubmittedId(res.data.id); setStep(6); } else { setSubmitError('We could not save your request just now. Please try again.'); } } catch (e) { setSubmitError((e?.response?.data?.error || e?.message || 'We could not save your request just now. Please try again.')); } finally { setSubmitting(false); }
  }
  const stepsLabel = ['Welcome', 'Your details', 'Passport - secured', 'Trip', 'Three questions', 'Your plans'];
  if (step === 6) return (<div className="min-h-screen bg-[#F7F5F0] px-4 py-16"><div className="mx-auto max-w-2xl rounded-3xl bg-white p-8 sm:p-12 text-center shadow-sm border border-[#E8E0D5]"><CheckCircle2 className="mx-auto h-14 w-14 text-[#4A6741]" /><h1 className="mt-4 text-3xl font-bold text-[#2D3A2D]">Thank you, {sponsor.name.split(' ')[0]}.</h1><p className="mt-3 text-lg text-[#5A6B5A] leading-relaxed">We have your request. MedRevolve will prepare your options and send them to {sponsor.email} for a simple click-to-approve — before anything is purchased.</p><p className="mt-3 text-[#5A6B5A]">Nothing has been purchased yet, and nothing will be charged without your approval. MedRevolve arranges both the insurance and the telehealth visits and keeps the paperwork in one file.</p>{submittedId && <p className="mt-6 text-sm text-gray-500">Your reference: {submittedId}</p>}<p className="mt-2 text-sm text-gray-500">Chosen path: {chosenPath === 'comfort' ? 'Comfort first' : 'Full cover'} · Telehealth visits: {telehealthAnswer === 'yes' ? 'Yes' : 'No'}</p></div></div>);
  return (<div className="min-h-screen bg-[#F7F5F0] text-[#2D3A2D]"><div className="mx-auto max-w-3xl px-4 py-10 sm:py-14"><div className="text-center"><p className="text-sm font-bold tracking-[0.2em] text-[#4A6741] uppercase">MedRevolve</p><h1 className="mt-2 text-4xl sm:text-5xl font-bold leading-tight">Parents Visitor Care</h1><p className="mt-4 text-xl text-[#5A6B5A] leading-relaxed">Visitor insurance for your parents visiting the USA, arranged by MedRevolve. We handle the insurance and the paperwork.</p><p className="mt-2 text-[#5A6B5A]">Emergency-first. Senior-friendly. Very easy.</p></div>
  {step > 0 && (<div className="mt-8 flex flex-wrap justify-center gap-2">{stepsLabel.map((l, i) => (<span key={l} className={"rounded-full px-3 py-1 text-xs font-semibold " + (i === step ? 'bg-[#4A6741] text-white' : i < step ? 'bg-[#E8E0D5] text-[#2D3A2D]' : 'bg-white text-gray-400 border border-gray-200')}>{i + 1}. {l}</span>))}</div>)}
  {error && <div className="mt-6 flex gap-2 rounded-xl bg-red-50 border border-red-200 p-4 text-sm text-red-700"><AlertCircle className="h-5 w-5 shrink-0" />{error}</div>}
// __APPEND3__
