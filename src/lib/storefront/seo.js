import { detectSite } from '@/lib/siteContext';
import { routeSite, SITE_URLS } from '@/lib/siteBoundary';
import { isNoindexPath } from '@/lib/seoMeta';

function baseFor(path) { const owner = routeSite(path); if (owner === 'PARTNER') return SITE_URLS.PARTNER; if (owner === 'CONSUMER') return SITE_URLS.CONSUMER; return detectSite() === 'PARTNER' ? SITE_URLS.PARTNER : SITE_URLS.CONSUMER; }
function upsertMeta(selector, attrs) { let node = document.head.querySelector(selector); if (!node) { node = document.createElement('meta'); document.head.appendChild(node); } Object.entries(attrs).forEach(([k, v]) => node.setAttribute(k, v)); }
function upsertLink(rel, href) { let node = document.head.querySelector('link[rel="' + rel + '"]'); if (!node) { node = document.createElement('link'); node.setAttribute('rel', rel); document.head.appendChild(node); } node.setAttribute('href', href); }
export function applyStoreSeo({ title, description, path, jsonLd, robots }) {
  const canonical = baseFor(path) + path;
  const cleanTitle = String(title || '').replace(/MedRevolve(?! Corporation)/g, 'MedRevolve Corporation');
  document.title = cleanTitle;
  upsertMeta('meta[name="description"]', { name: 'description', content: description });
  upsertMeta('meta[name="robots"]', { name: 'robots', content: robots || (isNoindexPath(path) ? 'noindex, nofollow' : 'index, follow') });
  upsertMeta('meta[name="author"]', { name: 'author', content: 'MedRevolve Corporation' });
  upsertLink('canonical', canonical);
  upsertMeta('meta[property="og:title"]', { property: 'og:title', content: cleanTitle });
  upsertMeta('meta[property="og:description"]', { property: 'og:description', content: description });
  upsertMeta('meta[property="og:url"]', { property: 'og:url', content: canonical });
  upsertMeta('meta[property="og:site_name"]', { property: 'og:site_name', content: 'MedRevolve Corporation' });
  upsertMeta('meta[property="og:type"]', { property: 'og:type', content: 'website' });
  const existing = document.getElementById('storefront-jsonld'); if (existing) existing.remove();
  if (jsonLd) { const s = document.createElement('script'); s.type = 'application/ld+json'; s.id = 'storefront-jsonld'; s.textContent = JSON.stringify(jsonLd); document.head.appendChild(s); }
  window.__mrSeoOverridePath = path;
}
export function productJsonLd(product, path) {
  const url = SITE_URLS.CONSUMER + path;
  return { '@context': 'https://schema.org', '@graph': [
    { '@type': 'Product', name: product.display_name, description: product.short_pitch || product.description || product.display_name, sku: product.sku, image: [product.image_url].filter(Boolean), brand: { '@type': 'Brand', name: 'MedRevolve Corporation' }, category: product.category, url, offers: product.rail === 'prescription' || product.category === 'labs' ? undefined : { '@type': 'Offer', url, priceCurrency: 'USD', price: Number(product.price).toFixed(2), availability: product.in_stock === false ? 'https://schema.org/OutOfStock' : 'https://schema.org/InStock', seller: { '@type': 'Organization', name: 'MedRevolve Corporation', telephone: '+1-833-633-7385' } } },
    { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URLS.CONSUMER }, { '@type': 'ListItem', position: 2, name: 'Shop', item: SITE_URLS.CONSUMER + '/shop' }, { '@type': 'ListItem', position: 3, name: product.display_name, item: url }] },
  ] };
}
