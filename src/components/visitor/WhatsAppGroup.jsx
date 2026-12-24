import React from 'react';
import { MessageCircle, CheckCircle2, Clock } from 'lucide-react';

// Your MedRevolve WhatsApp group — per family record.
// Honest status: WhatsApp is NOT live yet and no group exists yet. Until the
// MedRevolve WhatsApp Business number is activated, the panel says so plainly:
// "Your group opens the moment our WhatsApp number is live — we will message
// you first." It shows which members have a WhatsApp number on file (and opted
// in) and which numbers are still needed — never a link to a group that does
// not exist, and never a claim that WhatsApp messaging is live.
//
// record shape (from the persistent dashboard summarise, or the in-flow
// dashboard built from intake state):
//   sponsor_name, whatsapp_number | sponsor_whatsapp_number,
//   whatsapp_opt_in | sponsor_whatsapp_opt_in,
//   family_contact_name, family_contact_whatsapp_number,
//   family_contact_whatsapp_opt_in,
//   members: [{ name, whatsapp_number, whatsapp_opt_in, extraTicketPassenger }]
const STATUS_LINE = 'Your group opens the moment our WhatsApp number is live — we will message you first.';

function text(v) { return typeof v === 'string' ? v.trim() : ''; }

export default function WhatsAppGroup({ record }) {
  if (!record) return null;
  const sponsorNumber = text(record.whatsapp_number) || text(record.sponsor_whatsapp_number);
  const sponsorOptIn = record.whatsapp_opt_in === true || record.sponsor_whatsapp_opt_in === true;
  const members = [];
  const sponsorName = text(record.sponsor_name) || 'You';
  members.push({ name: sponsorName, role: 'Sponsor — you', number: sponsorNumber, optIn: sponsorOptIn });
  const seen = new Set([sponsorName.toLowerCase()]);
  (Array.isArray(record.members) ? record.members : []).forEach((m) => {
    const name = text(m.name);
    if (!name || seen.has(name.toLowerCase())) return;
    seen.add(name.toLowerCase());
    members.push({ name, role: m.extraTicketPassenger ? 'Travelling parent — passport pending' : 'Travelling parent', number: text(m.whatsapp_number), optIn: m.whatsapp_opt_in === true });
  });
  // Travellers known only from the intake fields (no member card yet).
  [1, 2, 3].forEach((n) => {
    const name = text(record['traveler' + n + '_name']);
    if (!name || seen.has(name.toLowerCase())) return;
    seen.add(name.toLowerCase());
    members.push({ name, role: 'Travelling parent', number: text(record['traveler' + n + '_whatsapp_number']), optIn: record['traveler' + n + '_whatsapp_opt_in'] === true });
  });
  const contactName = text(record.family_contact_name);
  if (contactName && !seen.has(contactName.toLowerCase())) {
    members.push({ name: contactName, role: 'Family contact', number: text(record.family_contact_whatsapp_number), optIn: record.family_contact_whatsapp_opt_in === true });
  }
  const onFile = members.filter((m) => m.number).length;
  const stillNeeded = members.filter((m) => !m.number).length;
  return (
    <section className="mt-6 rounded-2xl border border-[#E8E0D5] bg-white p-6 text-left" aria-label="Your MedRevolve WhatsApp group">
      <h2 className="flex items-center gap-2 text-xl font-bold text-[#2D3A2D]"><MessageCircle className="h-5 w-5 text-[#4A6741]" /> Your MedRevolve WhatsApp group</h2>
      <p className="mt-2 font-semibold text-[#2D3A2D]">{STATUS_LINE}</p>
      <p className="mt-1 text-sm text-[#5A6B5A]">WhatsApp is not live yet — no group exists yet. When our WhatsApp number is activated, this is the group: the people below, on the numbers on file. We will message you first.</p>
      <ul className="mt-4 space-y-3">
        {members.map((m, i) => (
          <li key={i} className="rounded-2xl border border-[#E8E0D5] bg-[#F7F5F0] p-4">
            <p className="font-bold text-[#2D3A2D]">{m.name}</p>
            <p className="mt-0.5 text-sm text-[#5A6B5A]">{m.role}</p>
            {m.number ? (
              <p className="mt-1 flex items-center gap-2 text-sm font-semibold text-[#2D3A2D]">
                <CheckCircle2 className="h-4 w-4 text-[#4A6741]" /> WhatsApp on file: {m.number} — {m.optIn ? 'opted in to WhatsApp messages about this stay' : 'number on file — opt-in still needed'}
              </p>
            ) : (
              <p className="mt-1 flex items-center gap-2 text-sm font-semibold text-amber-900"><Clock className="h-4 w-4" /> WhatsApp number still needed — add it in the intake so we can reach {m.name.split(/\s+/)[0]} on WhatsApp.</p>
            )}
          </li>
        ))}
      </ul>
      <p className="mt-3 text-sm text-[#5A6B5A]">{onFile} of {members.length} {members.length === 1 ? 'person' : 'people'} in this group {onFile === 1 ? 'has' : 'have'} a WhatsApp number on file{stillNeeded ? ' — ' + stillNeeded + ' number' + (stillNeeded > 1 ? 's' : '') + ' still needed' : ''}.</p>
      <p className="mt-1 text-xs leading-relaxed text-gray-500">We only message on WhatsApp when you have opted in. Nothing is sent on WhatsApp until our WhatsApp Business number is live.</p>
    </section>
  );
}
