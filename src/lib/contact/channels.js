/**
 * Contact-center vocabulary shared by every journey.
 * Nothing here claims a channel is live — that comes from the ContactChannel records.
 */

export const ROLE_BY_PERSONA = {
  patient: 'patient',
  provider: 'provider',
  clinic: 'clinic',
  pharmacy_vendor: 'pharmacy_vendor',
  investor_media: 'investor_media',
  general: 'general',
};

export const ROLE_LABEL = {
  patient: 'Patient',
  provider: 'Provider',
  clinic: 'Clinic',
  pharmacy_vendor: 'Pharmacy or vendor',
  investor_media: 'Investor or media',
  general: 'General',
};

export const CATEGORIES = {
  patient: [
    { value: 'access', label: 'Access to my account' },
    { value: 'intake_help', label: 'Help with intake or exam' },
    { value: 'billing', label: 'Billing or refund' },
    { value: 'clinical_question', label: 'Clinical question for my care team' },
    { value: 'adverse_event', label: 'Side effect or adverse event' },
    { value: 'safety', label: 'Safety or urgent concern' },
    { value: 'other', label: 'Something else' },
  ],
  provider: [
    { value: 'credentialing', label: 'Credentialing and documents' },
    { value: 'contracting', label: 'Contracting and rates' },
    { value: 'schedule', label: 'Schedule and availability' },
    { value: 'clinical_support', label: 'Clinical support on a case' },
    { value: 'other', label: 'Something else' },
  ],
  clinic: [
    { value: 'launch', label: 'Launch and onboarding' },
    { value: 'integration', label: 'Integration and build' },
    { value: 'billing', label: 'Billing and settlements' },
    { value: 'clinical_support', label: 'Clinical or compliance question' },
    { value: 'other', label: 'Something else' },
  ],
  pharmacy_vendor: [
    { value: 'onboarding', label: 'Onboarding and agreements' },
    { value: 'integration', label: 'Order routing and API' },
    { value: 'billing', label: 'Settlement and remittance' },
    { value: 'other', label: 'Something else' },
  ],
  investor_media: [
    { value: 'investor', label: 'Investor enquiry' },
    { value: 'media', label: 'Media or press' },
    { value: 'other', label: 'Something else' },
  ],
  general: [
    { value: 'product', label: 'Question about the platform' },
    { value: 'partnership', label: 'Partnership' },
    { value: 'other', label: 'Something else' },
  ],
};

export const QUEUE_LABEL = {
  patient_support: 'Patient support',
  clinical_escalation: 'Clinical escalation',
  provider_recruiting: 'Provider network',
  partner_sales: 'Partner sales',
  vendor_integration: 'Vendor and integrations',
  investor_relations: 'Investor and media',
  general: 'General',
};

export const STATUS_LABEL = {
  new: 'New',
  triaged: 'Triaged',
  assigned: 'Assigned',
  waiting_on_contact: 'Waiting on contact',
  escalated: 'Escalated',
  resolved: 'Resolved',
  closed: 'Closed',
};

export const PRIORITY_STYLE = {
  routine: 'border-site-line text-site-greige',
  priority: 'border-amber-300 bg-amber-50 text-amber-900',
  urgent: 'border-red-300 bg-red-50 text-red-800',
  clinical_emergency: 'border-red-400 bg-red-100 text-red-900',
};

export const CHANNEL_STATUS_COPY = {
  configured: 'Live',
  pending_configuration: 'Pending configuration',
  disabled: 'Disabled',
};

export const EMERGENCY_LINE =
  'If this is an emergency or you are in danger, call 911 or go to the nearest emergency department now. In the US you can call or text 988 for a mental health crisis. This inbox is not monitored continuously and is not an emergency service.';

/** Elapsed minutes against the admin-set internal target. Never a published guarantee. */
export function targetState(conversation) {
  if (!conversation?.escalation_minutes) return { over: false, text: 'No internal target set' };
  const start = new Date(conversation.created_date).getTime();
  const mins = Math.floor((Date.now() - start) / 60000);
  const over = mins > conversation.escalation_minutes;
  return {
    over,
    minutes: mins,
    text: over
      ? `${mins - conversation.escalation_minutes} min past internal target`
      : `${conversation.escalation_minutes - mins} min inside internal target`,
  };
}