import React, { useEffect, useState } from 'react';

const px = (id) => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=1400`;

// Real, licensed stock photography of Indian parents. Background only: heavily
// blurred, faded and vibrant, so the colour stays alive without ever competing
// with the text in front. To add a photo, add its verified Pexels id to a group
// below — no other change is needed; the rotation picks it up automatically.
// Audience order: Andhra Pradesh & Telangana (Telugu families — Hyderabad,
// Tirupati, Telugu homes and villages) first, Hindi-speaking regions next,
// more regions of India after that. The Andhra & Telangana group is first in
// the rotation; its photos are added as soon as verified Pexels ids for
// Telugu families are supplied — the existing photos below are NOT labelled
// as Andhra/Telangana, because their known settings are Delhi and Mumbai.
export const BACKDROP_GROUPS = [
  {
    key: 'andhra-telangana',
    label: 'Andhra Pradesh & Telangana — Telugu families first',
    photos: [
      // Drop verified Pexels ids for Telugu families here first, e.g.
      // { id: 0, alt: 'A Telugu family at home in Hyderabad' },
    ],
  },
  {
    key: 'hindi-belt',
    label: 'Hindi-speaking regions next',
    photos: [
      { id: 37956311, alt: 'An Indian couple in traditional clothing on a walk in a Delhi park' },
      { id: 19810785, alt: 'An elderly Indian woman holding hands with a younger woman' },
    ],
  },
  {
    key: 'more-regions',
    label: 'More regions of India',
    photos: [
      { id: 6514796, alt: 'A South Asian family photographed together' },
      { id: 36684345, alt: 'Families waiting together at Mumbai airport' },
      { id: 12196743, alt: 'An elderly Indian couple smiling in a Mumbai street' },
      { id: 23489331, alt: 'An Indian senior couple dressed in traditional attire' },
      { id: 11398412, alt: 'An elderly Indian couple walking with shopping bags' },
      { id: 14798020, alt: 'An Indian parent on a video call back home' },
    ],
  },
];

export const BACKDROP_PHOTOS = BACKDROP_GROUPS.flatMap((g) => g.photos);

export default function VisitorBackdrop({ step = 0 }) {
  const [reduce, setReduce] = useState(false);
  const [tick, setTick] = useState(0);

  // Slow, gentle rotation through the photos (about one every 9 seconds),
  // on top of the step the family is on. Never fast, never flashy.
  useEffect(() => {
    if (reduce || BACKDROP_PHOTOS.length < 2) return;
    const t = window.setInterval(() => setTick((v) => v + 1), 9000);
    return () => window.clearInterval(t);
  }, [reduce]);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const apply = () => setReduce(mq.matches);
    apply();
    if (mq.addEventListener) mq.addEventListener('change', apply);
    else mq.addListener(apply);
    return () => {
      if (mq.removeEventListener) mq.removeEventListener('change', apply);
      else mq.removeListener(apply);
    };
  }, []);

  const active = BACKDROP_PHOTOS.length ? (Math.max(step, 0) + tick) % BACKDROP_PHOTOS.length : 0;

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden bg-[#F7F5F0]">
      {BACKDROP_PHOTOS.map((photo, i) => (
        <img
          key={photo.id}
          src={px(photo.id)}
          alt=""
          loading={i === 0 ? 'eager' : 'lazy'}
          className={`absolute inset-0 h-full w-full scale-110 object-cover ${
            reduce ? '' : 'vg-drift'
          } ${reduce ? '' : 'transition-opacity duration-[2400ms] ease-in-out'}`}
          style={{
            filter: 'blur(40px) saturate(1.25) brightness(1.02)',
            opacity: i === active ? 0.55 : 0,
          }}
        />
      ))}
      <div className="absolute inset-0 bg-[#F7F5F0]/78" />
      <div className="absolute inset-0 bg-gradient-to-b from-[#F7F5F0]/60 via-[#F7F5F0]/25 to-[#F7F5F0]/85" />
    </div>
  );
}