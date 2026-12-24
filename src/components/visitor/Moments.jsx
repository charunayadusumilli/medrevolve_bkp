import React from 'react';

const px = (id) => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=900`;

// Honest, descriptive captions only — these are licensed stock photographs, not customers.
const TILES = [
  { id: 36684345, caption: 'Arriving at the airport' },
  { id: 6514796, caption: 'Together again at home' },
  { id: 14798020, caption: 'A video call back home' },
];

export default function Moments() {
  return (
    <section className="mt-8" aria-label="The moments this service is built around">
      <figure className="vg-rise relative overflow-hidden rounded-3xl border border-[#E8E0D5] bg-[#F7F5F0] shadow-sm">
        <img
          src={px(37956311)}
          alt=""
          aria-hidden="true"
          loading="lazy"
          className="h-28 w-full scale-110 object-cover opacity-60 sm:h-32"
          style={{ filter: 'blur(12px) saturate(1.35) brightness(1.05)' }}
        />
        <div className="absolute inset-0 bg-[#F7F5F0]/40" />
        <figcaption className="absolute inset-0 flex flex-col justify-center p-5 text-[#2D3A2D]">
          <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#4A6741]">The visit you are planning</p>
          <p className="mt-1 text-xl font-semibold leading-snug sm:text-2xl">From the first hug at arrivals to a slow walk in the evening.</p>
        </figcaption>
      </figure>

      <div className="mt-3 grid grid-cols-3 gap-3">
        {TILES.map((tile, i) => (
          <figure
            key={tile.id}
            className="vg-rise overflow-hidden rounded-2xl border border-[#E8E0D5] bg-white shadow-sm"
            style={{ animationDelay: `${120 + i * 120}ms` }}
          >
            <img src={px(tile.id)} alt={tile.caption} loading="lazy" className="h-20 w-full scale-110 object-cover opacity-75 sm:h-24" style={{ filter: 'blur(6px) saturate(1.3) brightness(1.04)' }} />
            <figcaption className="px-2.5 py-2 text-[11px] font-medium leading-tight text-[#5A6B5A] sm:text-xs">
              {tile.caption}
            </figcaption>
          </figure>
        ))}
      </div>

      <p className="mt-3 text-center text-[11px] leading-relaxed text-gray-500">
        Photography illustrates the kind of moments this service is built around. These are licensed stock photos, not MedRevolve customers.
      </p>
    </section>
  );
}