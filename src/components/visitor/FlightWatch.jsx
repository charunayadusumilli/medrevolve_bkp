import React from 'react';
import { buildFlightLegs } from '@/lib/visitorCare';
import { Plane, Clock, AlertTriangle } from 'lucide-react';

// Flight Watch: once a ticket is on file, MedRevolve follows those flights.
// Honest label: live flight data is NOT connected yet — the wiring comes
// from MedRevolve next. Until then every leg shows as 'watching — live
// status not connected yet' and any change MedRevolve learns about is flagged
// here. No live status is ever invented.
// Legs: [{ flight, from, to, date, status, gate, change_note, last_checked }]
// status: 'scheduled' | 'delayed' | 'gate-change' | 'cancelled' | 'watching'
export function flightLegsFromTicket(t) {
  if (!t) return [];
  const legs = Array.isArray(t.flight_legs) && t.flight_legs.length ? t.flight_legs : [];
  if (legs.length) return legs;
  if (!t.flight_booking_reference && !t.flight_route && !t.flight_flights) return [];
  // Outbound flights on the outbound leg only, return flights on the return leg only — never the same list on both. Dates are the US stay window (arrival in the USA to departure from the USA).
  return buildFlightLegs({ flights: t.flight_flights, route: t.flight_route, arrival_date: t.arrival_date, departure_date: t.departure_date, stay_city: t.stay_city, outbound_flights: t.flight_outbound_flights, return_flights: t.flight_return_flights, outbound_route: t.flight_outbound_route, return_route: t.flight_return_route });
}
const STATUS_LABEL = { scheduled: 'On schedule', delayed: 'Delayed', 'gate-change': 'Gate changed', cancelled: 'Cancelled', watching: 'Watching — live status not connected yet' };

export default function FlightWatch({ ticket, compact = false }) {
  const legs = flightLegsFromTicket(ticket);
  if (!legs.length) return null;
  const flagged = legs.filter((l) => l.status && l.status !== 'scheduled' && l.status !== 'watching');
  return (
    <section className={compact ? 'mt-6 rounded-3xl border border-[#E8E0D5] bg-white p-5 text-left' : 'mt-6 rounded-2xl border border-[#E8E0D5] bg-white p-6 text-left'} aria-label="Your flights, watched by MedRevolve">
      <h2 className="text-xl font-bold text-[#2D3A2D] flex items-center gap-2"><Plane className="h-5 w-5 text-[#4A6741]" /> Your flights, watched by MedRevolve</h2>
      {ticket?.flight_booking_reference && <p className="mt-1 text-sm text-[#5A6B5A]">Booking {ticket.flight_booking_reference}{ticket.flight_airline ? ' · ' + ticket.flight_airline : ''}{ticket.flight_passengers?.length ? ' · ' + ticket.flight_passengers.length + ' traveler' + (ticket.flight_passengers.length > 1 ? 's' : '') + ' on this ticket' : ''}</p>}
      {ticket?.flight_passengers?.length > 0 && <p className="mt-1 text-sm text-[#5A6B5A]">Travelling: {ticket.flight_passengers.join(', ')}</p>}
      <ul className="mt-4 space-y-3">
        {legs.map((leg, i) => (
          <li key={i} className="rounded-2xl border border-[#E8E0D5] bg-[#F7F5F0] p-4">
            <p className="font-bold text-[#2D3A2D]">{leg.flight}</p>
            <p className="mt-1 text-sm text-[#5A6B5A]">{leg.from} → {leg.to}{leg.date ? ' · ' + leg.date : ''}</p>
            <p className="mt-2 flex items-center gap-2 text-sm font-semibold text-[#2D3A2D]"><Clock className="h-4 w-4 text-[#4A6741]" /> {STATUS_LABEL[leg.status] || 'Watching — live status not connected yet'}</p>
            {leg.gate && <p className="mt-1 text-sm text-[#5A6B5A]">Gate: {leg.gate}</p>}
            {leg.change_note && <p className="mt-2 flex items-start gap-2 rounded-xl bg-amber-50 border border-amber-200 p-3 text-sm font-semibold text-amber-900"><AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" /> Change: {leg.change_note}</p>}
            {leg.last_checked && <p className="mt-1 text-xs text-gray-500">Last checked: {leg.last_checked}</p>}
          </li>
        ))}
      </ul>
      {flagged.length > 0 && <p className="mt-3 rounded-xl bg-amber-50 border border-amber-200 p-3 text-sm font-semibold text-amber-900">A change is flagged above — please plan around it, and call MedRevolve if you need help re-planning.</p>}
      <p className="mt-3 text-xs leading-relaxed text-gray-500">Live flight data is not connected yet — MedRevolve is wiring it up next. Until then, this shows the flights from your ticket and any change MedRevolve has flagged for you. No live status is shown until it is real.</p>
    </section>
  );
}
