import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { Loader2, Heart } from 'lucide-react';
import BotGuide from '@/components/visitor/BotGuide';
import TalkToUs from '@/components/visitor/TalkToUs';
import FlightWatch from '@/components/visitor/FlightWatch';
import TravelHelpDoor from '@/components/visitor/TravelHelpDoor';
import WhatsAppGroup from '@/components/visitor/WhatsAppGroup';
import PolicyDocuments from '@/components/visitor/PolicyDocuments';
import AskHanu from '@/components/visitor/AskHanu';
import ParentViewLink from '@/components/visitor/ParentViewLink';
import { prettyLong } from '@/components/visitor/parent/parentUi';
import MedRevolveLogo, { MrGoldRule } from '@/components/MedRevolveLogo';
import { sponsorGreetingName } from '@/lib/visitorCare';
import { signInToFamilyDashboard } from '@/lib/medrevolveAuth';

function money2(n) { return '$' + Number(n || 0).toFixed(2); }

// Persistent family dashboard — a signed-in sponsor can return here any
// time (site menu: My family dashboard, or /visitor-care/dashboard).
// It loads the sponsor's own records from the server, so leaving the page,
// reloading, or opening a parent view never loses it.
export default function VisitorFamilyDashboard() {
  const [state, setState] = useState({ status: 'loading', records: [], error: '' });
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await base44.functions.invoke('visitorCareFamily', { action: 'dashboard' });
        const data = res?.data;
        if (!data?.ok) throw new Error(data?.error || 'Please sign in to see your family dashboard.');
        if (!cancelled) setState({ status: 'ready', records: data.records || [], error: '' });
      } catch (e) {
        if (!cancelled) setState({ status: 'error', records: [], error: e?.response?.data?.error || e?.message || 'Please sign in to see your family dashboard.' });
      }
    })();
    return () => { cancelled = true; };
  }, []);
  if (state.status === 'loading') {
    return (<div className="min-h-screen bg-[#F7F5F0] px-4 py-16 text-center"><Loader2 className="mx-auto h-10 w-10 animate-spin text-[#4A6741]" /><p className="mt-4 text-xl text-[#5A6B5A]">Opening your family dashboard...</p></div>);
  }
  if (state.status === 'error') {
    return (<div className="min-h-screen bg-[#F7F5F0] px-4 py-16"><div className="mx-auto max-w-xl rounded-3xl border border-[#E8E0D5] bg-white p-8 text-center shadow-sm"><Heart className="mx-auto h-10 w-10 text-[#4A6741]" /><h1 className="mt-4 text-2xl font-bold text-[#2D3A2D]">Your family dashboard</h1><p className="mt-3 text-[#5A6B5A]">{state.error}</p><button type="button" onClick={() => signInToFamilyDashboard()} className="mt-6 w-full rounded-xl bg-[#4A6741] px-6 py-4 text-lg font-bold text-white">Sign in with Google</button><p className="mt-3 text-sm text-[#5A6B5A]">Use the Google account for this family file - your Gmail. You will come straight back to your family dashboard.</p><Link to="/visitor-care" className="mt-4 inline-block font-semibold text-[#4A6741] underline">Start a Parents Visitor Care request instead</Link></div></div>);
  }
  const records = state.records;
  const first = records[0];
  const greeting = first ? sponsorGreetingName(first.sponsor_name) : 'welcome';
  return (
    <div className="relative min-h-screen bg-[#F7F5F0] px-4 py-10 text-[#2D3A2D] vg-hanu-clearance sm:py-14">
      <div className="relative z-10 mx-auto max-w-2xl">
        <div className="rounded-3xl border border-[#E8E0D5] bg-white p-8 text-center shadow-sm sm:p-12">
          <div className="flex justify-center"><MedRevolveLogo size={36} /></div><MrGoldRule />
          <h1 className="mt-4 text-3xl font-bold">Your dashboard, {greeting}.</h1>
          <p className="mt-2 text-[#5A6B5A]">Your family file, whenever you come back — nothing here is lost when you leave the page.</p>
          <BotGuide step={6} />
          <TalkToUs big />
        </div>
        {records.length === 0 && (<div className="mt-6 rounded-3xl border border-[#E8E0D5] bg-white p-8 text-center shadow-sm"><p className="text-lg text-[#5A6B5A]">No family file yet for this sign-in.</p><Link to="/visitor-care" className="mt-4 inline-block rounded-xl bg-[#4A6741] px-6 py-4 font-bold text-white">Start Parents Visitor Care</Link></div>)}
        {records.map((r) => (
          <div key={r.id} className="mt-6 rounded-3xl border border-[#E8E0D5] bg-white p-6 text-left shadow-sm sm:p-8">
            <p className="text-sm text-gray-500">Your reference: {r.id}</p>
            <h2 className="mt-2 text-xl font-bold">Your parents and your family file</h2>
            <div className="mt-4 space-y-3">
              {r.members.map((m, i) => (
                <div key={i} className="rounded-2xl border border-[#E8E0D5] p-5">
                  <h3 className="text-lg font-bold">{m.name}</h3>
                  <p className="mt-1 text-sm text-[#5A6B5A]">In the vault: passport {m.passportOnFile ? 'uploaded and read' : 'pending - add it before the insurance purchase'}{m.extraTicketPassenger ? ' - Also travelling on this ticket — passport pending' : ''}</p>
                  <p className="mt-1 text-sm text-[#5A6B5A]">Trip: {prettyLong(r.arrival_date) || 'dates to be confirmed'} to {prettyLong(r.departure_date) || 'dates to be confirmed'} in {r.stay_city || 'their US stay'}{r.stay_state ? ', ' + r.stay_state : ''} - {r.stay_days || '-'} days</p>
                  <p className="mt-1 text-sm text-[#5A6B5A]">Insurance: {r.insurance_status === 'active' ? 'Active policy' + (r.insurance_plan_name ? ' — ' + r.insurance_plan_name : '') : 'Your cover is being arranged'}</p>
                  {!m.extraTicketPassenger && (<div className="mt-4"><ParentViewLink recordId={r.id} parent={i + 1} /></div>)}
                </div>
              ))}
            </div>
            <FlightWatch ticket={{ flight_booking_reference: r.flight_booking_reference, flight_airline: r.flight_airline, flight_route: r.flight_route, flight_passengers: r.flight_passengers, flight_flights: r.flight_flights, flight_outbound_flights: r.flight_outbound_flights, flight_return_flights: r.flight_return_flights, arrival_date: r.arrival_date, departure_date: r.departure_date, stay_city: r.stay_city, flight_legs: r.flight_legs }} />
            {r.flight_ticket_file_url && (<p className="mt-3 text-[#5A6B5A]"><a href={r.flight_ticket_file_url} target="_blank" rel="noreferrer" className="font-semibold text-[#4A6741] underline">View the flight ticket</a>{r.flight_booking_reference ? ' — booking ' + r.flight_booking_reference : ''}{r.flight_passengers.length ? ' — shared ticket, passengers: ' + r.flight_passengers.join(', ') : ''}</p>)}
            <TravelHelpDoor recordId={r.id} travelerName={r.members[0]?.name || ''} />
            <WhatsAppGroup record={r} />
            <PolicyDocuments record={r} />
            <AskHanu recordId={r.id} />
            <div className="mt-6 rounded-2xl border-2 border-[#4A6741] p-6">
              <span className="rounded-full bg-[#4A6741] px-3 py-1 text-xs font-bold text-white">START BASIC — YOUR FIRST OFFER</span>
              <h3 className="mt-3 text-xl font-bold">Start basic today. Switch to complete cover any day.</h3>
              <p className="mt-2 text-[#5A6B5A]">Your starting cover is VisitorSecure, the cheapest plan — {money2(r.lead_plan.totalWithService)} for {r.stay_days} days (Plan {money2(r.lead_plan.total)} - MedRevolve service (11%) {money2(r.lead_plan.service)} - Total {money2(r.lead_plan.totalWithService)}). VisitorSecure is a fixed-benefit plan: it pays fixed amounts per service, not full costs. Monthly — {money2(r.lead_plan.monthlyWithService)} per month, including the 11% service, where monthly payments are available; monthly costs a little more in total and cover lapses if a monthly payment stops. All prices are estimates — the final premium is set by the carrier at quote time.</p>{r.lead_plan.pricing_basis === "verified-quote" && (<p className="mt-2 text-[#5A6B5A]">Priced from a real quote: VisitorsCoverage, age 67, 171 days, VisitorSecure 50,000 max / 100 deductible. This is the verified quote basis; the final premium is still set by the carrier at quote time.</p>)}{r.lead_plan.pricing_basis === "estimate-under65" && (<p className="mt-2 text-[#5A6B5A]">Estimate at the under-65 rate - no date of birth is on file yet, so this is not a quote. Add the passports and MedRevolve will price it for their real ages.</p>)}
              <p className="mt-2 text-[#5A6B5A]">Switch to complete cover any day — you only pay the fuller cover for the days that remain. One switch-up option: Atlas America for the {r.stay_days} days is {money2(r.switch_up_atlas.totalWithService)} total (Plan {money2(r.switch_up_atlas.total)} - MedRevolve service (11%) {money2(r.switch_up_atlas.service)} - Total {money2(r.switch_up_atlas.totalWithService)}). Atlas America is one fuller-cover upgrade you can move to — it is not the recommended plan.</p>
              <p className="mt-2 font-semibold">Start basic today. Switch to complete cover any day — you only pay the fuller cover for the days that remain.</p>
            </div>
            <p className="mt-4 text-sm text-gray-500">Cover window: {prettyLong(r.arrival_date)} to {prettyLong(r.departure_date)} — {r.stay_days} days, priced for exactly that window, no extra days. {r.package_shape_note}</p>
          </div>
        ))}
        <div className="mt-6 text-center"><Link to="/visitor-care" className="font-semibold text-[#4A6741] underline">Back to Parents Visitor Care</Link></div>
      </div>
    </div>
  );
}