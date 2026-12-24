import React from 'react';
import { Plane, Home, CalendarDays } from 'lucide-react';
import { CARD, H, SUB, pretty } from './parentUi';

function Row({ icon: Icon, label, value, note, last }) {
  return (
    <li className="relative flex gap-4 pb-7 last:pb-0">
      {!last && <span className="vg-draw absolute left-[19px] top-10 h-full w-0.5 bg-[#E8E0D5]" />}
      <span className="relative z-10 grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#F7F5F0] ring-1 ring-[#E8E0D5]">
        <Icon className="h-5 w-5 text-[#4A6741]" />
      </span>
      <div className="min-w-0 pt-1">
        <p className="text-sm font-semibold uppercase tracking-wide text-[#5A6B5A]">{label}</p>
        <p className="mt-0.5 text-2xl font-bold leading-snug text-[#2D3A2D]">{value}</p>
        {note && <p className="mt-1 text-base text-[#5A6B5A]">{note}</p>}
      </div>
    </li>
  );
}

export default function JourneyScreen({ trip }) {
  const city = [trip.city, trip.state].filter(Boolean).join(', ');
  const days = trip.stay_days ? `${trip.stay_days} days` : '';
  return (
    <div className="vg-rise">
      <h1 className={H}>Your journey</h1>
      <p className={SUB}>Here is the plan for your stay. Your family keeps this up to date.</p>
      <div className={`mt-6 ${CARD}`}>
        <ul>
          <Row icon={Plane} label="Your flight lands" value={pretty(trip.arrival_date) || 'Date to be confirmed'} />
          <Row
            icon={Home}
            label="You will stay in"
            value={city || 'City to be confirmed'}
            note={days ? `About ${days} together` : ''}
          />
          <Row
            icon={CalendarDays}
            label="You fly home on"
            value={pretty(trip.departure_date) || 'Date to be confirmed'}
            last
          />
        </ul>
      </div>
    </div>
  );
}