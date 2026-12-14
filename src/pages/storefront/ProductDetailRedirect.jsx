import React, { useEffect } from 'react';
import { Navigate } from 'react-router-dom';

/**
 * Legacy /ProductDetail entry point. Old links carry the product in ?slug= or
 * ?product=; anything without one falls back to the shop index.
 */
export default function ProductDetailRedirect() {
  const params = new URLSearchParams(window.location.search);
  const slug = params.get('slug') || params.get('product') || params.get('id');

  useEffect(() => {
    if (slug) return;
    const meta = document.createElement('meta');
    meta.name = 'prerender-status-code';
    meta.content = '404';
    document.head.appendChild(meta);
    return () => meta.remove();
  }, [slug]);

  if (slug) return <Navigate to={`/product/${slug}`} replace />;
  return <Navigate to="/shop" replace />;
}