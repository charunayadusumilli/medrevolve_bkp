import React from 'react';
import { CreditCard, Download, FileText, ShieldCheck } from 'lucide-react';
import CoverageBenefits from './CoverageBenefits';
import { downloadFile } from '@/lib/downloadFile';

// Your insurance card & documents — per family record.
// Shown ONLY when a real policy exists: policy_status is purchased/active,
// or a real ID-card / certificate file is on the record. When no policy
// exists yet this renders nothing — the package panel already covers the
// pre-purchase state. No fake documents or placeholder cards, ever.
//
// record shape (from the persistent dashboard summarise, or the in-flow
// dashboard built from intake state):
//   policy_id_card_url, policy_certificate_url, policy_certificate_number,
//   policy_status, carrier_portal_url, insurance_plan_name,
//   arrival_date, departure_date
const PORTAL_URL = 'https://worldtrips.my.site.com/MemberPortal';
const PORTAL_LABEL = 'worldtrips.my.site.com/MemberPortal';

function text(v) { return typeof v === 'string' ? v.trim() : ''; }
function prettyDate(v) {
  if (!v) return '';
  const d = new Date(String(v).length <= 10 ? v + 'T12:00:00' : v);
  if (Number.isNaN(d.getTime())) return String(v);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}
function isPdf(url) { return String(url).toLowerCase().split('?')[0].split('#')[0].endsWith('.pdf'); }

export default function PolicyDocuments({ record }) {
  if (!record) return null;
  const idCardUrl = text(record.policy_id_card_url);
  const certUrl = text(record.policy_certificate_url);
  const status = text(record.policy_status);
  const hasPolicy = status === 'purchased' || status === 'active' || !!idCardUrl || !!certUrl;
  if (!hasPolicy) return null;
  const certNumber = text(record.policy_certificate_number);
  const planName = text(record.insurance_plan_name) || text(record.coverage && record.coverage.plan_name);
  const portalUrl = text(record.carrier_portal_url) || PORTAL_URL;
  const arrival = prettyDate(record.arrival_date);
  const departure = prettyDate(record.departure_date);
  return (
    <section className="mt-6 rounded-2xl border-2 border-[#4A6741] bg-white p-6 text-left" aria-label="Your insurance card and documents">
      <h2 className="flex items-center gap-2 text-xl font-bold text-[#2D3A2D]"><CreditCard className="h-5 w-5 text-[#4A6741]" /> Your insurance card &amp; documents</h2>
      {planName && <p className="mt-2 text-lg font-bold text-[#2D3A2D]">{planName}</p>}
      {(arrival || departure) && <p className="mt-1 text-[#5A6B5A]">Cover dates: {arrival || 'to be confirmed'}{departure ? ' to ' + departure : ''}</p>}
      {idCardUrl && (
        <div className="mt-4">
          <p className="text-sm font-bold uppercase tracking-wide text-[#5A6B5A]">Your insurance ID card</p>
          <button type="button" onClick={() => downloadFile(idCardUrl, 'MedRevolve-insurance-card')} aria-label="Tap the card to download your insurance ID card" className="relative mt-2 block w-full overflow-hidden rounded-2xl border border-[#E8E0D5] text-left">
            {isPdf(idCardUrl) ? (
              <span className="block bg-[#F7F5F0] p-5 text-center"><CreditCard className="mx-auto h-10 w-10 text-[#4A6741]" /><span className="mt-2 block font-semibold text-[#2D3A2D]">Your insurance ID card (PDF)</span></span>
            ) : (
              <img src={idCardUrl} alt="Your insurance ID card" className="w-full" />
            )}
            <span className="pointer-events-none absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-[#4A6741] px-3 py-1 text-sm font-bold text-white shadow"><Download className="h-4 w-4" /> Download</span>
          </button>
          <p className="mt-2 flex items-center gap-2 text-sm font-bold text-[#4A6741]"><Download className="h-4 w-4" /> Tap the card to download it</p>
          <button type="button" onClick={() => downloadFile(idCardUrl, 'MedRevolve-insurance-card')} className="mt-3 inline-flex items-center gap-2 rounded-xl bg-[#4A6741] px-5 py-3 font-bold text-white"><Download className="h-5 w-5" /> Download ID card</button>
        </div>
      )}
      <CoverageBenefits coverage={record.coverage} planName={planName} certificateNumber={certNumber} coverFrom={record.arrival_date} coverTo={record.departure_date} />
      {certUrl && (
        <div className="mt-5 rounded-2xl border border-[#E8E0D5] bg-[#F7F5F0] p-5">
          <p className="flex items-center gap-2 font-bold text-[#2D3A2D]"><FileText className="h-5 w-5 text-[#4A6741]" /> Policy certificate</p>
          <p className="mt-1 text-sm text-[#5A6B5A]">Your full policy certificate from WorldTrips.</p>
          <button type="button" onClick={() => downloadFile(certUrl, 'MedRevolve-policy-certificate')} className="mt-3 inline-flex items-center gap-2 rounded-xl bg-[#4A6741] px-5 py-3 font-bold text-white"><Download className="h-5 w-5" /> Download certificate</button>
        </div>
      )}
      {certNumber && (
        <p className="mt-4 text-[#2D3A2D]">Certificate number: <span className="font-bold break-all">{certNumber}</span></p>
      )}
      <p className="mt-4 text-[#5A6B5A]">You can also see everything in the WorldTrips Member Portal — log in with the certificate number on your card: <a href={portalUrl} target="_blank" rel="noreferrer" className="font-semibold text-[#4A6741] underline">{PORTAL_LABEL}</a></p>
      <p className="mt-3 flex items-start gap-2 font-semibold text-[#2D3A2D]"><ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#4A6741]" /> Show this card when you need care. Call us first — in your language — and we will guide you.</p>
    </section>
  );
}