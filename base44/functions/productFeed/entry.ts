import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

/**
 * Public, machine-readable catalog.
 *
 * Returns EVERY product — including visibility:'unlisted' peptide and research
 * SKUs — so search engines, backlinks and AI agents can find what a human
 * cannot reach from site navigation. The page content served at each `url` is
 * identical for crawlers and people: unlisted products are simply not promoted.
 */
const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Cache-Control': 'public, max-age=300',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });

  try {
    const base44 = createClientFromRequest(req);
    const origin = req.headers.get('X-Base44-App-Url') || 'https://medrevolve.com';

    const { items } = await base44.asServiceRole.entities.StorefrontProduct.filter(
      { active: { $ne: false } },
      { limit: 500 },
    );

    // Peptides and NAD+ are withdrawn from public listings (LegitScript readiness).
    const withdrawn = (p) =>
      p.category === 'peptides' ||
      ['nad-injection', 'ghk-cu-vital-hair'].includes(p.slug) ||
      (/peptide|nad/i.test(`${p.display_name || ''} ${p.generic_name || ''}`) &&
        !/semaglutide|tirzepatide|liraglutide/i.test(`${p.display_name || ''}`));

    const products = items
      .filter((p) => !withdrawn(p))
      .map((p) => ({
        slug: p.slug,
        name: p.display_name,
        generic_name: p.generic_name || '',
        category: p.category,
        rail: p.rail || 'commerce',
        visibility: p.visibility || 'public',
        price: Number(p.price) || 0,
        member_price: p.subscription_price != null ? Number(p.subscription_price) : null,
        currency: 'USD',
        rx_required: p.rx_required === true || p.rail === 'prescription',
        requires_age_gate: p.requires_age_gate === true,
        in_stock: p.in_stock !== false,
        url: `${origin}/product/${p.slug}`,
        short_pitch: p.short_pitch || '',
      }))
      .sort((a, b) => a.rail.localeCompare(b.rail) || a.name.localeCompare(b.name));

    return Response.json(
      { generated_at: new Date().toISOString(), count: products.length, products },
      { headers: CORS },
    );
  } catch (error) {
    console.error('productFeed error:', error?.message || error);
    return Response.json({ error: 'Feed unavailable' }, { status: 500, headers: CORS });
  }
});