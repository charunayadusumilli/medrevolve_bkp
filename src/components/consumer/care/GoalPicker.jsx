import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export default function GoalPicker({ care, title }) {
  return (
    <section className="border-t border-site-line bg-site-surface">
      <div className="mx-auto max-w-xl px-5 py-14 sm:px-8 md:py-20">
        <h2 className="text-center font-display text-[32px] leading-tight tracking-tight text-site-moss sm:text-[40px]">{title}</h2>
        <div className="mt-8 space-y-3">
          {care.goals.map((goal) => (
            <Link key={goal} reloadDocument to={`/assessment/${care.slug}?goal=${encodeURIComponent(goal)}`} className="flex items-center justify-between rounded-xl border border-site-line bg-site-cream px-5 py-4 text-[15px] font-medium text-site-moss transition-colors hover:border-site-moss">
              {goal}<ArrowRight className="h-4 w-4" />
            </Link>
          ))}
        </div>
        <p className="mt-5 text-center text-[11px] text-site-greige">Prescription not guaranteed · US residents 18+</p>
      </div>
    </section>
  );
}
