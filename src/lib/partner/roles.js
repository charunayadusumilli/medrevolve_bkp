/**
 * Partner tracks, document checklists and stage vocabulary.
 * Nothing here asserts a verification result — that comes from PartnerDocument,
 * PartnerAgreement and the server-side gate.
 */

export const PARTNER_ROLES = {
  medical_director: {
    label: 'Medical director',
    blurb: 'Physician oversight of clinical protocols for a partner operation.',
    needsEntity: true,
    needsOwnership: true,
    docs: [
      { key: 'state_license', label: 'State medical licence', required: true, expires: true },
      { key: 'board_certification', label: 'Board certification', required: true, expires: true },
      { key: 'dea_registration', label: 'DEA registration', required: false, expires: true },
      { key: 'malpractice_insurance', label: 'Malpractice insurance certificate', required: true, expires: true },
      { key: 'entity_documents', label: 'Entity formation documents (PC)', required: true, expires: false },
      { key: 'cv', label: 'CV or professional resume', required: false, expires: false },
      { key: 'w9', label: 'W-9', required: false, expires: false },
    ],
    agreements: [
      { type: 'medical_director_agreement', label: 'Medical director agreement' },
      { type: 'baa', label: 'Business associate agreement' },
    ],
  },
  provider: {
    label: 'Provider (NP, PA, MD, DO)',
    blurb: 'Clinical reviewer or prescriber inside a licensed practice.',
    needsEntity: false,
    needsOwnership: false,
    docs: [
      { key: 'state_license', label: 'State licence', required: true, expires: true },
      { key: 'board_certification', label: 'Board certification', required: false, expires: true },
      { key: 'dea_registration', label: 'DEA registration', required: false, expires: true },
      { key: 'malpractice_insurance', label: 'Malpractice insurance certificate', required: true, expires: true },
      { key: 'cv', label: 'CV or professional resume', required: false, expires: false },
      { key: 'w9', label: 'W-9', required: false, expires: false },
    ],
    agreements: [
      { type: 'service_agreement', label: 'Provider services agreement' },
      { type: 'baa', label: 'Business associate agreement' },
    ],
  },
  pharmacy: {
    label: 'Pharmacy',
    blurb: 'Licensed dispensing or compounding partner.',
    needsEntity: true,
    needsOwnership: true,
    docs: [
      { key: 'pharmacy_license', label: 'Pharmacy licence', required: true, expires: true },
      { key: 'npi_confirmation', label: 'NPI confirmation', required: false, expires: false },
      { key: 'dea_registration', label: 'DEA registration', required: false, expires: true },
      { key: 'liability_insurance', label: 'Liability insurance certificate', required: true, expires: true },
      { key: 'entity_documents', label: 'Entity formation documents', required: false, expires: false },
      { key: 'w9', label: 'W-9', required: false, expires: false },
    ],
    agreements: [
      { type: 'pharmacy_agreement', label: 'Pharmacy services agreement' },
      { type: 'baa', label: 'Business associate agreement' },
    ],
  },
  clinic: {
    label: 'Clinic or med spa',
    blurb: 'Operator running a branded telehealth service.',
    needsEntity: true,
    needsOwnership: true,
    docs: [
      { key: 'entity_documents', label: 'Entity formation documents', required: true, expires: false },
      { key: 'business_license', label: 'Business licence', required: true, expires: true },
      { key: 'malpractice_insurance', label: 'Professional liability certificate', required: true, expires: true },
      { key: 'w9', label: 'W-9', required: false, expires: false },
    ],
    agreements: [
      { type: 'service_agreement', label: 'Platform services agreement' },
      { type: 'baa', label: 'Business associate agreement' },
    ],
  },
};

export const STAGES = [
  { key: 'applied', label: 'Applied' },
  { key: 'agreement', label: 'Agreement' },
  { key: 'documents', label: 'Documents' },
  { key: 'credentialing_review', label: 'Credentialing review' },
  { key: 'baa', label: 'BAA' },
  { key: 'approved', label: 'Approved' },
];

export const STAGE_INDEX = STAGES.reduce((acc, s, i) => ({ ...acc, [s.key]: i }), {});

export const STATUS_COPY = {
  draft: 'Draft — not submitted',
  submitted: 'Submitted',
  in_review: 'In review',
  needs_information: 'Needs information',
  approved: 'Approved',
  declined: 'Declined',
};

export const DOC_STATUS_COPY = {
  pending_review: 'Awaiting review',
  verified: 'Verified',
  rejected: 'Rejected — re-upload',
  expired: 'Expired — re-upload',
};

export const AGREEMENT_STATUS_COPY = {
  pending_configuration: 'E-sign not connected — upload a signed copy for manual review',
  awaiting_signature: 'Awaiting signature',
  submitted: 'Signed copy received — awaiting verification',
  verified: 'Verified',
  declined: 'Declined',
  expired: 'Expired — re-sign or re-upload',
};

export const SERVICE_OPTIONS = [
  'Weight management',
  'Hormone therapy',
  'Sexual health',
  'Hair and skin',
  'Primary care',
  'Labs and diagnostics',
  'Dispensing or compounding',
  'Clinical oversight',
];

export const US_STATES = [
  'AL', 'AK', 'AZ', 'AR', 'CA', 'CO', 'CT', 'DE', 'DC', 'FL', 'GA', 'HI', 'ID', 'IL', 'IN', 'IA',
  'KS', 'KY', 'LA', 'ME', 'MD', 'MA', 'MI', 'MN', 'MS', 'MO', 'MT', 'NE', 'NV', 'NH', 'NJ', 'NM',
  'NY', 'NC', 'ND', 'OH', 'OK', 'OR', 'PA', 'RI', 'SC', 'SD', 'TN', 'TX', 'UT', 'VT', 'VA', 'WA',
  'WV', 'WI', 'WY',
];