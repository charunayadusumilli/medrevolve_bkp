/** MedRevolve Corporation domain configuration.
 * medrevolve.com (+ app./www.) = APP, the patient / consumer site.
 * medrevolveb2b.com (+ www./b2b.) = B2B, the clinic / operator site.
 * medrevolveruo.com = DOWN: research-use catalog discontinued, sunset notice only.
 * Preview / localhost = APP (consumer film is the builder preview).
 */
export function detectDomain(hostname) {
  const h = String(hostname || window.location.hostname || '').toLowerCase();
  if (h === 'medrevolveruo.com' || h.endsWith('.medrevolveruo.com')) return 'DOWN';
  if (h === 'medrevolveb2b.com' || h.endsWith('.medrevolveb2b.com') || h.startsWith('b2b.')) return 'B2B';
  if (h === 'admin.medrevolve.com') return 'ADMIN';
  return 'APP';
}
export const BRAND = { name: 'MedRevolve Corporation', logoText: 'MR' };
export const PAGE_DOMAIN_MAP = {};
export const FUNCTION_DOMAIN_MAP = { DTC: [], B2B: [], ADMIN: [] };
export const NAV_CONFIG = { DTC: [], B2B: [], DEV: [] };
export default { detectDomain, BRAND, PAGE_DOMAIN_MAP, FUNCTION_DOMAIN_MAP, NAV_CONFIG };
