import { base44 } from '@/api/base44Client';

// Customer sign-in for MedRevolve, on this site, with Google.
// Do NOT use base44.auth.redirectToLogin() for customers: it goes to
// {appBaseUrl}/login, and appBaseUrl is unset in the published build, so
// customers land on Base44's platform login shell and never come back
// to medrevolve.com with a MedRevolve session - the sign-in loop.
// loginWithProvider('google') goes through /api/apps/auth/login on this
// same origin, which redirects to Google (account chooser) and back to
// this site with an access token, landing on the family dashboard.
// The token is stored on this origin, so the customer stays signed in here.
export function signInWithGoogle(returnUrl) {
  const url = returnUrl || (typeof window !== 'undefined' ? window.location.href : '/');
  try { window.sessionStorage.setItem('mr_auth_started_v2', '1'); } catch {} 
  base44.auth.loginWithProvider('google', url);
}

export function signInToFamilyDashboard() {
  signInWithGoogle(window.location.origin + '/visitor-care/dashboard');
}
