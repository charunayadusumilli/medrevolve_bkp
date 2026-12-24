import React from 'react';
import { Stethoscope, Phone, MessageCircle, Users } from 'lucide-react';
import { CARD, H, SUB, BIG, BIG_SOFT, LABEL } from './parentUi';

export function TelehealthScreen({ phone }) {
  return (
    <div className="vg-rise">
      <h1 className={H}>Talk to a doctor</h1>
      <p className={SUB}>For everyday questions, a cough, or a medicine you are unsure about.</p>
      <div className={`mt-6 ${CARD}`}>
        <Stethoscope className="h-12 w-12 text-[#4A6741]" />
        <p className="mt-4 text-lg leading-relaxed text-[#5A6B5A]">
          One tap calls MedRevolve. We answer, and start your visit on that same call.
        </p>
        <a href={`tel:${phone}`} className={`mt-6 ${BIG}`}>
          <Phone className="h-6 w-6" /> Start a visit
        </a>
        <p className="mt-5 rounded-2xl bg-amber-50 p-4 text-lg font-semibold leading-relaxed text-amber-900">
          If this is an emergency, call 911 straight away.
        </p>
      </div>
    </div>
  );
}

export function FamilyScreen({ family, phone }) {
  const name = family.first_name || 'your family';
  return (
    <div className="vg-rise">
      <h1 className={H}>Call your family</h1>
      <p className={SUB}>One tap. No numbers to remember.</p>
      <div className={`mt-6 ${CARD}`}>
        <Users className="h-12 w-12 text-[#4A6741]" />
        {family.phone ? (
          <a href={`tel:${family.phone}`} className={`mt-5 ${BIG}`}>
            <Phone className="h-6 w-6" /> Call {name}
          </a>
        ) : (
          <a
            href={`mailto:${family.email}?subject=${encodeURIComponent('Hello from America')}`}
            className={`mt-5 ${BIG}`}
          >
            <MessageCircle className="h-6 w-6" /> Message {name}
          </a>
        )}
        {!family.phone && (
          <p className="mt-2 text-base text-[#5A6B5A]">Your family has not added a phone number here, so this opens an email to {family.email}.</p>
        )}
        <div className="mt-5 border-t border-[#E8E0D5] pt-5">
          <p className={LABEL}>MedRevolve</p>
          <p className="mt-1 text-lg text-[#5A6B5A]">Someone here can help you any time during your stay.</p>
          <a href={`tel:${phone}`} className={`mt-4 ${BIG_SOFT}`}>
            <Phone className="h-6 w-6" /> Call MedRevolve
          </a>
        </div>
      </div>
    </div>
  );
}