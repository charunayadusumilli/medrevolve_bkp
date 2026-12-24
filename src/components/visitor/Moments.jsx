import React from 'react';

const px = (id) => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=1200`;

// Photo-forward (Dec 2026): real photography, vivid, clear and in focus —
// "Don't blur it out." No blur, no opacity wash, no cream veil over the photos.
// The hero is a proper photograph with a gentle Ken Burns slow zoom; the
// copy sits in a clean white panel BELOW the photo, so the picture stays
// real life, in colour, in focus, and the text stays perfectly readable.
// Honest, descriptive captions only — licensed stock photographs, not customers.
const TILES = [
  { id: 36684345, caption: 'Arriving at the airport' },
  { id: 6514796, caption: 'Together again at home' },
  { id: 14798020, caption: 'A video call back home' },
  { id: 11398412, caption: 'A slow walk together' },
];

export default function Moments() {
  return (
    <section className="mt-8" aria-label="The moments this service is built around">
      <figure className="vg-rise overflow-hidden rounded-3xl border border-[#E8E0D5] bg-white shadow-sm">
        <div className="overflow-hidden">
          <img src={px(37956311)} alt="An Indian couple in traditional clothing on a walk in a Delhi park" loading="eager" className="vg-kenburns h-56 w-full object-cover sm:h-72" />
        </div>
        <figcaption className="border-t border-[#E8E0D5] bg-white p-5 text-[#2D3A2D]">
          <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#4A6741]">The visit you are planning</p>
          <p className="mt-1 text-xl font-semibold leading-snug sm:text-2xl">From the first hug at arrivals to a slow walk in the evening.</p>
        </figcaption>
      </figure>
      <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {TILES.map((tile, i) => (
          <figure key={tile.id} className="vg-rise overflow-hidden rounded-2xl border border-[#E8E0D5] bg-white shadow-sm" style={{ animationDelay: `${120 + i * 120}ms` }}>
            <div className="overflow-hidden">
              <img src={px(tile.id)} alt={tile.caption} loading="lazy" className="vg-kenburns h-32 w-full object-cover sm:h-36" />
            </div>
            <figcaption className="border-t border-[#E8E0D5] bg-white px-2.5 py-2 text-[11px] font-medium leading-tight text-[#5A6B5A] sm:text-xs">{tile.caption}</figcaption>
          </figure>
        ))}
      </div>
      <p className="mt-3 text-center text-[11px] leading-relaxed text-gray-500">Photography illustrates the kind of moments this service is built around. These are licensed stock photos, not MedRevolve customers.</p>
    </section>
  );
}
