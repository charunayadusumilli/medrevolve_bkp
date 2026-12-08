import React from 'react';
import { STEPS, CARE_IMAGES, IMAGE_NOTE } from '@/lib/consumer/care';

export default function HowItWorks() {
  return (
    <section className="bg-site-moss text-site-cream">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-16 sm:px-8 md:grid-cols-2 md:py-24">
        <figure>
          <img src={CARE_IMAGES.visit} alt="Person on a video visit with a clinician" loading="lazy" className="aspect-[4/3] w-full rounded-2xl object-cover" />
          <figcaption className="mt-2 text-[11px] opacity-60">{IMAGE_NOTE}</figcaption>
        </figure>
        <div>
          <h2 className="font-display text-[34px] leading-tight tracking-tight sm:text-[44px]">Three steps. No waiting room.</h2>
          <ol className="mt-8 space-y-6">
            {STEPS.map((step, i) => (
              <li key={step.title} className="flex gap-4">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-site-cream/40 text-[13px] font-semibold">{i + 1}</span>
                <div>
                  <p className="text-[17px] font-semibold">{step.title}</p>
                  <p className="mt-1 text-[14px] leading-relaxed opacity-80">{step.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
