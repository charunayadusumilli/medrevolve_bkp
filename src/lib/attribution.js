/**
 * Back-compat shim: attribution now lives in visitorSource.js + tracking.js
 * (one first/last-touch store for subscribe, signup, lead and traffic).
 * Unprefixed utm_* fields are first touch; last_* fields are last touch.
 */
export { captureAttribution, getAttribution } from '@/lib/tracking';
