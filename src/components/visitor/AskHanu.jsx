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
// __RENDER__
}
