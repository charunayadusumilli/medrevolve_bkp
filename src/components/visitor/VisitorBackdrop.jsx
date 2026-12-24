import React, { useEffect, useState } from 'react';

const px = (id) => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=1400`;

// Real, licensed stock photography of Indian parents — shown FORWARD, vivid,
// clear and in focus (Dec 2026: the heavy-blur / faded treatment was removed
// — "Don't blur it out"). Photos are full colour and sharp; text stays readable
// because the copy sits on clean white cards in front, not because the photos
// are washed out. To add a photo, add its verified Pexels id to a group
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
      { id: 37956311, alt: 'An elegant Indian senior couple together in a Delhi park, warm afternoon light' },
      { id: 20676213, alt: 'An elderly Indian couple together beside old stone arches, warm light' },
    ],
  },
  {
    key: 'more-regions',
    label: 'More regions of India',
    photos: [
      { id: 19811308, alt: 'An elegant Indian senior couple together outdoors in warm natural light' },
      { id: 23489326, alt: 'An elegantly dressed Indian senior couple together in soft evening light' },
      { id: 38761146, alt: 'An elderly Indian couple together outdoors in warm natural light' },
      { id: 23489331, alt: 'An Indian senior couple in elegant traditional attire, warm light' },
      { id: 1370281, alt: 'An elderly Indian couple together on a slow boat ride' },
      { id: 9761734, alt: 'An elderly Indian couple sharing a warm moment under the trees' },
    ],
  },
];

export const BACKDROP_PHOTOS = BACKDROP_GROUPS.flatMap((g) => g.photos);

// Dynamic selection: read the family's own sourced data — where the parents
// are travelling FROM (ticket origin city / route, passport nationality) and
// where they will BE staying (stay city / state on the record) — and pick
// the ambient photo set to match their real region. Returns a group key, or
// null when the record gives no region signal at all. Before any family data
// exists (first landing, logged-out), callers default to 'andhra-telangana'.
const TELUGU_WORDS = ['hyderabad', 'secunderabad', 'tirupati', 'tirumala', 'vijayawada', 'visakhapatnam', 'vizag', 'guntur', 'warangal', 'nellore', 'kakinada', 'rajahmundry', 'andhra', 'telangana', 'telugu'];
const HINDI_WORDS = ['delhi', 'new delhi', 'jaipur', 'lucknow', 'kanpur', 'varanasi', 'agra', 'patna', 'bhopal', 'indore', 'chandigarh', 'amritsar', 'ludhiana', 'uttar pradesh', 'madhya pradesh', 'bihar', 'rajasthan', 'haryana', 'punjab', 'hindi'];
const OTHER_WORDS = ['mumbai', 'pune', 'nagpur', 'chennai', 'bengaluru', 'bangalore', 'kolkata', 'kochi', 'thiruvananthapuram', 'kerala', 'tamil nadu', 'karnataka', 'west bengal', 'maharashtra', 'gujarat', 'ahmedabad'];
export function detectRegion({ origin = '', stayCity = '', stayState = '', nationality = '' } = {}) {
  const text = [origin, stayCity, stayState, nationality].join(' ').toLowerCase();
  if (!text.trim()) return null;
  if (TELUGU_WORDS.some((w) => text.includes(w))) return 'andhra-telangana';
  if (HINDI_WORDS.some((w) => text.includes(w))) return 'hindi-belt';
  if (OTHER_WORDS.some((w) => text.includes(w))) return 'more-regions';
  return null;
}

// Order the photo groups for a region: the matching group first, then the
// default audience order (Andhra Pradesh / Telangana, Hindi belt, others).
export function orderBackdropPhotos(region) {
  const byKey = Object.fromEntries(BACKDROP_GROUPS.map((g) => [g.key, g.photos]));
  const fallback = ['andhra-telangana', 'hindi-belt', 'more-regions'];
  const order = region ? [region, ...fallback.filter((k) => k !== region)] : fallback;
  return order.flatMap((k) => byKey[k] || []);
}

export default function VisitorBackdrop({ step = 0, origin = '', stayCity = '', stayState = '', nationality = '' }) {
  // Who is coming decides the imagery: origin + stay location from the
  // family's own record, defaulting to Andhra Pradesh / Telangana first.
  const region = detectRegion({ origin, stayCity, stayState, nationality }) || 'andhra-telangana';
  const photos = orderBackdropPhotos(region);
  const [reduce, setReduce] = useState(false);
  const [tick, setTick] = useState(0);

  // Slow, gentle rotation through the photos (about one every 9 seconds),
  // on top of the step the family is on. Never fast, never flashy.
  useEffect(() => {
    if (reduce || photos.length < 2) return;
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

  const active = photos.length ? (Math.max(step, 0) + tick) % photos.length : 0;

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden bg-[#F7F5F0]">
      {photos.map((photo, i) => (
        <img
          key={photo.id}
          src={px(photo.id)}
          alt={photo.alt || ''}
          loading={i === 0 ? 'eager' : 'lazy'}
          className={`absolute inset-0 h-full w-full object-cover vg-photo ${
            i === active && !reduce ? 'vg-kenburns' : ''
          } ${reduce ? '' : 'transition-opacity duration-[2400ms] ease-in-out'}`}
          style={{ opacity: i === active ? 1 : 0 }}
        />
      ))}
      {/* No blur, no cream veil, no vignette wash: the photo is the picture.
          Only a whisper of shade at the very top edge, where the page header
          sits — the copy itself lives on clean white cards in front. */}
      <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-[#F7F5F0]/55 to-transparent" />
    </div>
  );
}