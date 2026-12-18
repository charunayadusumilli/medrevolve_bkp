import React, { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { CHANNEL_STATUS_COPY } from '@/lib/contact/channels';

/**
 * Channel availability for one ecosystem role. Live channels are actionable;
 * anything needing a vendor, number, agreement or BAA shows as pending with the reason.
 */
export default function ChannelStrip({ role = 'general', onSelect }) {
  const [channels, setChannels] = useState(null);

  useEffect(() => {
    (async () => {
      const page = await base44.entities.ContactChannel.list({ sort: 'display_order', limit: 20 });
      const items = (page.items || []).filter((c) => (c.ecosystem_roles || []).includes(role));
      setChannels(items);
    })();
  }, [role]);

  if (channels === null) return <div className="h-16 animate-pulse" />;
  if (channels.length === 0) return null;

  return (
    <ul className="border-t border-site-line">
      {channels.map((c) => {
        const live = c.status === 'configured';
        return (
          <li key={c.id} className="border-b border-site-line py-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className={`h-1.5 w-1.5 rounded-full ${live ? 'bg-emerald-600' : 'bg-site-greige/50'}`} aria-hidden="true" />
                <span className="text-[13px] font-medium text-site-moss">{c.label}</span>
              </div>
              <div className="flex items-center gap-3">
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                    live ? 'border-emerald-300 bg-emerald-50 text-emerald-900' : 'border-amber-300 bg-amber-50 text-amber-900'
                  }`}
                >
                  {CHANNEL_STATUS_COPY[c.status] || c.status}
                </span>
                {live && onSelect && (
                  <button type="button" onClick={() => onSelect(c)} className="text-[11.5px] font-semibold text-site-moss underline underline-offset-4">
                    Use this
                  </button>
                )}
              </div>
            </div>
            {!live && c.requirement_note && (
              <p className="mt-1 max-w-xl text-[11.5px] leading-relaxed text-site-greige">{c.requirement_note}</p>
            )}
          </li>
        );
      })}
    </ul>
  );
}