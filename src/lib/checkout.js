import { base44 } from '@/api/base44Client';

/**
 * Research storefront (medrevolveruo.com) charges through QBI Gateway using the
 * nonce produced by the hosted card form. Amounts are recalculated server-side.
 */
export async function startCheckout(payload) {
  const response = await base44.functions.invoke('storefrontCheckout', payload);
  const data = response?.data || {};
  if (!data.success) throw new Error(data.error || 'Payment could not be completed.');
  return data;
}

/**
 * Starts a Stripe Checkout session for the basket. Every amount is recalculated
 * server-side from the StorefrontProduct record.
 *
 * Stripe Checkout must open as a top-level page. In the builder preview the app
 * runs inside an iframe, so the tab is opened synchronously in the click handler
 * (before the await) to survive popup blockers; when already top-level we simply
 * navigate.
 */
export async function startStorefrontCheckout(payload) {
  const isFramed = typeof window !== 'undefined' && window.self !== window.top;
  const checkoutTab = isFramed ? window.open('', '_blank') : null;
  if (isFramed && !checkoutTab) {
    throw new Error('Allow popups to continue to checkout.');
  }
  if (checkoutTab) checkoutTab.opener = null;

  try {
    const response = await base44.functions.invoke('storefrontStripeCheckout', payload);
    const data = response?.data || {};
    if (!data.success || !data.url) throw new Error(data.error || 'Checkout could not be started.');

    if (checkoutTab) checkoutTab.location.replace(data.url);
    else window.location.assign(data.url);
    return data;
  } catch (error) {
    checkoutTab?.close();
    throw error;
  }
}