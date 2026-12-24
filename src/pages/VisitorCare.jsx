import React, { useEffect, useMemo, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { ShieldCheck, Lock, Heart, Plane, FileCheck, CheckCircle2, ArrowRight, ArrowLeft, Upload, Loader2, AlertCircle, CalendarDays, MapPin, Users, Stethoscope } from 'lucide-react';

export const PLANS = [
  { id: 'atlas', name: 'Atlas America', carrier: 'WorldTrips / Tokio Marine HCC', network: 'UnitedHealthcare PPO', max: 'Up to $2M maximum under 65; $50,000 / $100,000 at ages 65-79', acute: 'Acute-onset cover for pre-existing conditions to age 79', m60: 241, m70: 494, tag: 'Best overall', blurb: 'The strongest all-round cover for most visiting parents.' },
  { id: 'safe-travels', name: 'Safe Travels USA Comprehensive', carrier: 'Trawick / Zurich', network: 'Comprehensive visitor plan', max: 'Comprehensive limits - see quote', acute: 'Acute-onset cover to age 89; cardiac caps apply at 70+', m60: 239, m70: 408, tag: 'Best for 70+ or cardiac history', blurb: 'The pick when a parent is 70 or older, or has a heart history.' },
  { id: 'patriot', name: 'Patriot America Plus', carrier: 'IMG', network: 'Comprehensive visitor plan', max: 'Comprehensive limits - see quote', acute: 'No acute-onset cover at age 70+', m60: 226, m70: 431, tag: '', blurb: 'Solid comprehensive cover for younger parents.' },
  { id: 'inf', name: 'INF Elite X', carrier: 'INF', network: 'Comprehensive visitor plan', max: 'Comprehensive limits - see quote', acute: 'Treatment for pre-existing conditions beyond acute onset', m60: 462, m70: 807, tag: 'For pre-existing conditions', blurb: 'For parents who may need treatment for a condition they already have.' },
  { id: 'visitors-protect', name: 'Visitors Protect', carrier: 'Visitors Protect', network: 'Comprehensive visitor plan', max: 'Comprehensive limits - see quote', acute: 'Pre-existing condition cover plus telemedicine', m60: 508, m70: 883, tag: 'Pre-existing + telemedicine', blurb: 'Pre-existing cover with telemedicine included.' },
  { id: 'visitorsecure', name: 'VisitorSecure', carrier: 'VisitorSecure', network: 'Fixed / limited benefit plan', max: 'Fixed benefit limits - see quote', acute: 'Pays fixed amounts per service', m60: 91, m70: 163, tag: 'Cheapest - basic backstop only', blurb: 'Basic backstop only: it pays fixed amounts per service, not full costs. Only choose this if budget is the main concern.' },
];

const US_STATES = ['AL','AK','AZ','AR','CA','CO','CT','DE','FL','GA','HI','ID','IL','IN','IA','KS','KY','LA','ME','MD','MA','MI','MN','MS','MO','MT','NE','NV','NH','NJ','NM','NY','NC','ND','OH','OK','OR','PA','RI','SC','SD','TN','TX','UT','VT','VA','WA','WV','WI','WY','DC'];
const NEEDS = ['Peace of mind if there is an emergency', 'Help if they get sick while they are here', 'Cover for a health problem they already have', 'Regular care and check-ups while they are here'];
const CARE_TYPES = ['Emergency care', 'Doctor visits', 'A hospital stay', 'Heart or blood pressure care', 'Diabetes or ongoing medicine care', 'Tests or scans', 'Help with a health problem they already have'];
const VISITS = ['None - hopefully no visits', '1 or 2 times', '3 to 5 times', 'More than 5 times', 'Not sure yet'];

function ageOn(dateStr, onStr) { if (!dateStr || !onStr) return null; const b = new Date(dateStr); const o = new Date(onStr); if (isNaN(b) || isNaN(o)) return null; let a = o.getFullYear() - b.getFullYear(); const m = o.getMonth() - b.getMonth(); if (m < 0 || (m === 0 && o.getDate() < b.getDate())) a--; return a; }
function mrzDate(s) { if (!/^\d{6}$/.test(s)) return ''; const yy = parseInt(s.slice(0, 2), 10); const yyyy = yy >= 30 ? 1900 + yy : 2000 + yy; return yyyy + '-' + s.slice(2, 4) + '-' + s.slice(4, 6); }
function parseMRZ(text) {
  const lines = String(text || '').toUpperCase().replace(/[^A-Z0-9<\n]/g, '').split('\n').map((l) => l.trim()).filter(Boolean);
  const out = {}; const l1 = lines.find((l) => l.startsWith('P<')) || lines[0] || ''; const l2 = lines.find((l) => l !== l1 && l.length >= 30) || lines[1] || '';
  if (l1) { const rest = l1.slice(5); const parts = rest.split('<<'); const surname = (parts[0] || '').replace(/</g, ' ').trim(); const given = (parts[1] || '').replace(/</g, ' ').trim(); if (surname || given) out.name = (given + ' ' + surname).trim(); }
  if (l2 && l2.length >= 27) { out.passport_number = l2.slice(0, 9).replace(/</g, ''); out.nationality = l2.slice(10, 13).replace(/</g, ''); out.date_of_birth = mrzDate(l2.slice(13, 19)); out.passport_expiry_date = mrzDate(l2.slice(21, 27)); }
  return out;
}
function money(n) { return '$' + Math.round(n).toLocaleString('en-US'); }
const emptyTraveler = () => ({ name: '', date_of_birth: '', passport_number: '', passport_issue_date: '', passport_expiry_date: '', nationality: '', passport_file_url: '', mrz: '', extracted: false, uploading: false, uploadError: '' });

// __APPEND__
