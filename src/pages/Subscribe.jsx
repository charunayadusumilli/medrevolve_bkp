import React from 'react';
import NewsletterForm from '@/components/site/NewsletterForm';

/** Public audience-capture landing page — share as /subscribe?utm_source=...&utm_campaign=... */
export default function Subscribe() {
  return (
    <main className="mx-auto max-w-7xl px-5 py-14 sm:px-8 md:py-20">
      <div className="max-w-xl">
        <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-site-greige">MedRevolve audience</p>
        <h1 className="mt-3 font-display text-[34px] leading-tight text-site-moss">Subscribe by email, text, or both</h1>
        <p className="mt-3 text-[14px] leading-relaxed text-site-greige">
          Care notes and new treatment announcements, about once a month. Choose only the channels you want —
          each has its own consent box, and you can unsubscribe at any time. Already subscribed? Submitting
          again updates your existing subscription instead of creating a duplicate.
        </p>
        <div className="mt-8">
          <NewsletterForm captureForm="subscribe_page" />
        </div>
      </div>
    </main>
  );
}
