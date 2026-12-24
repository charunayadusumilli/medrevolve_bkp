// Visitor Care shared rules — ONE source of truth for the stay window,
// flight legs and member cards, used by the intake, the family dashboard,
// Flight Watch and the parent view.
//
// ONE DAY COUNT: the stay is the US stay window only — arrival in the USA
// (Dec 26, 2026) to departure from the USA (Jun 15, 2027) = 171 days.
// The full travel span (first departure Dec 25 to final arrival Jun 17 =
// 174 days) is NEVER the stay length, and no other day count (173, 180)
// may be shown anywhere. Every price, package line and Flight Watch leg
// is priced / dated from arrival_date + departure_date only.
//
// LEAD PLAN: the cheapest real plan, VisitorSecure (fixed-benefit
// backstop), is the lead / start-basic plan everywhere. Atlas America is
// never the headline or the recommended plan — it is one switch-up /
// compare option for fuller cover.
//
export const LEAD_PLAN_ID = 'visitorsecure';
export const ATLAS_PLAN_ID = 'atlas';
export const STAY_DAYS = 171;
export const VS_RATES = [{maxAge:64,monthly:29.82},{maxAge:69,monthly:53.41},{maxAge:79,monthly:88.8},{maxAge:200,monthly:145.5}];

export function stayDaysBetween(arrivalDate, departureDate) {
  if (!arrivalDate || !departureDate) return 0;
  const d = Math.round((new Date(departureDate + 'T12:00:00') - new Date(arrivalDate + 'T12:00:00')) / 86400000);
  return d > 0 ? d : 0;
}

export function splitFlightNumbers(flights) {
  const list = String(flights || '').split(',').map((s) => s.trim()).filter(Boolean);
  if (list.length < 2) return { outbound: list.join(', '), returnFlights: '' };
  const half = Math.ceil(list.length / 2);
  return { outbound: list.slice(0, half).join(', '), returnFlights: list.slice(half).join(', ') };
}

export function splitRoute(route, stayCity) {
  const parts = String(route || '').split('-').map((s) => s.trim()).filter(Boolean);
  if (parts.length < 2) return { outbound: route || '', returnRoute: '' };
  const city = String(stayCity || '').trim();
  let idx = city ? parts.findIndex((p) => p.toLowerCase() === city.toLowerCase()) : -1;
  if (idx <= 0) idx = Math.ceil(parts.length / 2) - 1;
  return { outbound: parts.slice(0, idx + 1).join(' - '), returnRoute: parts.slice(idx).join(' - ') };
}
// Two summary legs — outbound flights on the outbound leg ONLY, return
// flights on the return leg ONLY. Never the same flight list on both.
export function buildFlightLegs({ flights, route, arrival_date, departure_date, stay_city, outbound_flights, return_flights, outbound_route, return_route }) {
  const legs = [];
  const out = outbound_flights || splitFlightNumbers(flights).outbound;
  const ret = return_flights || splitFlightNumbers(flights).returnFlights;
  const outRoute = outbound_route || splitRoute(route, stay_city).outbound;
  const retRoute = return_route || splitRoute(route, stay_city).returnRoute;
  if (arrival_date) legs.push({ flight: out || outRoute || route || 'Outbound flight', from: outRoute ? outRoute.split(' - ')[0] : 'Home', to: stay_city || 'USA', date: arrival_date, status: 'watching', gate: '', change_note: '', last_checked: '' });
  if (departure_date) legs.push({ flight: ret || retRoute || route || 'Return flight', from: stay_city || 'USA', to: retRoute ? retRoute.split(' - ').slice(-1)[0] : 'Home', date: departure_date, status: 'watching', gate: '', change_note: '', last_checked: '' });
  return legs;
}
// Every traveler on the intake / ticket gets their own member card.
// Named travelers first (passport pending where no passport is on file),
// then any extra ticket passenger not yet on the file as a card marked
// 'Also travelling on this ticket — passport pending'.
export function memberCardsFromRecord(record) {
  const cards = [];
  const seen = new Set();
  const push = (name, passportOnFile, extra) => {
    const n = String(name || '').trim();
    if (!n) return;
    const key = n.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    cards.push({ name: n, passportOnFile: !!passportOnFile, extraTicketPassenger: !!extra });
  };
  push(record.traveler1_name, record.traveler1_passport_number || record.traveler1_passport_file_url, false);
  push(record.traveler2_name, record.traveler2_passport_number || record.traveler2_passport_file_url, false);
  if (record.traveler3_name) push(record.traveler3_name, false, false);
  (Array.isArray(record.additional_travelers) ? record.additional_travelers : []).forEach((n) => push(n, false, true));
  (Array.isArray(record.flight_passengers) ? record.flight_passengers : []).forEach((n) => push(n, false, true));
  return cards;
}
// Sponsor greeting: the sponsor's full first name, capitalised. A single
// initial on file (e.g. 'r ned') must never render as 'Your dashboard, r.'
// — use the full name instead.
export function sponsorGreetingName(name) {
  const n = String(name || '').trim();
  if (!n) return 'welcome';
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const parts = n.split(/\s+/);
  return parts[0].length <= 1 ? parts.map(cap).join(' ') : cap(parts[0]);
}
// VISITORSECURE RECONCILED DEC 2026: verified VisitorsCoverage quote, age 67, 171 days, VisitorSecure 50k/100 ded: Plan 304.44 = 53.41/mo, about 1.77/day as quoted. Old table (163/mo at 65+, 91/mo under 65) was ~3x real and is retired. VS_RATES monthly: under 65 29.82 (0.99/day, estimate, scaled by 53.41/163); 65-69 53.41 (verified); 70-79 88.80 (estimate); 80+ 145.50 (estimate). All estimates until a live quote is pulled; unknown age uses under-65 and is labelled an estimate, never a quote.
// VisitorSecure totals from the reconciled rates's own monthly rates, for the exact
// 171-day US stay window, with the 11% MedRevolve service inside one total.
// monthlyPerPerson: monthly plan price per traveler (m60 under 65, m70 65+).
export function vsMonthlyForAge(age){const a=(age===null||age===undefined)?0:age;return (VS_RATES.find((b)=>a<=b.maxAge)||VS_RATES[3]).monthly;}
export function visitorSecureTotals(monthlyPerPerson, days) {
  const monthly = (Array.isArray(monthlyPerPerson) ? monthlyPerPerson : [monthlyPerPerson]).reduce((s, v) => s + (v || 0), 0);
  const total = (monthly / 30) * (days || 0);
  const service = total * 0.11;
  return { monthly, total, service, totalWithService: total + service, monthlyService: monthly * 0.11, monthlyWithService: monthly * 1.11 };
}
