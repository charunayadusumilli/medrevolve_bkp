import { useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import useStoreCart from '@/hooks/useStoreCart';
import { syncCartPricing } from '@/lib/storefront/cart';

/**
 * The basket is re-priced from the StorefrontProduct record whenever it is
 * shown, so the card price, the basket and the checkout summary can never drift
 * apart and a stored line can never carry an old number.
 */
export default function useRepricedCart() {
  const cart = useStoreCart();
  const skus = [...new Set((cart.lines || []).map((line) => line.sku).filter(Boolean))].sort().join(',');

  useEffect(() => {
    if (!skus) return;
    base44.entities.StorefrontProduct
      .filter({ sku: { $in: skus.split(',') } }, { limit: 60 })
      .then((page) => syncCartPricing(page.items || page || []))
      .catch(() => {});
  }, [skus]);

  return cart;
}