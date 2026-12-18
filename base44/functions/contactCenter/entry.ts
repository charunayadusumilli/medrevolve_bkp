import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

/**
 * Contact center intake, triage and agent actions.
 *
 * Triage is deterministic on purpose: no clinical text is sent to an external model.
 * Automation never answers a clinical question, never approves treatment, and always
 * hands safety, adverse-event and distress signals to a human clinical path.
 */

const HEALTH_TERMS = [
  'prescription', 'medication', 'dosage', 'dose', 'symptom', 'diagnos', 'side effect',
  'blood pressure', 'testosterone', 'semaglutide', 'tirzepatide', 'glp-1', 'lab result',
  'inject', 'pregnan', 'hiv', 'sti', 'chest pain', 'suicid', 'overdose',
];

const QUEUE_BY_PERSONA = {
  patient: 'patient_support',
  provider: 'provider_recruiting',
  clinic: 'partner_sales',
  pharmacy_vendor: 'vendor_integration',
  investor_media: 'investor_relations',
  general: 'general',
};

const CLINICAL_CATEGORIES = ['clinical_question', 'adverse_event', 'clinical_support', 'safety'];

const EMERGENCY_GUIDANCE =
  'If this is an emergency or you are in danger, call 911 or go to the nearest emergency department now. In the US you can call or text 988 for a mental health crisis. This inbox is not monitored continuously and is not an emergency service.';

function makeReference() {
  return 'CC-' + crypto.randomUUID().replace(/-/g, '').slice(0, 6).toUpperCase();
}

function hasHealthTerms(text) {
  const lower = String(text || '').toLowerCase();
  return HEALTH_TERMS.some((term) => lower.includes(term));
}

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json().catch(() => ({}));
    const action = body.action || 'create';

    // ── Public: open a conversation ────────────────────────────────────────────
    if (action === 'create') {
      const persona = body.persona;
      const channelKey = body.channel || 'secure_message';
      const category = body.category || 'other';
      const message = String(body.message || '').trim();

      if (!persona || !QUEUE_BY_PERSONA[persona]) {
        return Response.json({ error: 'A valid persona is required.' }, { status: 400 });
      }
      if (message.length < 10) {
        return Response.json({ error: 'Add a little more detail so the team can route it.' }, { status: 400 });
      }

      const channelPage = await base44.asServiceRole.entities.ContactChannel.filter({ channel_key: channelKey }, { limit: 1 });
      const channel = (channelPage.items || [])[0];
      if (!channel) {
        return Response.json({ error: 'Unknown channel.', code: 'CHANNEL_UNKNOWN' }, { status: 400 });
      }
      if (channel.status !== 'configured') {
        return Response.json({
          error: channel.requirement_note || 'This channel is not live yet. Use secure in-portal messaging.',
          code: 'CHANNEL_NOT_LIVE',
          requirement: channel.requirement_note || '',
        }, { status: 409 });
      }

      // Non-clinical channels never carry health detail.
      if (!channel.carries_health_data && hasHealthTerms(message)) {
        return Response.json({
          error: 'That channel cannot carry health information. Continue in secure in-portal messaging instead.',
          code: 'SECURE_CHANNEL_REQUIRED',
        }, { status: 422 });
      }

      if (channel.consent_required && body.consent_contact !== true) {
        return Response.json({
          error: 'Consent is required before we contact you on this channel.',
          code: 'CONSENT_REQUIRED',
        }, { status: 422 });
      }

      const safety = body.safety_flag === true || category === 'safety';
      const clinical = safety || CLINICAL_CATEGORIES.includes(category);

      let priority = 'routine';
      let queue = QUEUE_BY_PERSONA[persona] || 'general';
      let nextStep = 'Queued for a human reply from the right desk.';

      if (safety) {
        priority = 'clinical_emergency';
        queue = 'clinical_escalation';
        nextStep = 'A person is alerted now. Follow the emergency guidance shown on screen.';
      } else if (clinical) {
        priority = 'urgent';
        queue = 'clinical_escalation';
        nextStep = 'Routed to the clinical support queue for a human to review. No automated clinical answer is given.';
      } else if (category === 'billing' || category === 'access') {
        priority = 'priority';
      }

      const reference = makeReference();
      const now = new Date().toISOString();

      const conversation = await base44.asServiceRole.entities.Conversation.create({
        reference,
        persona,
        channel: channelKey,
        queue,
        category,
        topic: body.topic || category,
        state: body.state || '',
        contact_name: body.name || '',
        contact_email: body.email || '',
        contact_phone: body.phone || '',
        subject: body.subject || '',
        status: safety ? 'escalated' : 'triaged',
        priority,
        requires_human: true,
        clinical_path: clinical,
        emergency_guidance_shown: safety,
        next_step: nextStep,
        consent_contact: body.consent_contact === true,
        consent_status: body.consent_contact === true ? 'granted' : 'unknown',
        consent_at: body.consent_contact === true ? now : undefined,
        recording_consent: channel.recording_allowed ? 'pending' : 'not_applicable',
        transcript_access: clinical ? 'care_team' : 'admin_only',
        phi_flag: clinical || hasHealthTerms(message),
        secure_only: clinical || !channel.carries_health_data ? true : false,
        last_event_at: now,
      });

      await base44.asServiceRole.entities.ConversationEvent.create({
        conversation_id: conversation.id,
        contact_email: body.email || '',
        kind: 'message',
        channel: channelKey,
        actor_email: body.email || 'visitor',
        actor_role: persona === 'patient' ? 'patient' : persona === 'provider' ? 'provider' : 'system',
        body: message,
        phi_safe: channel.carries_health_data === true,
      });

      await base44.asServiceRole.entities.ConversationEvent.create({
        conversation_id: conversation.id,
        contact_email: body.email || '',
        kind: 'triage',
        channel: channelKey,
        actor_role: 'automation',
        body: `Routed to ${queue} · priority ${priority} · human review required.`,
        phi_safe: true,
      });

      return Response.json({
        reference,
        conversation_id: conversation.id,
        queue,
        priority,
        requires_human: true,
        clinical_path: clinical,
        next_step: nextStep,
        emergency_guidance: safety ? EMERGENCY_GUIDANCE : '',
      });
    }

    // ── Public: honour an opt-out immediately ──────────────────────────────────
    if (action === 'opt_out') {
      const email = String(body.email || '').trim().toLowerCase();
      const phone = String(body.phone || '').trim();
      if (!email && !phone) {
        return Response.json({ error: 'An email or phone is required to opt out.' }, { status: 400 });
      }
      const query = email ? { contact_email: email } : { contact_phone: phone };
      const page = await base44.asServiceRole.entities.Conversation.filter(query, { limit: 100 });
      const items = page.items || [];
      for (const convo of items) {
        await base44.asServiceRole.entities.Conversation.update(convo.id, {
          consent_status: 'revoked',
          consent_contact: false,
          last_event_at: new Date().toISOString(),
        });
        await base44.asServiceRole.entities.ConversationEvent.create({
          conversation_id: convo.id,
          contact_email: convo.contact_email || '',
          kind: 'consent_change',
          channel: convo.channel,
          actor_role: 'system',
          body: 'Contact opted out. Outbound on this channel is blocked immediately.',
          phi_safe: true,
        });
      }
      return Response.json({ opted_out: true, conversations_updated: items.length });
    }

    // ── Everything below is admin-only ─────────────────────────────────────────
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user || user.role !== 'admin') {
      return Response.json({ error: 'Forbidden' }, { status: 403 });
    }

    if (action === 'channel_update') {
      const channelKey = body.channel_key;
      const status = body.status;
      if (!channelKey || !['configured', 'pending_configuration', 'disabled'].includes(status)) {
        return Response.json({ error: 'channel_key and a valid status are required.' }, { status: 400 });
      }
      if (status === 'configured' && !String(body.requirement_note || '').trim() && !body.confirm_live) {
        return Response.json({
          error: 'Marking a channel live needs a note on what now exists (agreement, number, BAA) and explicit confirmation.',
          code: 'CONFIRMATION_REQUIRED',
        }, { status: 422 });
      }
      const page = await base44.asServiceRole.entities.ContactChannel.filter({ channel_key: channelKey }, { limit: 1 });
      const channel = (page.items || [])[0];
      if (!channel) return Response.json({ error: 'Unknown channel.' }, { status: 404 });
      const updated = await base44.asServiceRole.entities.ContactChannel.update(channel.id, {
        status,
        requirement_note: body.requirement_note ?? channel.requirement_note,
      });
      return Response.json({ channel: updated });
    }

    if (action === 'agent_action') {
      const conversationId = body.conversation_id;
      const verb = body.verb;
      if (!conversationId || !verb) {
        return Response.json({ error: 'conversation_id and verb are required.' }, { status: 400 });
      }
      const convo = await base44.asServiceRole.entities.Conversation.get(conversationId)
        .catch((e) => (e.status === 404 ? null : Promise.reject(e)));
      if (!convo) return Response.json({ error: 'Conversation not found.' }, { status: 404 });

      const now = new Date().toISOString();
      let patch = { last_event_at: now };
      let event = null;

      if (verb === 'assign') {
        patch = { ...patch, assigned_to: body.value || '', status: 'assigned' };
        event = { kind: 'assignment', body: `Assigned to ${body.value || 'the queue'}.` };
      } else if (verb === 'status') {
        const allowed = ['new', 'triaged', 'assigned', 'waiting_on_contact', 'escalated', 'resolved', 'closed'];
        if (!allowed.includes(body.value)) return Response.json({ error: 'Unknown status.' }, { status: 400 });
        patch = { ...patch, status: body.value };
        if (body.value === 'resolved' || body.value === 'closed') patch.resolved_at = now;
        event = { kind: body.value === 'resolved' ? 'resolution' : 'status_change', body: `Status set to ${body.value}.` };
      } else if (verb === 'escalate') {
        patch = { ...patch, status: 'escalated', priority: 'clinical_emergency', queue: 'clinical_escalation', requires_human: true };
        event = { kind: 'escalation', body: body.value || 'Escalated to the clinical path.' };
      } else if (verb === 'callback') {
        if (!body.value) return Response.json({ error: 'A callback time is required.' }, { status: 400 });
        patch = { ...patch, callback_at: body.value, status: 'assigned' };
        event = { kind: 'callback_scheduled', body: `Callback scheduled for ${body.value}.` };
      } else if (verb === 'consent') {
        patch = { ...patch, consent_status: body.value === 'granted' ? 'granted' : 'revoked', consent_contact: body.value === 'granted' };
        event = { kind: 'consent_change', body: `Consent ${patch.consent_status}.` };
      } else if (verb === 'transcript_access') {
        if (!['admin_only', 'care_team', 'requester'].includes(body.value)) {
          return Response.json({ error: 'Unknown access level.' }, { status: 400 });
        }
        patch = { ...patch, transcript_access: body.value };
        event = { kind: 'transcript_access', body: `Transcript access set to ${body.value}.` };
      } else if (verb === 'note') {
        if (!String(body.value || '').trim()) return Response.json({ error: 'A note is required.' }, { status: 400 });
        event = { kind: 'channel_note', body: String(body.value).slice(0, 2000) };
      } else if (verb === 'sla') {
        patch = { ...patch, sla_target: body.sla_target || '', escalation_minutes: Number(body.escalation_minutes) || undefined };
        event = { kind: 'channel_note', body: 'Internal target updated by an admin.' };
      } else {
        return Response.json({ error: 'Unknown verb.' }, { status: 400 });
      }

      const updated = await base44.asServiceRole.entities.Conversation.update(conversationId, patch);
      if (event) {
        await base44.asServiceRole.entities.ConversationEvent.create({
          conversation_id: conversationId,
          contact_email: convo.contact_email || '',
          kind: event.kind,
          channel: convo.channel,
          actor_email: user.email,
          actor_role: 'admin',
          body: event.body,
          phi_safe: convo.secure_only === true,
        });
      }
      return Response.json({ conversation: updated });
    }

    return Response.json({ error: 'Unknown action.' }, { status: 400 });
  } catch (error) {
    console.error('contactCenter error', error?.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
});