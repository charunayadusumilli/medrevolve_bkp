import React, { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import CareHero from '@/components/consumer/care/CareHero';
import CategorySections from '@/components/consumer/care/CategorySections';
import CareProducts from '@/components/consumer/care/CareProducts';
import MomentCards from '@/components/consumer/care/MomentCards';
import ScrollScene from '@/components/consumer/scroll/ScrollScene';
import Reveal from '@/components/consumer/scroll/Reveal';
import { CATEGORY_SCENES, PROCESS_SCENES } from '@/lib/consumer/scenes';
import GoalPicker from '@/components/consumer/care/GoalPicker';
import { CARE, captureAttribution, TRADEMARK_NOTE, LABEL_LINKS } from '@/lib/consumer/care';
import { applyStoreSeo } from '@/lib/storefront/seo';

const COUNT_ON = [
  { title: 'Prices before you start', body: 'Cash prices are listed on every program page.' },
  { title: 'A clinician decides', body: 'Nothing is prescribed because you asked or paid for it.' },
  { title: 'Real people to text', body: 'Message us Monday to Friday, 9 AM to 5 PM ET.' },
];

export default function ConsumerHome() {
  const location = useLocation();

  useEffect(() => {
    captureAttribution(window.location.search);
    applyStoreSeo({
      title: 'MedRevolve — online care for weight, longevity, men and women',
      description: 'Online care for weight loss, longevity, men’s and women’s health, hair and skin. Cash prices shown up front.',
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
      <CareHero />
      <ScrollScene label="Care areas" items={CATEGORY_SCENES} />
      <MomentCards />
      <ScrollScene label="How it works" items={PROCESS_SCENES} perSegment={70} />
      <CategorySections />

      <section className="mx-auto max-w-7xl px-5 py-14 sm:px-8">
        <h2 className="font-display text-[32px] tracking-tight text-site-moss sm:text-[40px]">Weight care and cash prices</h2>
        <p className="mb-8 mt-2 text-[13px] text-site-greige">A clinician decides what, if anything, is prescribed.</p>
        <CareProducts care={CARE[0]} />
        <p className="mt-6 max-w-3xl text-[12px] leading-relaxed text-site-greige">
          <strong>Important safety information.</strong> {CARE[0].safety} Prescribing information:{' '}
          {LABEL_LINKS.map((l) => (
            <a key={l.name} href={l.href} target="_blank" rel="noopener noreferrer" className="mr-3 underline">{l.name}</a>
          ))}
          {TRADEMARK_NOTE}
        </p>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-14 sm:px-8 md:py-20">
        <h2 className="font-display text-[32px] tracking-tight text-site-moss sm:text-[40px]">What you can count on</h2>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {COUNT_ON.map((c, i) => (
            <Reveal key={c.title} delay={i * 90} className="rounded-2xl p-6" style={{ background: ['#dcebe0', '#f0e8dc', '#e1e9f0'][i] }}>
              <p className="text-[17px] font-semibold text-site-moss">{c.title}</p>
              <p className="mt-2 text-[14px] leading-relaxed text-site-greige">{c.body}</p>
            </Reveal>
          ))}
        </div>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link to="/PatientPortal" className="rounded-full border border-site-moss px-6 py-3 text-[13px] font-semibold text-site-moss">Open your patient portal</Link>
          <Link to="/patient-faq" className="rounded-full border border-site-line px-6 py-3 text-[13px] font-semibold text-site-moss">Read the FAQ</Link>
        </div>
      </section>

      <GoalPicker care={CARE[0]} title="What is your weight goal?" />
    </>
  );
}
