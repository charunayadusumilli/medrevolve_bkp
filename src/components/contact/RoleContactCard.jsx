import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import ChannelStrip from '@/components/contact/ChannelStrip';
import SecureMessageForm from '@/components/contact/SecureMessageForm';
import { ROLE_BY_PERSONA, ROLE_LABEL } from '@/lib/contact/channels';

/**
 * Contextual contact entry point for a journey. Secure messaging is the default;
 * other channels show only their real status.
 */
export default function RoleContactCard({ persona = 'patient', title = 'Contact and support', note }) {
  const role = ROLE_BY_PERSONA[persona] || 'general';
  const [open, setOpen] = useState(false);

  return (
    <section className="border-t border-site-line pt-6">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h2 className="font-display text-[22px] font-light tracking-tight text-site-moss">{title}</h2>
        <span className="text-[11px] text-site-greige">{ROLE_LABEL[role]} channels</span>
      </div>
      <p className="mt-1 max-w-2xl text-[12.5px] leading-relaxed text-site-greige">
        {note || 'Secure in-portal messaging is the default for anything clinical. Channels that need a vendor, a number or a signed BAA show as pending, not live.'}
      </p>

      <div className="mt-4">
        <ChannelStrip role={role} onSelect={() => setOpen(true)} />
      </div>

      {open ? (
        <div className="mt-5">
          <SecureMessageForm persona={persona} />
        </div>
      ) : (
        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="rounded-full bg-site-moss px-5 py-2.5 text-[12.5px] font-semibold text-site-cream"
          >
            Start a secure message
          </button>
          <Link to="/message" className="text-[12px] font-semibold text-site-moss underline underline-offset-4">
            Open the message page
          </Link>
          <Link to="/ask" className="text-[12px] text-site-greige underline underline-offset-4">
            Ask a general question
          </Link>
        </div>
      )}

      <p className="mt-4 text-[11px] leading-relaxed text-site-greige">
        Calls and video are recorded only with notice and consent. Transcripts are restricted by role and can be
        deleted on request. Response targets are internal and are never published as a guarantee.
      </p>
    </section>
  );
}