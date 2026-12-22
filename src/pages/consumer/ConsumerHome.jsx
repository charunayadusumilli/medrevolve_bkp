import React, { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import ScrollFilm from '@/components/film/ScrollFilm';
import CareProducts from '@/components/consumer/care/CareProducts';
import GoalPicker from '@/components/consumer/care/GoalPicker';
import { CARE, captureAttribution, TRADEMARK_NOTE, LABEL_LINKS } from '@/lib/consumer/care';
import ClinicalNetworkTrust from '@/components/consumer/ClinicalNetworkTrust';
import { applyStoreSeo } from '@/lib/storefront/seo';

const COUNT_ON = [
  { title: 'Cash price confirmed before you start', body: 'Your cash price is confirmed before you start, before any charge.' },
  { title: 'A clinician decides', body: 'Nothing is prescribed because you asked or paid for it.' },
  { title: 'Real people to text', body: 'Message us Monday to Friday, 9 AM to 5 PM ET.' },
];

export default function ConsumerHome() {
  const location = useLocation();

  useEffect(() => {
    captureAttribution(window.location.search);
    applyStoreSeo({
      title: 'MedRevolve — online care for weight, longevity, men and women',
      description: 'Online care for weight loss, longevity, men’s and women’s health, hair and skin. Cash price confirmed before you start.',
      path: '/',
    });
  }, []);

  useEffect(() => {
    const id = location.hash.replace('#', '');
    if (!id) return;
    const target = document.getElementById(id);
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [location.hash]);

  return (
    <>
      <ScrollFilm variant="consumer" />

      <section className="bg-[#f7f3e9] text-[#22302a]">
        <div className="calm-reveal mx-auto max-w-7xl px-6 py-24 sm:px-10 lg:px-16 lg:py-32">
          <p className="flex items-center gap-4 text-[10px] font-medium uppercase tracking-[0.34em] text-[#22302a]/55"><span className="h-px w-12 bg-[#22302a]/35" />Weight care · Assessment first</p>
          <h2 className="mt-8 max-w-3xl font-display text-[44px] font-light leading-[1.02] tracking-[-0.02em] sm:text-[64px]">Your cash price, confirmed before you start.</h2>
          <p className="mb-12 mt-5 text-[15px] font-light text-[#22302a]/65">Sign up and complete your assessment. A licensed clinician decides what, if anything, is prescribed, and nothing is charged before a clinician approves.</p>
          <CareProducts care={CARE[0]} />
          <p className="mt-10 max-w-3xl border-t border-[#22302a]/15 pt-6 text-[12px] font-light leading-relaxed text-[#22302a]/60">
            <strong className="font-medium">Important safety information.</strong> {CARE[0].safety} Prescribing information:{' '}
            {LABEL_LINKS.map((l) => (
              <a key={l.name} href={l.href} target="_blank" rel="noopener noreferrer" className="mr-3 underline underline-offset-4">{l.name}</a>
            ))}
            {TRADEMARK_NOTE}
          </p>
        </div>
      </section>

      <section className="bg-[#f7f3e9] text-[#22302a]">
        <div className="calm-reveal mx-auto max-w-7xl px-6 pb-24 sm:px-10 lg:px-16 lg:pb-32">
          <h2 className="font-display text-[40px] font-light leading-tight tracking-[-0.02em] sm:text-[56px]">What you can count on</h2>
          <div className="mt-12">
            {COUNT_ON.map((c, i) => (
              <div key={c.title} className="calm-card grid gap-2 rounded-2xl border-t border-[#22302a]/15 px-4 py-7 last:border-b hover:bg-white/40 sm:grid-cols-[5rem_1fr_1fr] sm:items-baseline">
                <span className="font-display text-[20px] font-light italic text-[#9a6b3f]">{String(i + 1).padStart(2, '0')}</span>
                <p className="text-[17px] font-normal">{c.title}</p>
                <p className="text-[14px] font-light leading-relaxed text-[#22302a]/65">{c.body}</p>
              </div>
            ))}
          </div>
          <div className="mt-10 flex flex-wrap gap-3">
            <Link to="/PatientPortal" className="calm-link rounded-full border border-[#22302a]/40 px-6 py-3 text-[13px] font-medium hover:border-[#22302a]">Open your patient portal</Link>
            <Link to="/patient-faq" className="calm-link rounded-full border border-[#22302a]/25 px-6 py-3 text-[13px] font-medium hover:border-[#22302a]">Read the FAQ</Link>
          </div>
        </div>
      </section>

      <ClinicalNetworkTrust />

      <GoalPicker care={CARE[0]} title="What is your weight goal?" />
    </>
  );
}