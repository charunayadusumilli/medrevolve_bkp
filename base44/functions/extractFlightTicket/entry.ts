import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json().catch(() => ({}));
    const file_url = typeof body.file_url === 'string' ? body.file_url.trim() : '';
    if (!file_url) return Response.json({ error: 'A flight ticket file_url is required' }, { status: 400 });
    const result = await base44.integrations.Core.InvokeLLM({ prompt: 'Read this flight ticket or itinerary. Extract ALL passenger full names — one ticket can carry several travelers, list every name on it, not just the first. Also extract the first departure date (arrival in the USA), the final return departure date, the route and flight numbers, the airline booking reference / PNR, and the airline name. Return only JSON. Dates must be YYYY-MM-DD. Use empty strings and empty arrays for anything unclear.', file_urls: [file_url], response_json_schema: { type: 'object', properties: { passenger_names: { type: 'array', items: { type: 'string' } }, arrival_date: { type: 'string' }, departure_date: { type: 'string' }, route: { type: 'string' }, flights: { type: 'string' }, booking_reference: { type: 'string' }, airline: { type: 'string' } } } });
    const out = result || {};
    return Response.json({ ok: true, extracted: { passenger_names: Array.isArray(out.passenger_names) ? out.passenger_names : [], arrival_date: out.arrival_date || '', departure_date: out.departure_date || '', route: out.route || '', flights: out.flights || '', booking_reference: out.booking_reference || '', airline: out.airline || '' } });
  } catch (e) { return Response.json({ error: e.message || 'Could not read the flight ticket' }, { status: 500 }); }
});
