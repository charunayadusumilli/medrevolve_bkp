import React, { useState } from 'react';
import { Phone, HeartHandshake } from 'lucide-react';
import { base44 } from '@/api/base44Client';

// ONE DOOR FOR ANY PROBLEM DURING TRAVEL — language trouble, customs
// questions, anything at all. One clear promise and one tap, everywhere it
// matters. Hanu takes a simple help intake (what happened, where they are,
// what they need) into the family record as a TravelHelpRequest and routes
// it to the right human (doctor / wellness / learning / community / team).
// Honest wording: we take the intake and help however we can — no guarantee.
const NEEDS = [
  { key: 'language', label: 'Language help', route: 'MedRevolve team' },
  { key: 'customs', label: 'Customs / airport', route: 'MedRevolve team' },
  { key: 'doctor', label: 'A doctor — medical', route: 'doctor' },
  { key: 'wellness', label: 'Wellness — staying well', route: 'wellness' },
  { key: 'learning', label: 'Help understanding something', route: 'learning' },
  { key: 'community', label: 'People / community', route: 'community' },
  { key: 'other', label: 'Something else', route: 'MedRevolve team' },
];

export default function TravelHelpDoor({ recordId, travelerName = '', big = false }) {
  const [open, setOpen] = useState(false);
  const [lang, setLang] = useState('telugu');
  const [need, setNeed] = useState('language');
  const [what, setWhat] = useState('');
  const [where, setWhere] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  async function sendHelp() {
    if (!what.trim()) { setError('Please tell us, in a few words, what happened.'); return; }
    if (!recordId) { setError('This help request could not be linked to a family record yet — please call instead.'); return; }
    setSaving(true); setError('');
    try {
      const route = (NEEDS.find((n) => n.key === need) || {}).route || 'MedRevolve team';
      await base44.entities.TravelHelpRequest.create({ record_id: recordId, traveler_name: travelerName || '', what_happened: what.trim(), where_are_you: where.trim(), what_needed: need, language: lang, routed_to: route, status: 'new' });
      setSent(true);
    } catch (e) { setError('We could not send that just now — please call (877) 999-9062 instead.'); } finally { setSaving(false); }
  }

  return (
    <section className={big ? 'mt-6 rounded-3xl border-2 border-[#4A6741] bg-white p-6 text-left' : 'mt-6 rounded-3xl border border-[#E8E0D5] bg-white p-6 text-left'} aria-label="Any problem on your journey">
      <p className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-[#4A6741]"><HeartHandshake className="h-4 w-4" /> One door for any problem</p>
      <h2 className="mt-2 text-2xl font-bold leading-snug text-[#2D3A2D]">Any problem on your journey? Call MedRevolve — in your language. We take it from there.</h2>
      <p className="mt-2 leading-relaxed text-[#5A6B5A]">Language trouble, customs questions, anything at all — one call, and Hanu takes it from there, then connects you to the right person. We take your request and help however we can.</p>
      <a href="tel:+18779999062" className="mt-4 flex w-full items-center justify-center gap-3 rounded-2xl bg-[#4A6741] px-6 py-5 text-xl font-bold text-white hover:bg-[#3D5636]"><Phone className="h-6 w-6" /> Call MedRevolve · (877) 999-9062</a>
      <p className="mt-2 text-center text-sm text-[#5A6B5A]">Talk to Hanu · Telugu · Hindi · English</p>
      {sent ? (
        <p className="mt-4 rounded-xl bg-[#F7F5F0] border border-[#E8E0D5] p-4 font-semibold text-green-800">Thank you — Hanu has your request and will connect you to the right person. If it is urgent, please call (877) 999-9062 now.</p>
      ) : !open ? (
        <button type="button" onClick={() => setOpen(true)} className="mt-4 w-full rounded-2xl border-2 border-[#4A6741] bg-white px-6 py-4 text-lg font-bold text-[#4A6741]">Tell Hanu what happened — a few words is enough</button>
      ) : (
        <div className="mt-4 space-y-3">
          <div>
            <label className="text-sm font-bold text-[#2D3A2D]" htmlFor="help-what">What happened?</label>
            <textarea id="help-what" value={what} onChange={(e) => setWhat(e.target.value)} rows={3} placeholder="A few words is enough — for example: I am stuck at the airport and I do not understand the announcement." className="mt-1 w-full rounded-xl border-2 border-[#E8E0D5] p-3 text-base" />
          </div>
          <div>
            <label className="text-sm font-bold text-[#2D3A2D]" htmlFor="help-where">Where are you right now?</label>
            <input id="help-where" value={where} onChange={(e) => setWhere(e.target.value)} placeholder="Airport, plane, home, clinic…" className="mt-1 w-full rounded-xl border-2 border-[#E8E0D5] p-3 text-base" />
          </div>
          <div>
            <p className="text-sm font-bold text-[#2D3A2D]">What do you need?</p>
            <div className="mt-2 flex flex-wrap gap-2">{NEEDS.map((n) => (<button key={n.key} type="button" onClick={() => setNeed(n.key)} className={'rounded-xl border-2 px-4 py-2 font-semibold ' + (need === n.key ? 'border-[#4A6741] bg-[#F7F5F0] text-[#2D3A2D]' : 'border-gray-200 text-[#5A6B5A]')}>{n.label}</button>))}</div>
          </div>
          <div>
            <p className="text-sm font-bold text-[#2D3A2D]">Your language</p>
            <div className="mt-2 flex flex-wrap gap-2">{[['telugu', 'Telugu · తెలుగు'], ['hindi', 'Hindi · हिन्दी'], ['english', 'English']].map(([k, label]) => (<button key={k} type="button" onClick={() => setLang(k)} className={'rounded-xl border-2 px-4 py-2 font-semibold ' + (lang === k ? 'border-[#4A6741] bg-[#F7F5F0] text-[#2D3A2D]' : 'border-gray-200 text-[#5A6B5A]')}>{label}</button>))}</div>
          </div>
          {error && <p className="text-sm font-semibold text-red-700">{error}</p>}
          <button type="button" onClick={sendHelp} disabled={saving} className="w-full rounded-2xl bg-[#4A6741] px-6 py-4 text-lg font-bold text-white disabled:opacity-60">{saving ? 'Sending…' : 'Send to Hanu — she will connect you'}</button>
          <p className="text-xs leading-relaxed text-gray-500">Hanu takes this into your family record and routes it to the right person — a doctor, wellness, learning, community, or the MedRevolve team. We help however we can; this is not a promise of a particular outcome.</p>
        </div>
      )}
    </section>
  );
}
