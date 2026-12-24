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
