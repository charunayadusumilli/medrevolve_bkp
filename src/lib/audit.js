import { base44 } from '@/api/base44Client';

/**
 * App-level audit trail for sensitive actions.
 * The platform logs stay authoritative; this is the readable business record.
 * An audit write must never block or fail the action it describes.
 */
export async function logAudit({ action, targetType, targetId, summary, patientRelated = false }) {
  try {
    const me = await base44.auth.me();
    await base44.entities.AuditLog.create({
      actor_email: me?.email || 'unknown',
      actor_role: me?.role || 'user',
      action,
      target_type: targetType,
      target_id: targetId,
      summary,
      patient_related: patientRelated,
    });
  } catch {
    // Never surface an audit failure to the person performing the action.
  }
}