import React from 'react';
import { Video, ClipboardList } from 'lucide-react';

export const CONSULT_MODES = [
  {
    value: 'sync',
    title: 'Immediate Live Provider Consult',
    sub: 'Synchronous — video or phone',
    icon: Video,
    desc: 'Meet a licensed provider now, in this session.',
  },
  {
    value: 'async',
    title: 'Remote Provider Review',
    sub: 'Asynchronous — intake questionnaire review',
    icon: ClipboardList,
    desc: 'A licensed provider reviews your intake and responds, with no live visit.',
  },
];

export default function ConsultModePicker({ value, onChange, testMode, onTestMode }) {
  return (
    <div>
      <p className="text-sm font-medium text-[#2D3A2D]">Consultation mode</p>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        {CONSULT_MODES.map((mode) => {
          const Icon = mode.icon;
          const active = value === mode.value;
          return (
            <button
              key={mode.value}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(mode.value)}
              className={`rounded-2xl border p-4 text-left transition-colors ${
                active ? 'border-[#4A6741] bg-[#4A6741]/5' : 'border-[#E8E0D5] bg-white hover:border-[#4A6741]/50'
              }`}
            >
              <span className="flex items-center gap-2">
                <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-[#4A6741]' : 'text-[#5A6B5A]'}`} />
                <span className="text-sm font-semibold text-[#2D3A2D]">{mode.title}</span>
              </span>
              <span className="mt-1 block text-[11px] font-medium uppercase tracking-[0.12em] text-[#9A6B3F]">
                {mode.sub}
              </span>
              <span className="mt-2 block text-xs leading-relaxed text-[#5A6B5A]">{mode.desc}</span>
            </button>
          );
        })}
      </div>

      {onTestMode && (
        <label className="mt-3 flex cursor-pointer items-start gap-3 rounded-2xl border border-[#E8E0D5] bg-white p-4">
          <input
            type="checkbox"
            checked={!!testMode}
            onChange={(event) => onTestMode(event.target.checked)}
            className="mt-0.5 h-5 w-5 shrink-0"
          />
          <span>
            <span className="block text-sm font-semibold text-[#2D3A2D]">Sandbox test mode</span>
            <span className="mt-0.5 block text-xs leading-relaxed text-[#5A6B5A]">
              On by default. Uses Qualiphy&apos;s free test exam, so no live provider is paged and nothing is charged.
              Turn this off only for a real patient consultation.
            </span>
          </span>
        </label>
      )}
    </div>
  );
}