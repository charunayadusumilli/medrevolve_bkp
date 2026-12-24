import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { ArrowLeft, ArrowRight, Loader2, Heart } from 'lucide-react';
import JourneyScreen from '@/components/visitor/parent/JourneyScreen';
import CoverScreen from '@/components/visitor/parent/CoverScreen';
import AskHanu from '@/components/visitor/AskHanu';
import { TelehealthScreen, FamilyScreen } from '@/components/visitor/parent/CallScreens';
import TodayScreen from '@/components/visitor/parent/TodayScreen';
import TalkToUs from '@/components/visitor/TalkToUs';
import FlightWatch from '@/components/visitor/FlightWatch';
import TravelHelpDoor from '@/components/visitor/TravelHelpDoor';
import BotGuide from '@/components/visitor/BotGuide';
import { CARD, SUB, BIG } from '@/components/visitor/parent/parentUi';
import MedRevolveLogo, { MrGoldRule } from '@/components/MedRevolveLogo';

// The parent's own simple view of the same family record. No signup, no password.
export default function VisitorParentView() {
  const { id } = useParams();
  const params = new URLSearchParams(window.location.search);
  const k = params.get('k') || '';
  const p = params.get('p') === '2' ? 2 : 1;
  const [state, setState] = useState({ status: 'loading', data: null, error: '' });
  const [screen, setScreen] = useState(0);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await base44.functions.invoke('visitorCareFamily', { action: 'view', record_id: id, k, p });
        const data = res?.data;
        if (!data?.ok) throw new Error(data?.error || 'This page could not open.');
        if (!cancelled) setState({ status: 'ready', data, error: '' });
      } catch (e) {
        if (!cancelled) {
          setState({
            status: 'error',
            data: null,
            error: e?.response?.data?.error || e?.message || 'This page could not open.',
          });
        }
      }
    })();
    return () => { cancelled = true; };
  }, [id, k, p]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [screen]);

  if (state.status === 'loading') {
    return (
      <div className="grid min-h-screen place-items-center bg-[#F7F5F0] px-6">
        <div className="text-center">
          <Loader2 className="mx-auto h-10 w-10 animate-spin text-[#4A6741]" />
          <p className="mt-4 text-xl text-[#5A6B5A]">Your page is opening — one moment…</p><p className="mt-6"><Link to="/visitor-care/dashboard" className="font-semibold text-[#4A6741] underline">Back to your family dashboard</Link></p>
        </div>
      </div>
    );
  }

  if (state.status === 'error') {
    return (
      <div className="grid min-h-screen place-items-center bg-[#F7F5F0] px-4 py-16">
        <div className={`mx-auto w-full max-w-xl ${CARD} text-center`}>
          <Heart className="mx-auto h-10 w-10 text-[#4A6741]" />
          <h1 className="mt-4 text-2xl font-bold text-[#2D3A2D]">This page is not open</h1>
          <p className="mt-3 text-lg leading-relaxed text-[#5A6B5A]">{state.error}</p>
          <Link to="/visitor-care/dashboard" className={`mt-6 ${BIG}`}>
            Back to your family dashboard
          </Link>
        </div>
      </div>
    );
  }

  const { data } = state;
  const hello = data.parent.first_name ? `Hello, ${data.parent.first_name}.` : 'Hello.';
  const screens = [
    'Hello',
    'Your journey',
    'Your cover',
    'Ask Hanu',
    'A doctor',
    'Your family',
    'For today',
  ];
  const last = screens.length - 1;
  const parentLines = ['Hello — I am Hanu, your guide.', 'Your journey, step by step.', 'Your cover, in simple words.', 'A doctor is one tap away.', 'Your family is close by.', 'For today — a gentle day.'];

  const body = [
    <div key="hello" className="vg-rise">
      <h1 className="text-4xl font-bold leading-tight text-[#2D3A2D] sm:text-5xl">{hello}</h1>
      <p className={SUB}>This is your own page for your stay in America.</p>
      <div className={`mt-6 ${CARD}`}>
        <p className="text-xl leading-relaxed text-[#2D3A2D]">
          Big words, one thing at a time. Tap the green button and I will show you one thing, then the next.
        </p>
        <p className="mt-3 text-lg leading-relaxed text-[#5A6B5A]">
          You do not need a password. Your family set this up for you.
        </p>
        <button type="button" onClick={() => setScreen(1)} className={`mt-6 ${BIG}`}>
          Show me my journey <ArrowRight className="h-6 w-6" />
        </button>
        <TalkToUs big />
      </div>
    </div>,
    <JourneyScreen key="journey" trip={data.trip} />,
    <CoverScreen key="cover" cover={data.cover} name={data.parent.full_name} />,
    <div key="ask" className="vg-rise"><AskHanu recordId={id} token={k} large /></div>,
    <TelehealthScreen key="doctor" phone={data.telehealth.phone} />,
    <FamilyScreen key="family" family={data.family} phone={data.telehealth.phone} />,
    <TodayScreen key="today" trip={data.trip} />,
  ];

  return (
    <div className="min-h-screen bg-[#F7F5F0] text-[#2D3A2D] vg-hanu-clearance">
      <div className="mx-auto w-full max-w-xl px-4 pb-6 pt-6 sm:px-6 sm:pt-10">
        <div className="flex justify-center"><MedRevolveLogo size={36} /></div><MrGoldRule /><p className="mt-3 text-center text-[11px] font-bold uppercase tracking-[0.2em] text-[#4A6741]">MedRevolve · Visitor Care</p>

        <figure className="mt-5 overflow-hidden rounded-3xl border border-[#E8E0D5] bg-white shadow-sm">
          <div className="overflow-hidden"><img src="https://images.pexels.com/photos/3762800/pexels-photo-3762800.jpeg?auto=compress&cs=tinysrgb&w=1200" alt="An elegant senior couple together at home in warm natural light" loading="lazy" className="vg-kenburns h-44 w-full object-cover" /></div>
          <figcaption className="border-t border-[#E8E0D5] bg-white px-4 py-3 text-center text-sm font-medium text-[#5A6B5A]">Together again — your family is looking after this stay with you.</figcaption>
        </figure>
        <p className="mt-2 text-center text-[11px] text-gray-500">Licensed stock photo, not a MedRevolve customer.</p>
        <div className="mt-5 flex items-center gap-3">
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#E8E0D5]">
            <div
              className="h-full rounded-full bg-[#4A6741] transition-all duration-700 ease-out"
              style={{ width: `${((screen + 1) / screens.length) * 100}%` }}
            />
          </div>
          <span className="text-sm font-semibold text-[#5A6B5A]">
            {screen + 1} of {screens.length}
          </span>
        </div>

        <main key={screen} className="mt-6 vg-cinema" aria-live="polite">{body[screen]}</main>
        <BotGuide step={screen} totalSteps={screens.length} line={parentLines[screen]} />

        {screen > 0 && (
          <div className="mt-8 flex gap-3">
            <button
              type="button"
              onClick={() => setScreen((s) => Math.max(0, s - 1))}
              className="flex min-h-[76px] items-center justify-center gap-2 rounded-2xl border-2 border-[#E8E0D5] bg-white px-6 py-5 text-xl font-semibold text-[#5A6B5A]"
            >
              <ArrowLeft className="h-6 w-6" /> Back
            </button>
            {screen < last ? (
              <button type="button" onClick={() => setScreen((s) => s + 1)} className={`flex-1 ${BIG}`}>
                Next <ArrowRight className="h-6 w-6" />
              </button>
            ) : (
              <button type="button" onClick={() => setScreen(0)} className={`flex-1 ${BIG}`}>
                Back to the start
              </button>
            )}
          </div>
        )}

        <TalkToUs /><p className="mt-4 text-center"><Link to="/visitor-care/dashboard" className="font-semibold text-[#4A6741] underline">Back to your family dashboard</Link></p>
        <FlightWatch ticket={data.trip} compact />
        <TravelHelpDoor recordId={id} travelerName={data.parent.full_name || ''} big={screen === 0} />
        <p className="mt-6 text-center text-sm leading-relaxed text-gray-500">
          This page only shows your trip. Your passport details stay private with your family.
        </p>
      </div>
    </div>
  );
}