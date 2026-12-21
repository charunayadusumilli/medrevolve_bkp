import React from 'react';
import { RUO_WEBSITE_PROMISE } from '@/lib/partner/website';

/** Required website-URL capture for the RUO Safeguard Audit intake. */
export default function RuoWebsiteField({ value, onChange, error }) {
  return (
    <div className="rounded-lg border border-site-rust/45 bg-site-surface p-4">
      <label className="block text-[12px] font-semibold text-site-moss" htmlFor="ruo-website-url">
        Website URL to audit *
      </label>
      <input
        id="ruo-website-url"
        className="mt-1.5 w-full min-h-[48px] rounded-lg border border-site-line bg-site-cream px-3.5 py-2.5 text-[16px] sm:text-[14px] text-site-moss outline-none focus:border-site-moss"
        type="text"
        inputMode="url"
        autoComplete="url"
        placeholder="https://yourwebsite.com"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
      <p className="mt-2 text-[12px] leading-relaxed text-site-greige">{RUO_WEBSITE_PROMISE}</p>
      {error && (
        <p role="alert" className="mt-2 text-[12px] font-semibold text-site-rust">
          {error}
        </p>
      )}
    </div>
  );
}