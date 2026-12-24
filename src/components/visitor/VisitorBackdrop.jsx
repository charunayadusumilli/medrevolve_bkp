import React, { useEffect, useState } from 'react';

const px = (id) => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=1400`;

// Real, licensed stock photography of Indian parents, matched to the step the family is on.
export const BACKDROP_PHOTOS = [
  { id: 37956311, alt: 'An Indian couple in traditional clothing on a walk in a Delhi park' },
  { id: 6514796, alt: 'A South Asian family photographed together' },
  { id: 19810785, alt: 'An elderly Indian woman holding hands with a younger woman' },
  { id: 36684345, alt: 'Families waiting together at Mumbai airport' },
  { id: 12196743, alt: 'An elderly Indian couple smiling in a Mumbai street' },
  { id: 23489331, alt: 'An Indian senior couple dressed in traditional attire' },
  { id: 11398412, alt: 'An elderly Indian couple walking with shopping bags' },
];

export default function VisitorBackdrop({ step = 0 }) {
  const [reduce, setReduce] = useState(false);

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

  const active = Math.min(Math.max(step, 0), BACKDROP_PHOTOS.length - 1);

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
            filter: 'blur(48px) saturate(0.7) brightness(1.05)',
            opacity: i === active ? 0.42 : 0,
          }}
        />
      ))}
      <div className="absolute inset-0 bg-[#F7F5F0]/90" />
      <div className="absolute inset-0 bg-gradient-to-b from-[#F7F5F0]/80 via-[#F7F5F0]/40 to-[#F7F5F0]/95" />
    </div>
  );
}