import React from 'react';
import SecureMessageForm from '@/components/contact/SecureMessageForm';
import ChannelStrip from '@/components/contact/ChannelStrip';
import { EMERGENCY_LINE } from '@/lib/contact/channels';

export default function SecureMessagePage() {
  return (
    <div className="min-h-screen bg-site-cream">
      <div className="mx-auto max-w-3xl px-5 py-14 sm:px-8 md:py-20">
        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-site-rust">Secure message</p>
        <h1 className="mt-4 font-display text-[34px] font-light leading-[1.02] tracking-tight text-site-moss sm:text-[52px]">
          Write to the care team.
        </h1>
        <p className="mt-3 max-w-xl text-[14px] leading-relaxed text-site-greige">
          This stays inside your portal record. It is the only channel here that may carry clinical detail.
        </p>

        <p className="mt-5 border-l-2 border-site-rust bg-site-surface p-3 text-[12px] leading-relaxed text-site-moss">
          {EMERGENCY_LINE}
        </p>

        <div className="mt-8">
          <SecureMessageForm persona="patient" />
        </div>

        <div className="mt-10">
          <h2 className="font-display text-[20px] font-light tracking-tight text-site-moss">Other channels</h2>
          <div className="mt-3">
            <ChannelStrip role="patient" />
          </div>
        </div>
      </div>
    </div>
  );
}