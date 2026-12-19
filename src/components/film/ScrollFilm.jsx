import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion';
import { ArrowDown, ArrowUpRight, Mail, MessageCircle, Phone } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import RingProgress from '@/components/consumer/film/RingProgress';
import { BOOKING_URL, EMAIL_SUPPORT, PHONE_DISPLAY, PHONE_SMS, PHONE_TEL, WHATSAPP_URL } from '@/lib/contactConfig';

/**
 * MedRevolve scroll-film. One idea per viewport, continuous crossfading
 * chapters, oversized light type, hairlines, circular chapter navigation.
 * Framer Motion only: it already ships with the app, so the film adds no
 * GSAP/Lottie/Rive/WebGL payload. Every action below is an existing route,
 * auth gate, Nova surface or contact channel — visual layer only.
 */

const RESUME_KEY = 'mr-film-resume-v1';

const CONSUMER_WORLDS = [
  { id: 'weight', kicker: '01 — Weight care', word: 'Weight', title: 'Weight care, led by a clinician.', body: 'Online eligibility, provider review, and cash prices listed before you start. Nothing is prescribed because you asked or paid for it.', to: '/care/weight-loss', cta: 'Explore weight care', bg: 'linear-gradient(160deg,#eef0e4 0%,#dfe5d2 55%,#cbd6bd 100%)', dark: false, orb: 'rgba(122,143,105,.35)' },
  { id: 'women', kicker: "02 — Women's health", word: 'Women', title: 'Care built around your history.', body: 'Weight, skin, hair and hormone support, shaped by your labs and your clinician — not a one-size plan.', to: '/care/womens-health', cta: "Explore women's health", bg: 'linear-gradient(160deg,#f6ece5 0%,#eeddcf 55%,#e2c9b8 100%)', dark: false, orb: 'rgba(183,128,96,.32)' },
  { id: 'men', kicker: "03 — Men's health", word: 'Men', title: 'Private care, without the waiting room.', body: 'Erections, hair and hormones. A hormone lab panel comes before any testosterone decision.', to: '/care/mens-health', cta: "Explore men's health", bg: 'linear-gradient(160deg,#e7ecec 0%,#cfdbda 55%,#aec2c0 100%)', dark: false, orb: 'rgba(84,116,116,.32)' },
  { id: 'longevity', kicker: '04 — Longevity', word: 'Longevity', title: 'Know your numbers first.', body: 'Baseline and metabolic panels, interpreted by a clinician, before any wellness prescription.', to: '/care/longevity', cta: 'Explore longevity', bg: 'linear-gradient(160deg,#f2ecd9 0%,#e7dcba 55%,#d8c892 100%)', dark: false, orb: 'rgba(166,139,60,.30)' },
  { id: 'skin-hair', kicker: '05 — Skin & hair', word: 'Skin · Hair', title: 'Step by step, prescribed for you.', body: 'Prescription tretinoin and hair options, reviewed against your history and followed over time.', to: '/care/skin', cta: 'Explore skin care', altTo: '/care/hair', altCta: 'Explore hair care', bg: 'linear-gradient(160deg,#f4e9e7 0%,#ead3cf 55%,#dcb6b0 100%)', dark: false, orb: 'rgba(176,110,104,.30)' },
];

const PARTNER_WORLDS = [
  { id: 'storefront', kicker: '01 — Storefront', word: 'Your brand', title: 'Your name on every door.', body: 'Branded site, program pages, intake, checkout and patient portal — on your domain, on a timeline scoped and signed in writing.', to: '/services', cta: 'See platform modules', bg: 'linear-gradient(160deg,#eef0e4 0%,#dfe5d2 55%,#cbd6bd 100%)', dark: false, orb: 'rgba(122,143,105,.35)' },
  { id: 'providers', kicker: '02 — Providers', word: 'Clinicians', title: 'Licensed providers, never hidden.', body: 'Intake review, consultations and prescribing within each state rule, connected to your programs.', to: '/partners', cta: 'Meet the partner model', bg: 'linear-gradient(160deg,#e7ecec 0%,#cfdbda 55%,#aec2c0 100%)', dark: false, orb: 'rgba(84,116,116,.32)' },
  { id: 'pharmacy', kicker: '03 — Pharmacy', word: 'Pharmacy', title: 'Pharmacy fulfilment, carefully scoped.', body: 'Prescription receipt, quality checks, shipping, tracking and refills where a pharmacy partner is signed and licensed for the state.', to: '/launch', cta: 'See the launch path', bg: 'linear-gradient(160deg,#f6ece5 0%,#eeddcf 55%,#e2c9b8 100%)', dark: false, orb: 'rgba(183,128,96,.32)' },
  { id: 'payments', kicker: '04 — Payments', word: 'Payments', title: 'Healthcare-ready money movement.', body: 'Merchant account, subscriptions, refills and payouts, subject to processor approval for your category.', to: '/quote', cta: 'Get a setup quote', bg: 'linear-gradient(160deg,#f2ecd9 0%,#e7dcba 55%,#d8c892 100%)', dark: false, orb: 'rgba(166,139,60,.30)' },
  { id: 'compliance', kicker: '05 — Compliance', word: 'Compliance', title: 'Watched, so you can build.', body: 'Claims, privacy, prescribing and advertising audits, with announcements in one inbox.', to: '/services', cta: 'See compliance monitoring', bg: 'linear-gradient(160deg,#202b25 0%,#16211c 60%,#101915 100%)', dark: true, orb: 'rgba(214,178,122,.28)' },
];

// Mood-board tiles: the division, pinned up as swatches rather than listed as features.
const TILES = {
  storefront: ['Your domain', 'Program pages', 'Intake', 'Checkout', 'Patient portal'],
  providers: ['Licensed by state', 'Intake review', 'Consults', 'Prescribing', 'Follow-up'],
  pharmacy: ['503A partners', 'Quality checks', 'Shipping', 'Tracking', 'Refills'],
  payments: ['Merchant account', 'Subscriptions', 'Refill billing', 'Payouts', 'Backup processor'],
  compliance: ['Claims', 'Privacy', 'Prescribing', 'Advertising', 'Audit inbox'],
  weight: ['Eligibility', 'Cash prices', 'Provider review', 'Delivery', 'Follow-up'],
  women: ['Your history', 'Labs', 'Skin & hair', 'Hormones', 'Clinician plan'],
  men: ['Private intake', 'Lab panel', 'Hair', 'Hormones', 'Follow-up'],
  longevity: ['Baseline labs', 'Metabolic panel', 'Interpretation', 'Plan', 'Retest'],
  'skin-hair': ['History first', 'Tretinoin', 'Hair options', 'Review', 'Adjust'],
};

const STEPS = [
  ['Intake', 'A short questionnaire, at your pace.'],
  ['Labs or exam', 'Only where it changes the decision, or your state requires it.'],
  ['Provider review', 'A clinician licensed in your state decides.'],
  ['Delivery', 'If prescribed, a licensed pharmacy ships it.'],
  ['Follow-up', 'Check-ins, refills and adjustments over time.'],
];

function Chapter({ id, bg, dark, orb, word, children, registerRef }) {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const opacity = useTransform(scrollYProgress, [0, 0.28, 0.72, 1], [0.15, 1, 1, 0.25]);
  const y = useTransform(scrollYProgress, [0, 1], [56, -56]);
  const orbY = useTransform(scrollYProgress, [0, 1], [-90, 90]);
  const wordX = useTransform(scrollYProgress, [0, 1], [40, -40]);
  return (
    <section id={id} ref={(node) => { ref.current = node; registerRef(id, node); }} data-film-chapter={id} className={`relative flex min-h-[100svh] items-center overflow-hidden ${dark ? 'text-[#f3efe4]' : 'text-[#22302a]'}`} style={{ background: bg }}>
      <motion.div aria-hidden="true" className="pointer-events-none absolute -right-[12vw] top-[8vh] h-[46vw] max-h-[560px] w-[46vw] max-w-[560px] rounded-full blur-3xl" style={{ background: orb, y: reduce ? 0 : orbY }} />
      {word && (<motion.span aria-hidden="true" className="pointer-events-none absolute -bottom-[4vw] left-0 select-none whitespace-nowrap font-display text-[24vw] font-light leading-none tracking-[-0.04em] opacity-[0.07]" style={{ x: reduce ? 0 : wordX }}>{word}</motion.span>)}
      <motion.div className="relative z-10 mx-auto w-full max-w-7xl px-6 py-28 sm:px-10 lg:px-16" style={reduce ? undefined : { opacity, y }}>{children}</motion.div>
    </section>
  );
}

const TILE_POSES = [
  'left-0 top-2 w-[46%] -rotate-3',
  'right-0 top-0 w-[42%] rotate-2',
  'left-[8%] top-[36%] w-[44%] rotate-1',
  'right-[4%] top-[42%] w-[40%] -rotate-2',
  'left-[26%] bottom-0 w-[46%] -rotate-1',
];

function MoodTile({ label, index, dark }) {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], [26 + index * 9, -26 - index * 9]);
  return (
    <motion.div ref={ref} style={reduce ? undefined : { y }} className={`absolute ${TILE_POSES[index % TILE_POSES.length]}`}>
      <div className={`group rounded-[1.4rem] border p-5 backdrop-blur-md transition-all duration-700 ease-out hover:-translate-y-2 hover:rotate-0 hover:shadow-[0_24px_60px_rgba(34,48,42,0.18)] ${dark ? 'border-[#f3efe4]/25 bg-[#f3efe4]/[0.07]' : 'border-white/50 bg-white/35'}`}>
        <span className={`grid h-9 w-9 place-items-center rounded-full border font-display text-[13px] italic transition-transform duration-700 group-hover:rotate-[360deg] ${dark ? 'border-[#f3efe4]/40' : 'border-[#22302a]/30'}`}>{String(index + 1).padStart(2, '0')}</span>
        <p className='mt-8 font-display text-[22px] font-light leading-tight'>{label}</p>
        <span aria-hidden='true' className={`mt-4 block h-px w-10 transition-all duration-700 group-hover:w-full ${dark ? 'bg-[#d8c49a]/70' : 'bg-[#9a6b3f]/60'}`} />
      </div>
    </motion.div>
  );
}

function MoodBoard({ id, dark }) {
  const tiles = TILES[id] || [];
  return (
    <div aria-hidden='true' className='relative mx-auto mt-14 h-[430px] w-full max-w-[520px] sm:h-[470px] lg:mt-0'>
      <span className={`absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full border ${dark ? 'border-[#f3efe4]/20' : 'border-[#22302a]/15'}`} />
      <span className={`absolute left-1/2 top-1/2 h-44 w-44 -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed ${dark ? 'border-[#d8c49a]/35' : 'border-[#9a6b3f]/35'}`} />
      {tiles.map((label, i) => <MoodTile key={label} label={label} index={i} dark={dark} />)}
    </div>
  );
}

function Eyebrow({ children, dark }) {
  return <p className={`flex items-center gap-4 text-[10px] font-medium uppercase tracking-[0.34em] ${dark ? 'text-[#f3efe4]/55' : 'text-[#22302a]/55'}`}><span className={`h-px w-12 ${dark ? 'bg-[#f3efe4]/40' : 'bg-[#22302a]/35'}`} />{children}</p>;
}

function CircleLink({ to, href, onClick, children, dark, solid }) {
  const cls = `group inline-flex items-center gap-3 rounded-full border py-2 pl-6 pr-2 text-[13px] font-medium tracking-wide transition-all duration-500 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] ${solid ? 'border-transparent bg-[#22302a] text-[#f3efe4] hover:bg-[#31463a]' : dark ? 'border-[#f3efe4]/35 text-[#f3efe4] hover:border-[#f3efe4]/80' : 'border-[#22302a]/30 text-[#22302a] hover:border-[#22302a]/80'}`;
  const inner = (<>{children}<span className={`grid h-9 w-9 place-items-center rounded-full border transition-transform duration-500 group-hover:rotate-45 ${solid ? 'border-[#f3efe4]/35' : dark ? 'border-[#f3efe4]/35' : 'border-[#22302a]/25'}`}><ArrowUpRight className="h-4 w-4" strokeWidth={1.25} /></span></>);
  if (href) return <a href={href} target="_blank" rel="noopener noreferrer" className={cls} onClick={onClick}>{inner}</a>;
  if (to) return <Link to={to} className={cls} onClick={onClick}>{inner}</Link>;
  return <button type="button" className={cls} onClick={onClick}>{inner}</button>;
}

export default function ScrollFilm({ variant = 'consumer' }) {
  const partner = variant === 'partner';
  const worlds = partner ? PARTNER_WORLDS : CONSUMER_WORLDS;
  const chapters = partner
    ? ['opening', ...worlds.map((w) => w.id), 'operations', 'contact']
    : ['opening', ...worlds.map((w) => w.id), 'clinician', 'nova', 'resume', 'closing'];
  const refs = useRef({});
  const [active, setActive] = useState('opening');
  const [progress, setProgress] = useState(0);
  const [saved, setSaved] = useState(null);
  const [navAwake, setNavAwake] = useState(true);
  const { scrollYProgress } = useScroll();
  const smooth = useSpring(scrollYProgress, { stiffness: 55, damping: 22, mass: 0.4 });
  useMotionValueEvent(smooth, 'change', (v) => setProgress(v));

  useEffect(() => {
    try { const raw = localStorage.getItem(RESUME_KEY); if (raw) setSaved(JSON.parse(raw)); } catch { /* storage unavailable */ }
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) setActive(e.target.id); });
    }, { rootMargin: '-45% 0px -45% 0px' });
    chapters.forEach((id) => { const node = refs.current[id]; if (node) observer.observe(node); });
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Fading navigation: the chapter rail quiets down while you read,
  // and wakes on scroll, hover or keyboard focus.
  useEffect(() => {
    let timer;
    const wake = () => { setNavAwake(true); window.clearTimeout(timer); timer = window.setTimeout(() => setNavAwake(false), 2400); };
    wake();
    window.addEventListener('scroll', wake, { passive: true });
    return () => { window.removeEventListener('scroll', wake); window.clearTimeout(timer); };
  }, []);

  const registerRef = (id, node) => { if (node) refs.current[id] = node; };
  const goTo = (id) => refs.current[id]?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  const remember = (label, to) => {
    const value = { label, to, at: new Date().toISOString() };
    setSaved(value);
    try { localStorage.setItem(RESUME_KEY, JSON.stringify(value)); } catch { /* storage unavailable */ }
  };
  const login = (path) => base44.auth.redirectToLogin(path);

  return (
    <div className="relative">
      {/* Circular chapter navigation + progress */}
      <nav aria-label="Film chapters" onMouseEnter={() => setNavAwake(true)} onFocus={() => setNavAwake(true)} className={`fixed right-3 top-1/2 z-40 hidden -translate-y-1/2 flex-col items-center gap-3 transition-opacity duration-1000 sm:flex lg:right-6 ${navAwake ? 'opacity-100' : 'opacity-25 hover:opacity-100'}`}>
        <RingProgress value={progress} size={48} label={`${String(chapters.indexOf(active) + 1).padStart(2, '0')}`} />
        <span className='max-w-[5rem] rounded-full bg-[#f3efe4]/70 px-2 py-1 text-center text-[9px] font-medium uppercase tracking-[0.22em] text-[#22302a]/80 backdrop-blur'>{active.replace(/-/g, ' ')}</span>
        <span aria-hidden="true" className="h-10 w-px bg-[#22302a]/25" />
        {chapters.map((id) => (
          <button key={id} type="button" onClick={() => goTo(id)} aria-label={`Go to chapter ${id.replace(/-/g, ' ')}`} aria-current={active === id ? 'true' : undefined} className={`grid place-items-center rounded-full border transition-all duration-700 ${active === id ? 'h-8 w-8 border-[#22302a]/70 bg-[#f3efe4]/70 backdrop-blur' : 'h-5 w-5 border-[#22302a]/30 bg-transparent hover:border-[#22302a]/70'}`}>
            <span className={`rounded-full bg-[#22302a] transition-all duration-700 ${active === id ? 'h-1.5 w-1.5 opacity-90' : 'h-1 w-1 opacity-40'}`} />
          </button>
        ))}
      </nav>

      <Chapter id="opening" registerRef={registerRef} dark bg="linear-gradient(165deg,#1d2a23 0%,#14201a 58%,#0e1713 100%)" orb="rgba(201,164,106,.30)" word="MedRevolve">
        <Eyebrow dark>{partner ? 'MedRevolve Corporation · Partner platform' : 'MedRevolve Corporation · Licensed clinician care'}</Eyebrow>
        <h1 className="mt-10 max-w-5xl font-display text-[17vw] font-light leading-[0.92] tracking-[-0.03em] sm:text-[11vw] lg:text-[8.5rem]">
          {partner ? <>Your brand.<br /><em className="font-light italic text-[#d8c49a]">Our quiet engine.</em></> : <>Care,<br /><em className="font-light italic text-[#d8c49a]">quietly.</em></>}
        </h1>
        <p className="mt-10 max-w-xl text-[16px] font-light leading-relaxed text-[#f3efe4]/70 sm:text-[18px]">
          {partner
            ? 'A white-label telehealth platform — storefront, licensed providers, 503A pharmacy, payments and compliance — scoped under your name, with licensing, signed partners and state coverage confirmed before launch.'
            : 'Care that starts with a clinician, not a checkout. Intake, any required testing, a licensed provider review, and delivery only if treatment is right for you.'}
        </p>
        <div className="mt-12 flex flex-wrap items-center gap-4">
          {partner ? (<>
            <CircleLink href={BOOKING_URL} dark>Book a demo</CircleLink>
            <CircleLink to="/services" dark>Platform modules</CircleLink>
          </>) : (<>
            <CircleLink dark to="/portal/patient">Sign up</CircleLink>
            <CircleLink dark to="/portal">Sign in</CircleLink>
          </>)}
        </div>
        <p className="mt-8 text-[12px] font-light tracking-wide text-[#f3efe4]/50">{partner ? 'Your patients see your brand. Your B2B portal owns the customers, services and record behind it.' : 'Account first. Nothing is charged before a clinician approves.'}</p>
        <button type="button" onClick={() => goTo(worlds[0].id)} aria-label="Scroll to the first chapter" className="mt-16 grid h-14 w-14 place-items-center rounded-full border border-[#f3efe4]/35 text-[#f3efe4]/80 transition-colors duration-500 hover:border-[#f3efe4]/80">
          <ArrowDown className="h-5 w-5 animate-bounce" strokeWidth={1} />
        </button>
      </Chapter>

      {worlds.map((w, wi) => (
        <Chapter key={w.id} id={w.id} registerRef={registerRef} bg={w.bg} dark={w.dark} orb={w.orb} word={w.word}>
          <div className={`grid items-center gap-6 lg:grid-cols-2 lg:gap-16 ${wi % 2 ? 'lg:[&>*:first-child]:order-2' : ''}`}>
            <div>
              <Eyebrow dark={w.dark}>{w.kicker}</Eyebrow>
              <h2 className="mt-10 font-display text-[13vw] font-light leading-[0.98] tracking-[-0.03em] sm:text-[8vw] lg:text-[5.6rem]">{w.title}</h2>
              <div className={`mt-12 border-t pt-10 ${w.dark ? 'border-[#f3efe4]/25' : 'border-[#22302a]/20'}`}>
                <p className={`max-w-xl text-[16px] font-light leading-relaxed sm:text-[18px] ${w.dark ? 'text-[#f3efe4]/70' : 'text-[#22302a]/70'}`}>{w.body}</p>
                <div className="mt-9 flex flex-wrap gap-3">
                  <CircleLink to={w.to} dark={w.dark} onClick={() => remember(w.cta, w.to)}>{w.cta}</CircleLink>
                  {w.altTo && <CircleLink to={w.altTo} dark={w.dark} onClick={() => remember(w.altCta, w.altTo)}>{w.altCta}</CircleLink>}
                </div>
              </div>
            </div>
            <MoodBoard id={w.id} dark={w.dark} />
          </div>
        </Chapter>
      ))}

      {partner && (
        <Chapter id="operations" registerRef={registerRef} bg="linear-gradient(165deg,#f7f3e9 0%,#eee6d4 58%,#e2d5ba 100%)" orb="rgba(201,164,106,.30)" word="One record">
          <Eyebrow>06 — Operations · One record</Eyebrow>
          <h2 className="mt-10 max-w-5xl font-display text-[13vw] font-light leading-[0.98] tracking-[-0.03em] sm:text-[8vw] lg:text-[6rem]">The B2B portal owns<br /><em className="font-light italic text-[#9a6b3f]">customers &amp; services.</em></h2>
          <p className="mt-10 max-w-2xl text-[16px] font-light leading-relaxed text-[#22302a]/70 sm:text-[18px]">Patient intake that begins on medrevolve.com flows back into B2B operations — the same services your customers use on the consumer side, run from one place. Intake, clinician review, pharmacy, payments and messages stay on a single unified record, so a journey can pause and resume without starting over.</p>
          <ol className="mt-14 grid gap-4 md:grid-cols-4">
            {[
              ['medrevolve.com', 'Patient starts intake under your brand and service.'],
              ['B2B operations', 'Customer and service land in your portal, ready to work.'],
              ['Clinicians · Pharmacy · Payments', 'Review, fulfilment and billing read the same record.'],
              ['Resume anywhere', 'Patient or team picks the journey up where it left off.'],
            ].map(([title, body], i) => (
              <li key={title} className="group rounded-[1.4rem] border border-white/50 bg-white/35 p-6 backdrop-blur-md transition-all duration-700 hover:-translate-y-2 hover:bg-white/55 hover:shadow-[0_24px_60px_rgba(34,48,42,0.16)]">
                <span className="grid h-10 w-10 place-items-center rounded-full border border-[#22302a]/30 font-display text-[13px] italic transition-transform duration-700 group-hover:rotate-[360deg]">0{i + 1}</span>
                <p className="mt-10 font-display text-[24px] font-light leading-tight">{title}</p>
                <p className="mt-3 text-[13px] font-light leading-relaxed text-[#22302a]/65">{body}</p>
              </li>
            ))}
          </ol>
          <div className="mt-12 flex flex-wrap gap-3">
            <CircleLink solid to="/portal/clinic">Open the B2B portal</CircleLink>
            <CircleLink to="/services">Services you can run</CircleLink>
            <a href="https://medrevolve.com" className="inline-flex items-center rounded-full px-4 py-3 text-[13px] font-medium underline underline-offset-8 transition-colors duration-500 hover:text-[#9a6b3f]">See the consumer side</a>
          </div>
        </Chapter>
      )}

      {!partner && (<>
      <Chapter id="clinician" registerRef={registerRef} bg="linear-gradient(165deg,#f7f3e9 0%,#f1eadb 60%,#e9dfc9 100%)" orb="rgba(201,164,106,.28)" word="Clinician">
        <Eyebrow>{partner ? 'How a launch moves' : 'How it works'}</Eyebrow>
        <h2 className="mt-10 max-w-4xl font-display text-[13vw] font-light leading-[0.98] tracking-[-0.03em] sm:text-[8vw] lg:text-[6.5rem]">{partner ? 'Seven days, five quiet moves.' : 'A clinician decides.'}</h2>
        <ol className="mt-16 max-w-4xl">
          {STEPS.map(([title, body], i) => (
            <li key={title} className="grid grid-cols-[3.5rem_1fr] gap-4 border-t border-[#22302a]/20 py-6 last:border-b sm:grid-cols-[5rem_14rem_1fr] sm:items-baseline">
              <span className="font-display text-[22px] font-light italic text-[#9a6b3f]">{String(i + 1).padStart(2, '0')}</span>
              <span className="text-[16px] font-normal tracking-wide">{title}</span>
              <span className="col-start-2 text-[14px] font-light leading-relaxed text-[#22302a]/65 sm:col-start-3">{body}</span>
            </li>
          ))}
        </ol>
        <p className="mt-10 max-w-2xl text-[12px] font-light leading-relaxed text-[#22302a]/55">Eligibility and prescribing are clinical decisions made by licensed providers. Not every patient is approved, and no outcome is guaranteed. Compounded medications are not FDA-approved.</p>
      </Chapter>

      <Chapter id="nova" registerRef={registerRef} dark bg="linear-gradient(165deg,#26332c 0%,#18241e 60%,#101915 100%)" orb="rgba(150,183,158,.30)" word="Nova">
        <Eyebrow dark>Nova · 24/7 intake assistant</Eyebrow>
        <h2 className="mt-10 max-w-4xl font-display text-[13vw] font-light leading-[0.98] tracking-[-0.03em] sm:text-[8vw] lg:text-[6.5rem]">Ask Nova.<br /><em className="font-light italic text-[#cfe0cf]">Reach a person.</em></h2>
        <p className="mt-10 max-w-xl text-[16px] font-light leading-relaxed text-[#f3efe4]/70 sm:text-[18px]">Nova answers and routes you around the clock — patient, clinic, provider, pharmacy or partner. Nova does not give medical advice; a licensed clinician decides. Human team Monday to Friday, 9 AM to 5 PM ET.</p>
        <div className="mt-12 flex flex-wrap gap-3">
          <CircleLink to="/ask" dark>Ask anything</CircleLink>
          <CircleLink to="/message" dark>Secure message</CircleLink>
          <CircleLink to="/Contact" dark>Contact</CircleLink>
          {WHATSAPP_URL && <CircleLink href={WHATSAPP_URL} dark>WhatsApp</CircleLink>}
        </div>
        <div className="mt-14 flex flex-wrap gap-x-10 gap-y-3 border-t border-[#f3efe4]/25 pt-8 text-[13px] font-light text-[#f3efe4]/70">
          <a href={PHONE_TEL} className="inline-flex items-center gap-2 hover:text-white"><Phone className="h-4 w-4" strokeWidth={1.25} />{PHONE_DISPLAY}</a>
          <a href={`mailto:${EMAIL_SUPPORT}`} className="inline-flex items-center gap-2 hover:text-white"><Mail className="h-4 w-4" strokeWidth={1.25} />{EMAIL_SUPPORT}</a>
          <span className="inline-flex items-center gap-2"><MessageCircle className="h-4 w-4" strokeWidth={1.25} />Nova is in the corner of every page</span>
        </div>
      </Chapter>

      <Chapter id="resume" registerRef={registerRef} bg="linear-gradient(165deg,#eef0e7 0%,#e2e7d8 60%,#d2dbc4 100%)" orb="rgba(122,143,105,.30)" word="Return">
        <Eyebrow>Resume anywhere</Eyebrow>
        <h2 className="mt-10 max-w-4xl font-display text-[13vw] font-light leading-[0.98] tracking-[-0.03em] sm:text-[8vw] lg:text-[6.5rem]">Leave.<br /><em className="font-light italic text-[#5c7355]">Return where you left off.</em></h2>
        <p className="mt-10 max-w-xl text-[16px] font-light leading-relaxed text-[#22302a]/70 sm:text-[18px]">Start on the web, continue in your portal with the same email, or pick the thread up by phone, text or email — the team sees the same journey.</p>
        {saved?.to && (
          <div className="mt-10 flex flex-wrap items-center gap-4 border-y border-[#22302a]/20 py-6">
            <span className="text-[11px] font-medium uppercase tracking-[0.28em] text-[#22302a]/55">On this device</span>
            <CircleLink to={saved.to} solid>Resume: {saved.label}</CircleLink>
          </div>
        )}
        <div className="mt-12 grid max-w-4xl gap-0">
          {[
            ['Web portal', partner ? 'Clinic, provider, pharmacy and creator portals' : 'Your patient portal and journey', null, () => login(partner ? '/portal/clinic' : '/portal/patient')],
            ['Phone', PHONE_DISPLAY, PHONE_TEL, null],
            ['Text', 'Message the team from your phone', PHONE_SMS, null],
            ['Email', EMAIL_SUPPORT, `mailto:${EMAIL_SUPPORT}?subject=${encodeURIComponent('Resume my MedRevolve journey')}`, null],
          ].map(([label, detail, href, action]) => (
            <div key={label} className="grid grid-cols-[7rem_1fr_auto] items-center gap-4 border-t border-[#22302a]/20 py-5 last:border-b">
              <span className="text-[11px] font-medium uppercase tracking-[0.28em] text-[#22302a]/55">{label}</span>
              <span className="text-[15px] font-light text-[#22302a]/80">{detail}</span>
              {href ? <a href={href} aria-label={`${label}: ${detail}`} className="grid h-11 w-11 place-items-center rounded-full border border-[#22302a]/30 transition-colors duration-500 hover:border-[#22302a]/80"><ArrowUpRight className="h-4 w-4" strokeWidth={1.25} /></a> : <button type="button" onClick={action} aria-label={`${label}: ${detail}`} className="grid h-11 w-11 place-items-center rounded-full border border-[#22302a]/30 transition-colors duration-500 hover:border-[#22302a]/80"><ArrowUpRight className="h-4 w-4" strokeWidth={1.25} /></button>}
            </div>
          ))}
        </div>
        <div className="mt-10 flex flex-wrap gap-3 text-[13px] font-light">
          <Link to="/portal" className="underline underline-offset-8 hover:text-[#5c7355]">All portals</Link>
          <Link to="/choose" className="underline underline-offset-8 hover:text-[#5c7355]">Who we help</Link>
          {!partner && <Link to="/patient-faq" className="underline underline-offset-8 hover:text-[#5c7355]">Patient FAQ</Link>}
        </div>
      </Chapter>

      </>)}

      <Chapter id={partner ? 'contact' : 'closing'} registerRef={registerRef} dark bg="linear-gradient(165deg,#14201a 0%,#0e1713 70%,#0a120e 100%)" orb="rgba(201,164,106,.26)" word={partner ? 'Contact' : 'Begin'}>
        <Eyebrow dark>{partner ? '07 — Contact' : 'Prices before you start'}</Eyebrow>
        <h2 className="mt-10 max-w-5xl font-display text-[14vw] font-light leading-[0.95] tracking-[-0.03em] sm:text-[9vw] lg:text-[7.5rem]">
          {partner ? <>Begin<br /><em className="font-light italic text-[#d8c49a]">under your name.</em></> : <>Begin<br /><em className="font-light italic text-[#d8c49a]">with a clinician.</em></>}
        </h2>
        <p className="mt-10 max-w-xl text-[16px] font-light leading-relaxed text-[#f3efe4]/70 sm:text-[18px]">
          {partner ? 'Book a twenty-minute demo, or get a setup quote for your clinic, med spa, pharmacy or brand.' : 'Cash prices are listed on every program page. A clinician decides what, if anything, is prescribed.'}
        </p>
        <div className="mt-12 flex flex-wrap gap-3">
          {partner ? (<>
            <CircleLink href={BOOKING_URL} dark>Book a demo</CircleLink>
            <CircleLink to="/quote" dark>Get a quote</CircleLink>
            <CircleLink to="/Contact" dark>Contact</CircleLink>
            {WHATSAPP_URL && <CircleLink href={WHATSAPP_URL} dark>WhatsApp</CircleLink>}
          </>) : (<>
            <CircleLink dark to="/portal/patient">Sign up</CircleLink>
            <CircleLink to="/shop" dark>Shop care</CircleLink>
            <CircleLink to="/PatientPortal" dark>Patient portal</CircleLink>
          </>)}
        </div>
        {partner && (
          <div className="mt-14 flex flex-wrap gap-x-10 gap-y-3 border-t border-[#f3efe4]/25 pt-8 text-[13px] font-light text-[#f3efe4]/70">
            <a href={PHONE_TEL} className="inline-flex items-center gap-2 transition-colors duration-500 hover:text-white"><Phone className="h-4 w-4" strokeWidth={1.25} />{PHONE_DISPLAY}</a>
            <a href={`mailto:${EMAIL_SUPPORT}`} className="inline-flex items-center gap-2 transition-colors duration-500 hover:text-white"><Mail className="h-4 w-4" strokeWidth={1.25} />{EMAIL_SUPPORT}</a>
            <span className="inline-flex items-center gap-2"><MessageCircle className="h-4 w-4" strokeWidth={1.25} />Nova answers around the clock; people Mon–Fri, 9 AM–5 PM ET</span>
          </div>
        )}
      </Chapter>
    </div>
  );
}
