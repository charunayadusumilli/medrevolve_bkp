import React, { useState } from 'react';
import { Phone, X } from 'lucide-react';

// Talk to us: one tap opens the talk experience with a language choice.
// The voice line is hosted on MedRevolve's own number, (833) 633-7385.
// Honest label: this entry connects to that hosted line. The in-app AI
// voice guide is being connected, so a live AI conversation in the app is
// NOT claimed here — for now, the call is the way to talk, and details
// MedRevolve takes on the call go into the same family record.
export const TALK_NUMBER = '(833) 633-7385';
export const TALK_TEL = 'tel:+18336337385';

const LANGS = {
  telugu: {
    label: 'Telugu',
    script: 'తెలుగు',
    hello: 'మీ భాషంలో మాట్లాడండి — మేము మీకు సహాయం చేస్తాము.',
    about: 'The guide explains the whole process and your cover and perks in Telugu, answers your questions, lets you talk about anything about your health, and takes the intake by voice instead of forms — the details go into the same family record.',
  },
  hindi: {
    label: 'Hindi',
    script: 'हिन्दी',
    hello: 'अपनी भाषा में बात करें — हम आपकी मदद करेंगे.',
    about: 'The guide explains the whole process and your cover and perks in Hindi, answers your questions, lets you talk about anything about your health, and takes the intake by voice instead of forms — the details go into the same family record.',
  },
  english: {
    label: 'English',
    script: 'English',
    hello: 'Talk in your language — we will help you.',
    about: 'The guide explains the whole process and your cover and perks in English, answers your questions, lets you talk about anything about your health, and takes the intake by voice instead of forms — the details go into the same family record.',
  },
};

export default function TalkToUs({ big = false }) {
  const [open, setOpen] = useState(false);
  const [lang, setLang] = useState('telugu');
  const L = LANGS[lang];

  if (!open) {
    return (
      <div className="mt-6">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className={big ? 'flex w-full items-center justify-center gap-3 rounded-2xl bg-[#4A6741] px-6 py-6 text-2xl font-bold text-white shadow-sm hover:bg-[#3D5636]' : 'flex w-full items-center justify-center gap-3 rounded-2xl bg-[#4A6741] px-6 py-4 text-lg font-bold text-white shadow-sm hover:bg-[#3D5636]'}
        >
          <Phone className="h-7 w-7" /> Talk to us — tap to talk
        </button>
        <p className="mt-2 text-center text-sm text-[#5A6B5A]">Telugu · Hindi · English · {TALK_NUMBER}</p>
      </div>
    );
  }

  return (
    <div className="mt-6 rounded-3xl border-2 border-[#4A6741] bg-white p-6 text-left shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#4A6741]">Talk to us</p>
          <h3 className="mt-1 text-2xl font-bold text-[#2D3A2D]">Choose your language</h3>
        </div>
        <button type="button" onClick={() => setOpen(false)} aria-label="Close the talk panel" className="rounded-full p-2 text-gray-400 hover:bg-[#F7F5F0] hover:text-[#4A6741]"><X className="h-5 w-5" /></button>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        {Object.entries(LANGS).map(([key, v]) => (
          <button key={key} type="button" onClick={() => setLang(key)} className={'rounded-xl border-2 px-5 py-3 text-lg font-bold ' + (lang === key ? 'border-[#4A6741] bg-[#F7F5F0] text-[#2D3A2D]' : 'border-gray-200 text-[#5A6B5A]')}>{v.label} · {v.script}</button>
        ))}
      </div>
      <p className="mt-4 text-xl leading-relaxed text-[#2D3A2D]">{L.hello}</p>
      <p className="mt-2 leading-relaxed text-[#5A6B5A]">{L.about}</p>
      <a href={TALK_TEL} className="mt-5 flex w-full items-center justify-center gap-3 rounded-2xl bg-[#4A6741] px-6 py-5 text-xl font-bold text-white hover:bg-[#3D5636]"><Phone className="h-6 w-6" /> Call {TALK_NUMBER}</a>
      <p className="mt-3 text-sm leading-relaxed text-gray-500">This talk entry connects to MedRevolve's hosted line, {TALK_NUMBER}. The in-app AI voice guide is being connected, so for now the call is the way to talk — no live AI conversation in the app is claimed here. Anything MedRevolve takes down on the call goes into the same family record.</p>
    </div>
  );
}
