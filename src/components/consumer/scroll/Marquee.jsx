import React from 'react';
import { Stethoscope, MonitorSmartphone, Tag, Truck } from 'lucide-react';

const MARKS = [
  { icon: Stethoscope, label: 'Licensed providers' },
  { icon: MonitorSmartphone, label: '100% online' },
  { icon: Tag, label: 'Prices up front' },
  { icon: Truck, label: 'Shipped to your door' },
];

export default function Marquee() {
  const row = [...MARKS, ...MARKS, ...MARKS, ...MARKS];
  return (
    <div className="mt-8 overflow-hidden border-y border-site-line py-4" aria-label="What to expect">
      <div className="mr-marquee flex w-max gap-14">
        {row.map(({ icon: Icon, label }, i) => (
          <span key={`${label}-${i}`} aria-hidden={i >= MARKS.length} className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.12em] text-site-moss">
            <Icon className="h-5 w-5 text-site-rust" /> {label}
          </span>
        ))}
      </div>
      <style>{`@keyframes mr-marquee{to{transform:translateX(-50%)}}.mr-marquee{animation:mr-marquee 32s linear infinite}.mr-marquee:hover{animation-play-state:paused}@media (prefers-reduced-motion:reduce){.mr-marquee{animation:none}}`}</style>
    </div>
  );
}
