import { base44 } from '@/api/base44Client';

/**
 * MedRevolve public contact details — ONE place to change the phone number.
 *
 * ⚠️  240-387-5224 IS RETIRED (Oct 23). It is out of service and must never be
 * published, quoted, or posted again. PHONE_E164 is left EMPTY on purpose, which
 * switches off every phone CTA across the site (pages, footer, chat, email and
 * social templates). "Book a Demo" is the stand-in everywhere a phone CTA was.
 *
 * To switch the new Google Voice number on later:
 *   1. Set PHONE_DISPLAY and PHONE_E164 below.
 *   2. Publish. Every page, footer, legal notice and template that imports this picks it up.
 *
 * History:
 *   240-387-5224   — IONOS AI receptionist line (paid). RETIRED Oct 23, 2026.
 *   (704) 426-3311 — old tracking number on legal pages. Retired.
 */
export const PHONE_DISPLAY = '833-MED-REV5';
export const PHONE_E164 = '+18336337385';
export const PHONE_TEL = 'tel:+18336337385';
export const PHONE_SMS = 'sms:+18336337385';
export const PHONE_RETIRED = false;
export const PHONE_ACTION_LABEL = 'Call 833-MED-REV5';
export const PHONE_HOURS = 'Mon-Fri 9 AM to 5 PM ET';

export const EMAIL_SUPPORT = 'support@medrevolve.com';
export const EMAIL_PARTNERSHIPS = 'partnerships@medrevolve.com';
export const BOOKING_URL = 'https://calendly.com/rned-medrevolve/medrevolve-intro-call';
export const SPECIALIST_TITLE = 'MR Personal Onboarding Specialist';

// AI intake assistant brand
export const AI_NAME = 'Nova';
export const AI_BRAND = 'Ask Nova';
export const AI_GREETING = "Hi! I'm Nova — your 24/7 AI intake assistant. How can we help you today?";

// WhatsApp is NOT registered yet, so every WhatsApp button/link is hidden until it is.
// The agent connect URL can resolve before the WhatsApp number/channel is registered,
// which would show a dead door — do not expose it. When WhatsApp registration is
// confirmed live, flip WHATSAPP_REGISTERED to true and publish; every guarded CTA
// (float, footers, contact, chat, hero) returns in one place. Call + Start stay live.
export const WHATSAPP_REGISTERED = false;
const AGENT_WHATSAPP_URL = (() => {
  try {
    return base44.agents.getWhatsAppConnectURL('patient_support') || '';
  } catch {
    return '';
  }
})();

export const WHATSAPP_NUMBER = '';
export const WHATSAPP_URL = WHATSAPP_REGISTERED ? AGENT_WHATSAPP_URL : '';