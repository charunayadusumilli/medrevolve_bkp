import React, { useRef, useState } from 'react';
import { Loader2, Paperclip, X } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import RuoWebsiteField from '@/components/b2b/RuoWebsiteField';
import RuoWhatYouGet from '@/components/b2b/RuoWhatYouGet';
import { normalizeWebsiteUrl, RUO_WEBSITE_ERROR } from '@/lib/partner/website';

const field = 'mt-1.5 w-full min-h-[48px] rounded-lg border border-site-line bg-site-cream px-3.5 py-2.5 text-[16px] sm:text-[14px] text-site-moss outline-none focus:border-site-moss';
const label = 'block text-[12px] font-semibold text-site-moss';
const warn = 'mt-1 text-[12px] font-semibold text-site-rust';

/** RUO Safeguard Audit intake: website, marketing in use, payment processors, pricing list, other details. */
export default function RuoAuditFields({ form, setField, showErrors = false }) {
  const fileInput = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');

  const pricingCheck = normalizeWebsiteUrl(form.ruo_pricing_url);
  const pricingUrlError = form.ruo_pricing_url.trim() && !pricingCheck.ok ? RUO_WEBSITE_ERROR : '';
  const pricingMissing = !form.ruo_pricing_file_uri && !pricingCheck.ok;

  async function onPick(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setUploadError('');
    setUploading(true);
    try {
      const res = await base44.integrations.Core.UploadPrivateFile({ file });
      if (!res?.file_uri) throw new Error('no file uri');
      setField('ruo_pricing_file_uri', res.file_uri);
      setField('ruo_pricing_file_name', file.name);
    } catch {
      setUploadError('That file did not upload. Try again, or paste a link to your pricing list instead.');
    }
    setUploading(false);
  }

  return (
    <div className="space-y-4 rounded-lg border border-site-rust/45 bg-site-surface p-4">
      <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-site-rust">
        RUO Safeguard Audit intake
      </p>

      <RuoWebsiteField
        value={form.website_url}
        onChange={(v) => setField('website_url', v)}
        error={
          form.website_url && !normalizeWebsiteUrl(form.website_url).ok
            ? RUO_WEBSITE_ERROR
            : showErrors && !form.website_url.trim()
              ? 'Enter the website URL to audit.'
              : ''
        }
      />

      <RuoWhatYouGet />

      <div>
        <label className={label} htmlFor="ruo-marketing">
          Marketing you are currently using *
        </label>
        <input
          id="ruo-marketing"
          className={field}
          placeholder="e.g. Meta ads, Google, an agency, or none"
          value={form.ruo_marketing_current}
          onChange={(e) => setField('ruo_marketing_current', e.target.value)}
        />
        {showErrors && !form.ruo_marketing_current.trim() && (
          <p className={warn}>Tell us what marketing you run today, or write “none”.</p>
        )}
      </div>

      <div>
        <label className={label} htmlFor="ruo-processors">
          Payment processors and how they are connected *
        </label>
        <textarea
          id="ruo-processors"
          className={`${field} min-h-[80px]`}
          placeholder="e.g. Stripe in our own account; checkout links through a platform"
          value={form.ruo_payment_processors}
          onChange={(e) => setField('ruo_payment_processors', e.target.value)}
        />
        {showErrors && !form.ruo_payment_processors.trim() && (
          <p className={warn}>List the processors you use and how each one is connected.</p>
        )}
      </div>

      <div>
        <label className={label} htmlFor="ruo-pricing-url">
          Product pricing list — link or upload *
        </label>
        <input
          id="ruo-pricing-url"
          className={field}
          inputMode="url"
          placeholder="https://yourwebsite.com/pricing"
          value={form.ruo_pricing_url}
          onChange={(e) => setField('ruo_pricing_url', e.target.value)}
        />
        {pricingUrlError && <p className={warn}>{pricingUrlError}</p>}
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={uploading}
            onClick={() => fileInput.current?.click()}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-site-moss px-3.5 text-[13px] font-semibold text-site-moss disabled:opacity-60"
          >
            {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Paperclip className="h-4 w-4" />}
            {uploading ? 'Uploading…' : form.ruo_pricing_file_uri ? 'Replace file' : 'Upload pricing file'}
          </button>
          {form.ruo_pricing_file_uri && (
            <span className="inline-flex items-center gap-2 rounded-lg bg-site-cream px-3 py-2 text-[12px] text-site-greige">
              {form.ruo_pricing_file_name || 'Pricing list attached'}
              <button
                type="button"
                aria-label="Remove attached pricing list"
                onClick={() => { setField('ruo_pricing_file_uri', ''); setField('ruo_pricing_file_name', ''); }}
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </span>
          )}
          <input
            ref={fileInput}
            type="file"
            className="hidden"
            accept=".pdf,.csv,.xlsx,.xls,.png,.jpg,.jpeg,.webp,.doc,.docx,.txt"
            onChange={onPick}
          />
        </div>
        {uploadError && <p className={warn}>{uploadError}</p>}
        {showErrors && pricingMissing && <p className={warn}>Paste a link to your pricing list or upload the file.</p>}
        <p className="mt-1 text-[12px] leading-relaxed text-site-greige">
          Uploaded privately. Your pricing list is only used to review your pricing and is never shown publicly.
        </p>
      </div>

      <div>
        <label className={label} htmlFor="ruo-other">
          Other details (optional)
        </label>
        <textarea
          id="ruo-other"
          className={`${field} min-h-[80px]`}
          placeholder="Anything else about your site, products or setup. No patient information."
          value={form.ruo_other_details}
          onChange={(e) => setField('ruo_other_details', e.target.value)}
        />
      </div>
    </div>
  );
}