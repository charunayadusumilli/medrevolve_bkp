import React, { useState } from 'react';
import { ExternalLink, Loader2, MonitorPlay, ShieldCheck } from 'lucide-react';

export const STATUS_LABELS = {
  intake_completed: 'Intake saved',
  invited: 'Consultation link ready',
  approved: 'Provider approved',
  rejected: 'Not approved',
  deferred: 'Needs more review',
  rx_confirmed: 'Prescription confirmed',
  shipped: 'Shipped',
};

export function ConsultStatusPill({ status, testMode }) {
  if (!status && !testMode) return null;
  const label = STATUS_LABELS[status] || 'Consultation in progress';
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#4A6741]/10 px-3 py-1 text-xs font-semibold text-[#4A6741]">
        <ShieldCheck className="h-3.5 w-3.5" />
        {label}
      </span>
      {testMode && (
        <span className="rounded-full bg-[#9A6B3F]/15 px-3 py-1 text-xs font-semibold text-[#9A6B3F]">
          Sandbox test mode
        </span>
      )}
    </div>
  );
}

export default function ConsultLaunch({
  invite,
  status,
  testMode,
  busy = false,
  error = '',
  onRetry,
  fallbackHref = '',
}) {
  const [embed, setEmbed] = useState(false);
  const meetingUrl = invite?.meeting_url;

  return (
    <div className="rounded-2xl border border-[#E8E0D5] bg-white p-5">
      <ConsultStatusPill status={status} testMode={testMode ?? invite?.test_mode} />

      {error && (
        <p className="mt-3 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>
      )}

      {meetingUrl ? (
        <div className="mt-4">
          <a
            href={meetingUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full bg-[#4A6741] px-6 text-[15px] font-semibold text-white transition-colors hover:bg-[#3D5636] sm:w-auto"
          >
            Launch Qualiphy Consultation
            <ExternalLink className="h-4 w-4" />
          </a>
          <button
            type="button"
            onClick={() => setEmbed((value) => !value)}
            className="mt-3 inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-[#4A6741] underline"
          >
            <MonitorPlay className="h-4 w-4" />
            {embed ? 'Hide the embedded visit' : 'Open it inside this page instead'}
          </button>
          {embed && (
            <div className="mt-3 overflow-hidden rounded-2xl border border-[#E8E0D5]">
              <iframe
                title="MedRevolve consultation"
                src={meetingUrl}
                allow="camera; microphone; fullscreen; display-capture"
                className="h-[640px] w-full border-0"
              />
            </div>
          )}
          <p className="mt-3 text-xs leading-relaxed text-[#5A6B5A]">
            If the link does not open, use the consult form on this page instead.
          </p>
        </div>
      ) : (
        <p className="mt-3 text-sm leading-relaxed text-[#5A6B5A]">
          {busy ? 'Creating your consultation link…' : 'Your consultation link will appear here once it is created.'}
        </p>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-3">
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            disabled={busy}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#4A6741] px-4 text-sm font-semibold text-[#4A6741] disabled:opacity-60"
          >
            {busy && <Loader2 className="h-4 w-4 animate-spin" />}
            {meetingUrl ? 'Create a new consultation link' : 'Create my consultation link'}
          </button>
        )}
        {fallbackHref && (
          <a
            href={fallbackHref}
            className="inline-flex min-h-[44px] items-center text-sm font-semibold text-[#4A6741] underline"
          >
            Use the MedRevolve consult form instead
          </a>
        )}
      </div>
    </div>
  );
}