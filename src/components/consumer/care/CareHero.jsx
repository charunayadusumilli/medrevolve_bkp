import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Stethoscope, MonitorSmartphone, Tag, Truck } from 'lucide-react';
import { CARE, IMAGE_NOTE } from '@/lib/consumer/care';

const MARKS = [
  { icon: Stethoscope, label: 'Licensed providers' },
  { icon: MonitorSmartphone, label: '100% online' },
  { icon: Tag, label: 'Cash price confirmed first' },
  { icon: Truck, label: 'Shipped to your door' },
];

export default function CareHero() {
  return (
    <section id="programs" className="mx-auto max-w-7xl px-5 pb-14 pt-12 sm:px-8 md:pt-20">
      <h1 className="max-w-3xl font-display text-[46px] leading-[1.02] tracking-tight text-site-moss sm:text-[72px]">
        Medical care that fits your actual life.
      </h1>
      <p className="mt-5 max-w-xl text-[16px] leading-relaxed text-site-greige">
        Answer a few questions, see a licensed provider online, and only get treatment if it is right for you.
      </p>
      <div className="mt-10 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {CARE.slice(0, 4).map((c) => (
          <Link key={c.slug} to={`/care/${c.slug}`} className="group relative overflow-hidden rounded-2xl">
            <img src={c.image} alt="" className="aspect-[4/5] w-full object-cover transition-transform duration-300 group-hover:scale-[1.04]" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-4 text-white sm:p-5">
              <div>
                <p className="font-display text-[20px] leading-tight sm:text-[26px]">{c.label}</p>
                <p className="mt-1 text-[11px] opacity-85 sm:text-[12px]">{c.tile}</p>
              </div>
              <ArrowUpRight className="h-5 w-5 shrink-0" />
            </div>
          </Link>
        ))}
      </div>
      <p className="mt-2 text-[11px] text-site-greige">{IMAGE_NOTE}</p>
      <ul className="mt-8 grid grid-cols-2 gap-4 border-y border-site-line py-5 md:grid-cols-4">
        {MARKS.map(({ icon: Icon, label }) => (
          <li key={label} className="flex items-center gap-2 text-[13px] font-semibold text-site-moss">
            <Icon className="h-4 w-4 text-site-rust" /> {label}
          </li>
        ))}
      </ul>
    </section>
  );
}
