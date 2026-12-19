import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { captureAttribution, trackEvent, isConversionLink, serviceFromHref } from '@/lib/tracking';

/**
 * Captures visitor source on every route (a mid-session campaign link is a
 * new last touch) and records session_start + sanitized page_views.
 * UTMs are no longer rewritten into the address bar: that leaked campaign
 * tokens into shared URLs/history and dropped hashes and other params.
 */
export default function TrafficTracker() {
  const location = useLocation();
  const started = useRef(false);
  const lastPath = useRef('');

  useEffect(() => {
    captureAttribution();
    if (!started.current) {
      started.current = true;
      try {
        if (!window.sessionStorage.getItem('mr_session_started_v2')) {
          window.sessionStorage.setItem('mr_session_started_v2', '1');
          trackEvent('session_start');
        }
      } catch { trackEvent('session_start'); }
    }
    if (lastPath.current !== location.pathname) {
      lastPath.current = location.pathname;
      trackEvent('page_view', { page_path: location.pathname });
    }
  }, [location.pathname, location.search]);

  useEffect(() => {
    const onClick = (event) => {
      const anchor = event.target instanceof Element ? event.target.closest('a') : null;
      if (!anchor) return;
      const href = anchor.getAttribute('href') || '';
      if (!isConversionLink(href)) return;
      const serviceInterest = anchor.dataset.service || serviceFromHref(href);
      trackEvent('cta_click', { service_interest: serviceInterest });
      if (href.includes('buy.stripe.com') || href.includes('checkout.stripe.com')) {
        trackEvent('checkout_start', { service_interest: serviceInterest });
      }
    };
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, []);

  return null;
}
