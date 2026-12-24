import React, { useEffect, useState } from 'react';
import { MessageCircleQuestion, Send, Phone } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { HanuPortrait } from './BotGuide';
import { TALK_NUMBER, TALK_TEL } from './TalkToUs';

const QUICK = [
  'What am I covered for?',
  'When is my cover?',
  'What is my certificate number?',
  'Where is my insurance card?',
  'How are my flights?',
  'Who is on this file?',
  'What do I do in an emergency?',
  'How do I reach the WorldTrips Member Portal?',
];
export default function AskHanu({ recordId, token = '', large = false }) {
  const [questions, setQuestions] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await base44.functions.invoke('visitorCareFamily', { action: 'thread', record_id: recordId, k: token });
        if (!cancelled && res?.data?.ok) setQuestions(res.data.questions || []);
      } catch {} finally { if (!cancelled) setLoaded(true); }
    })();
    return () => { cancelled = true; };
  }, [recordId, token]);
  async function ask(q) {
    const question = String(q || '').trim();
    if (!question || sending) return;
    setSending(true); setError(''); setNotice('');
    try {
      const res = await base44.functions.invoke('visitorCareFamily', { action: 'ask', record_id: recordId, k: token, question });
      const data = res?.data;
      if (!data?.ok) throw new Error(data?.error || 'Hanu could not take that just now.');
      setQuestions(data.questions || []);
      setText('');
      if (!data.instant) setNotice('Hanu has your question - we will answer it here and message you.');
    } catch (e) { setError(e?.response?.data?.error || e?.message || 'We could not send that just now - please call (877) 999-9062 instead.'); } finally { setSending(false); }
  }
  const titleCls = large ? 'text-3xl font-bold leading-tight text-[#2D3A2D]' : 'text-xl font-bold text-[#2D3A2D]';
  return (
    <section className="mt-6 rounded-3xl border-2 border-[#4A6741] bg-white p-6 text-left shadow-sm sm:p-8" aria-label="Ask Hanu anything about this stay">
      <div className="flex items-start gap-3">
        <HanuPortrait className={large ? 'h-16 w-16 shrink-0' : 'h-14 w-14 shrink-0'} />
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#4A6741]">Hanu - your personal assistant</p>
          <h2 className={titleCls}>Ask Hanu anything about this stay</h2>
          <p className={large ? 'mt-2 text-lg leading-relaxed text-[#5A6B5A]' : 'mt-1 text-sm leading-relaxed text-[#5A6B5A]'}>Ask in your own words. Answers from your family file come back right away; anything else goes to the MedRevolve team, who answer in this same thread. This is not a live AI chat - Hanu answers from your file, and a person answers the rest.</p>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        {QUICK.map((q) => (<button key={q} type="button" onClick={() => ask(q)} disabled={sending} className={large ? 'rounded-xl border-2 border-[#4A6741] bg-[#F7F5F0] px-4 py-3 text-lg font-bold text-[#2D3A2D]' : 'rounded-xl border-2 border-[#E8E0D5] bg-[#F7F5F0] px-3 py-2 text-sm font-semibold text-[#2D3A2D]'}>{q}</button>))}
      </div>
      {loaded && questions.length > 0 && (
        <div className="mt-5 space-y-3" aria-live="polite">
          {questions.map((item) => (
            <div key={item.id} className="rounded-2xl border border-[#E8E0D5] bg-[#F7F5F0] p-4">
              <p className={large ? 'text-xl font-bold text-[#2D3A2D]' : 'font-bold text-[#2D3A2D]'}><MessageCircleQuestion className="mr-2 inline h-5 w-5 text-[#4A6741]" />{item.question}</p>
              <p className={large ? 'mt-2 text-xl leading-relaxed text-[#2D3A2D]' : 'mt-2 leading-relaxed text-[#2D3A2D]'}>{item.answer}</p>
              <p className={large ? 'mt-2 text-base text-[#5A6B5A]' : 'mt-2 text-xs text-[#5A6B5A]'}>{item.status === 'answered-instantly' ? 'Answered right away, from your family file.' : item.status === 'answered' ? 'Answered by the MedRevolve team.' : 'Hanu has your question - we will answer it here and message you.'}</p>
            </div>
          ))}
        </div>
      )}
      {loaded && questions.length === 0 && (<p className={large ? 'mt-4 text-lg text-[#5A6B5A]' : 'mt-4 text-sm text-[#5A6B5A]'}>No questions yet for this family - ask your first one below.</p>)}
      <div className="mt-5">
        <label className={large ? 'text-lg font-bold text-[#2D3A2D]' : 'text-sm font-bold text-[#2D3A2D]'} htmlFor="ask-hanu-text">Your question for Hanu</label>
        <textarea id="ask-hanu-text" value={text} onChange={(e) => setText(e.target.value)} rows={large ? 3 : 2} placeholder="Type any question about this stay..." className={large ? 'mt-2 w-full rounded-xl border-2 border-[#E8E0D5] p-4 text-xl' : 'mt-1 w-full rounded-xl border-2 border-[#E8E0D5] p-3 text-base'} />
        {error && <p className="mt-2 text-sm font-semibold text-red-700">{error}</p>}
        {notice && <p className="mt-2 rounded-xl bg-[#F7F5F0] border border-[#E8E0D5] p-3 font-semibold text-green-800">{notice}</p>}
        <button type="button" onClick={() => ask(text)} disabled={sending || !text.trim()} className={large ? 'mt-3 flex min-h-[76px] w-full items-center justify-center gap-3 rounded-2xl bg-[#4A6741] px-6 py-5 text-xl font-bold text-white disabled:opacity-60' : 'mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-[#4A6741] px-6 py-4 text-lg font-bold text-white disabled:opacity-60'}><Send className="h-5 w-5" /> {sending ? 'Asking Hanu...' : 'Ask Hanu'}</button>
        <p className="mt-3 text-center text-sm text-[#5A6B5A]">Or talk to Hanu now: <a href={TALK_TEL} className="font-bold text-[#4A6741] underline">{TALK_NUMBER}</a> - Telugu, Hindi, English.</p>
      </div>
    </section>
  );
}
