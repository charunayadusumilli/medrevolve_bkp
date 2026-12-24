import React from 'react';
import { ShieldCheck } from 'lucide-react';
import { TALK_NUMBER, TALK_TEL } from './TalkToUs';

const PORTAL_URL = 'https://worldtrips.my.site.com/MemberPortal';
const PORTAL_LABEL = 'worldtrips.my.site.com/MemberPortal';

export const VISITORSECURE_PLAN_A = {
  plan_name: 'VisitorSecure - Plan A',
  plan_maximum: '$50,000',
  deductible: '$100',
  items: [
    { label: 'Emergencies and new illness or injury', amount: 'up to $50,000', note: 'the plan maximum - $100 deductible per injury / illness' },
    { label: 'Emergency room', amount: 'up to $375 per incident', note: 'deductible waived' },
    { label: 'Hospital stay', amount: 'up to $1,450', note: 'up to 30 days' },
    { label: 'Doctor / urgent care visits', amount: 'up to $70 per visit', note: '' },
    { label: 'Prescriptions', amount: 'up to $150', note: '' },
    { label: 'Emergency dental', amount: 'up to $550', note: '' },
    { label: 'Emergency medical evacuation', amount: 'up to $100,000', note: '' },
    { label: 'Repatriation', amount: 'up to $25,000', note: '' },
    { label: 'COVID-19', amount: 'covered as any other illness', note: '' },
  ],
  preexisting_note: 'Conditions she already has (like diabetes or blood pressure) are covered for a sudden, acute flare - not for routine care. For everyday needs, call us first and we will guide you.',
};
function text(v) { return typeof v === 'string' ? v.trim() : ''; }
function prettyDate(v) {
  if (!v) return '';
  const d = new Date(String(v).length <= 10 ? v + 'T12:00:00' : v);
  if (Number.isNaN(d.getTime())) return String(v);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}
export default function CoverageBenefits({ coverage, planName, certificateNumber, coverFrom, coverTo, large = false }) {
  const cov = coverage && Array.isArray(coverage.items) && coverage.items.length ? coverage : VISITORSECURE_PLAN_A;
  const plan = text(planName) || text(coverage && coverage.plan_name) || VISITORSECURE_PLAN_A.plan_name;
  const cert = text(certificateNumber) || text(coverage && coverage.certificate_number);
  const from = prettyDate(coverFrom || (coverage && coverage.cover_from));
  const to = prettyDate(coverTo || (coverage && coverage.cover_to));
  const portalUrl = text(coverage && coverage.portal_url) || PORTAL_URL;
  const titleCls = large ? 'text-2xl font-bold text-[#2D3A2D]' : 'text-lg font-bold text-[#2D3A2D]';
  const labelCls = large ? 'text-xl font-bold leading-snug text-[#2D3A2D]' : 'font-bold text-[#2D3A2D]';
  const amountCls = large ? 'mt-1 text-2xl font-bold text-[#2D3A2D]' : 'mt-0.5 font-bold text-[#2D3A2D]';
  const noteCls = large ? 'mt-1 text-lg leading-relaxed text-[#2D3A2D]' : 'text-sm text-[#5A6B5A]';
  return (
    <div className="mt-5 rounded-2xl border-2 border-[#4A6741] bg-[#F7F5F0] p-5 sm:p-6" aria-label="What this cover includes">
      <h3 className={titleCls}><span className="inline-flex items-center gap-2"><ShieldCheck className="h-6 w-6 shrink-0 text-[#4A6741]" /> What this cover includes</span></h3>
      <p className={large ? 'mt-3 text-xl font-bold leading-snug text-[#2D3A2D]' : 'mt-2 font-bold text-[#2D3A2D]'}>{plan}</p>
      {cert && <p className={large ? 'mt-1 text-xl text-[#2D3A2D]' : 'mt-1 text-[#2D3A2D]'}>Certificate number: <span className="font-bold break-all">{cert}</span></p>}
      {(from || to) && <p className={large ? 'mt-1 text-xl text-[#2D3A2D]' : 'mt-1 text-[#2D3A2D]'}>Cover dates: {from || 'to be confirmed'}{to ? ' to ' + to : ''}</p>}
      <ul className="mt-4 space-y-3">
        {cov.items.map((item) => (
          <li key={item.label} className="rounded-xl border border-[#E8E0D5] bg-white p-4">
            <p className={labelCls}>{item.label}</p>
            <p className={amountCls}>{item.amount}</p>
            {item.note && <p className={noteCls}>{item.note}</p>}
          </li>
        ))}
      </ul>
      <p className={large ? 'mt-4 text-xl font-semibold leading-relaxed text-[#2D3A2D]' : 'mt-4 font-semibold leading-relaxed text-[#2D3A2D]'}>{cov.preexisting_note || VISITORSECURE_PLAN_A.preexisting_note}</p>
      <p className={large ? 'mt-4 text-xl leading-relaxed text-[#2D3A2D]' : 'mt-4 leading-relaxed text-[#2D3A2D]'}>Call us first, before you go for care: <a href={TALK_TEL} className="font-bold text-[#4A6741] underline">{TALK_NUMBER}</a> - Visitor Care, in your language. You can also see everything in the WorldTrips Member Portal: <a href={portalUrl} target="_blank" rel="noreferrer" className="font-semibold text-[#4A6741] underline break-all">{PORTAL_LABEL}</a></p>
      <p className={large ? 'mt-3 text-lg leading-relaxed text-[#2D3A2D]' : 'mt-3 text-sm text-[#5A6B5A]'}>These are the fixed amounts this plan pays per service. Your full policy certificate has the complete terms.</p>
    </div>
  );
}

