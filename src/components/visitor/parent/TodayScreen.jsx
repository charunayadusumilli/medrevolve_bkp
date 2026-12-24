import React from 'react';
import { Sun, Footprints, GlassWater } from 'lucide-react';
import { CARD, H, SUB } from './parentUi';

const IDEAS = [
  {
    icon: Sun,
    title: 'If it feels cold or windy',
    body: 'Stay warm inside, and save your walk for the milder part of the day.',
  },
  {
    icon: Footprints,
    title: 'On a calm, sunny day',
    body: 'A short walk after breakfast is a good time to be out. Take your time.',
  },
  {
    icon: GlassWater,
    title: 'Through the day',
    body: 'Drink water, and take your medicines at the same time each day.',
  },
];

export default function TodayScreen({ trip }) {
  const place = [trip.city, trip.state].filter(Boolean).join(', ');
  return (
    <div className="vg-rise">
      <h1 className={H}>For today</h1>
      <p className={SUB}>A few gentle ideas for your stay{place ? ` in ${place}` : ''}.</p>
      <div className="mt-6 space-y-3">
        {IDEAS.map(({ icon: Icon, title, body }) => (
          <div key={title} className={`${CARD} flex gap-4`}>
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-[#F7F5F0]">
              <Icon className="h-6 w-6 text-[#4A6741]" />
            </span>
            <div className="min-w-0">
              <p className="text-xl font-bold leading-snug text-[#2D3A2D]">{title}</p>
              <p className="mt-1 text-lg leading-relaxed text-[#5A6B5A]">{body}</p>
            </div>
          </div>
        ))}
      </div>
      <p className="mt-4 px-2 text-center text-sm leading-relaxed text-gray-500">
        Gentle, general ideas based on your stay location and dates. This is not medical advice, and it is not a live weather forecast.
      </p>
    </div>
  );
}