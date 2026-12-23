import React, { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import ScrollFilm from '@/components/film/ScrollFilm'; import ConsumerCapture from '@/components/consumer/ConsumerCapture';
import FeaturedWeightLoss from '@/components/consumer/FeaturedWeightLoss';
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
      <ScrollFilm variant="consumer" /> <ConsumerCapture source="homepage" />

      <FeaturedWeightLoss safety={CARE[0].safety} labelLinks={LABEL_LINKS} trademarkNote={TRADEMARK_NOTE} />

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