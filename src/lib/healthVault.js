/**
 * Health Vault role configuration — the single place that decides which
 * channels / windows / screens each role may see.
 *
 * How a signed-in account gets its Health Vault role(s):
 *  - Super admin: an email in SUPER_ADMIN_EMAILS, or User.role of
 *    'super_admin' / 'superadmin'. Cumulative: every role below.
 *  - Admin:     User.role === 'admin' (admin channels only in the Vault).
 *  - Provider:  User.role === 'provider', or a PartnerApplication held by
 *               the account email with partner_role 'provider' /
 *               'medical_director'.
 *  - Pharmacy:  User.role === 'pharmacy', or partner_role 'pharmacy'.
 *  - Clinic:    partner_role 'clinic' (there is no 'clinic' User.role).
 *  - Patient:   User.role 'patient' / 'user', or any signed-in account
 *               holding no other Vault role. An account holding a
 *               provider/pharmacy/clinic/admin role does NOT also get
 *               patient channels, so workspaces stay separated.
 *
 * Partner applications count at any stage so applicants can still reach
 * their onboarding console; the consoles and entity row-level security
 * remain responsible for what data an unapproved partner can read.
 * No patient data is read or rendered by the Vault itself.
 */

export const SUPER_ADMIN_EMAILS = ['rned@medrevolve.com'];

export const VAULT_ROLE_ORDER = ['patient', 'provider', 'pharmacy', 'clinic', 'admin'];

export const VAULT_ROLES = {
  patient: {
    label: 'Patient',
    home: '/health-vault/patient',
    blurb: 'Your care journey, appointments, intake and secure messages — only your own screens.',
    channels: [
      { label: 'Patient journey', to: '/portal/patient', body: 'Intake status, provider review and next steps.' },
      { label: 'Patient portal', to: '/PatientPortal', body: 'Your portal home and documents.' },
      { label: 'My appointments', to: '/MyAppointments', body: 'Upcoming and past appointments.' },
      { label: 'Secure message', to: '/message', body: 'Message the care team securely.' },
      { label: 'Questionnaire', to: '/Questionnaire', body: 'Complete or update your intake questionnaire.' },
    ],
  },
  provider: {
    label: 'Provider',
    home: '/health-vault/provider',
    blurb: 'Review queue, consultations and credentials — provider screens only.',
    channels: [
      { label: 'Provider console', to: '/portal/provider', body: 'Review queue, schedule and credentials.' },
      { label: 'Provider dashboard', to: '/ProviderDashboard', body: 'Provider overview and activity.' },
      { label: 'Consultations', to: '/Consultations', body: 'Consultation workspace.' },
      { label: 'Messages', to: '/Messages', body: 'Provider message inbox.' },
      { label: 'Partner workspace', to: '/partners/workspace', body: 'Agreements, documents and onboarding.' },
    ],
  },
  pharmacy: {
    label: 'Pharmacy',
    home: '/health-vault/pharmacy',
    blurb: 'Fulfillment, agreements and compliance — pharmacy screens only.',
    channels: [
      { label: 'Pharmacy console', to: '/portal/pharmacy', body: 'Partnership status, fulfillment and routing.' },
      { label: 'Pharmacy contracts', to: '/PharmacyContracts', body: 'Pharmacy agreements and contracts.' },
      { label: 'Partner workspace', to: '/partners/workspace', body: 'Agreements, documents and onboarding.' },
      { label: 'Pharmacy intake', to: '/PharmacyIntake', body: 'Pharmacy application and intake details.' },
    ],
  },
  clinic: {
    label: 'Clinic',
    home: '/health-vault/clinic',
    blurb: 'Clinic storefront, services and team — clinic screens only.',
    channels: [
      { label: 'Clinic console', to: '/portal/clinic', body: 'Onboarding, storefront, services and orders.' },
      { label: 'Partner workspace', to: '/partners/workspace', body: 'Agreements, documents and onboarding.' },
      { label: 'Partner application', to: '/partners/apply', body: 'Application and credentialing details.' },
    ],
  },
  admin: {
    label: 'Admin',
    home: '/health-vault/admin',
    blurb: 'Operations, approvals and compliance — admin screens only. Super admin sees every role cumulatively.',
    channels: [
      { label: 'Super Admin command center', to: '/admin/super', body: 'Leads, RUO audit, NPI packets, pharmacy, Stripe, social, email labels and audit log.' },
      { label: 'Admin dashboard', to: '/AdminDashboard', body: 'Classic admin operations.' },
      { label: 'Admin portal', to: '/portal/admin', body: 'Users, approvals, compliance and support queues.' },
      { label: 'Partner review', to: '/partners/review', body: 'Review partner applications and agreements.' },
      { label: 'Contact center', to: '/contact-center', body: 'Inbound contact and support queues.' },
    ],
  },
};

const norm = (v) => String(v || '').trim().toLowerCase();

export function isSuperAdmin(user) {
  if (!user) return false;
  if (SUPER_ADMIN_EMAILS.includes(norm(user.email))) return true;
  return ['super_admin', 'superadmin'].includes(norm(user.role));
}

const PARTNER_ROLE_TO_VAULT = {
  provider: 'provider',
  medical_director: 'provider',
  pharmacy: 'pharmacy',
  clinic: 'clinic',
};

/** Returns the Vault roles this account holds, in VAULT_ROLE_ORDER. */
export function resolveVaultRoles(user, partnerApplications = []) {
  if (!user) return [];
  if (isSuperAdmin(user)) return [...VAULT_ROLE_ORDER];
  const held = new Set();
  const role = norm(user.role);
  if (role === 'admin') held.add('admin');
  if (role === 'provider') held.add('provider');
  if (role === 'pharmacy') held.add('pharmacy');
  if (role === 'clinic') held.add('clinic');
  (partnerApplications || []).forEach((app) => {
    const vaultRole = PARTNER_ROLE_TO_VAULT[norm(app?.partner_role)];
    if (vaultRole) held.add(vaultRole);
  });
  if (role === 'patient' || held.size === 0) held.add('patient');
  return VAULT_ROLE_ORDER.filter((r) => held.has(r));
}

export function vaultHomeFor(user, partnerApplications = []) {
  const roles = resolveVaultRoles(user, partnerApplications);
  // One role: land straight in that workspace. Several (incl. super
  // admin, who holds all): land on the Vault hub to switch between them.
  return roles.length === 1 ? VAULT_ROLES[roles[0]].home : '/health-vault';
}
