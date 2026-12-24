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
// __MORE2__
