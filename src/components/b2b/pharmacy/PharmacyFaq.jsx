import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';
import { PHARMACY_FAQS, PHARMACY_HREF } from '@/lib/partner/pharmacyIntegration';

export default function PharmacyFaq() {
  const [open, setOpen] = useState(0);

  return (
    <section className="bg-site-cream">
      <div className="mx-auto max-w-3xl px-5 py-14 sm:px-8 md:py-20">
        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-site-rust">Questions</p>
        <h2 className="mt-3 font-display text-[30px] leading-tight tracking-tight text-site-moss sm:text-[40px]">
          Pharmacy integration, answered.
        </h2>

        <div className="mt-8 border-t border-site-line">
          {PHARMACY_FAQS.map((item, i) => {
            const isOpen = open === i;
            return (
              <div key={item.q} className="border-b border-site-line">
                <button
                  type="button"
                  onClick={() => setOpen(isOpen ? -1 : i)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-4 py-4 text-left"
                >
                  <span className="text-[14px] font-semibold text-site-moss">{item.q}</span>
                  <ChevronDown className={`h-4 w-4 shrink-0 text-site-greige transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                </button>
                {isOpen && (
                  <div className="pb-5">
                    <p className="text-[13px] leading-relaxed text-site-greige">{item.a}</p>
                    {item.q.startsWith('I am a pharmacy') && (
                      <Link to={PHARMACY_HREF} className="mt-3 inline-flex text-[12.5px] font-semibold text-site-moss underline underline-offset-4">
                        Open the pharmacy partner intake
                      </Link>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}