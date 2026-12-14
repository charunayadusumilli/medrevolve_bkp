import { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';

/**
 * Service prices live in the ServiceCatalog entity. Components read the price
 * from here instead of carrying a literal, so the services page and the detail
 * blocks can never disagree.
 */
export default function useServiceCatalog() {
  const [bySlug, setBySlug] = useState(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const page = await base44.entities.ServiceCatalog.filter(
        { active: { $ne: false } },
        { limit: 100 }
      );
      if (cancelled) return;
      setBySlug(new Map((page.items || []).map((s) => [s.slug, s])));
    })();
    return () => { cancelled = true; };
  }, []);

  return bySlug;
}

/** Overlay the catalog price onto a service object. */
export function withCatalogPrice(service, catalog) {
  const record = catalog?.get?.(service.slug);
  if (!record?.price_label) return service;
  return {
    ...service,
    price: record.price_label,
    checkoutUrl: record.checkout_url || service.checkoutUrl,
  };
}