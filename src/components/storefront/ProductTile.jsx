import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, FlaskConical } from 'lucide-react';
import {
  priceDisplay,
  railBadge,
  isCompounded,
  statusChip,
  productUrl,
} from '@/lib/storefront/catalog';
import QuickAdd from './QuickAdd';

const BADGES = {
  bestseller: 'Bestseller',
  new: 'New',
  value: 'Best value',
};

/**
 * Whole card is a link to /product/:slug via a stretched overlay; the action
 * button sits above the overlay so it stays independently clickable.
 */
export default function ProductTile({ product }) {
  const price = priceDisplay(product);
  const badge = railBadge(product);
  const chip = statusChip(product);
  const href = productUrl(product);
  const directBuy = product.rail === 'commerce';

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-sf-line bg-sf-surface transition-all duration-300 hover:-translate-y-0.5 hover:border-sf-ink/25 hover:shadow-[0_18px_40px_-24px_rgba(20,32,28,0.35)]">
      <Link to={href} aria-label={product.display_name} className="absolute inset-0 z-10" />

      <div className="relative block aspect-[4/3] overflow-hidden bg-sf-paper">
        {product.image_url ? (
          <img
            src={product.image_url}
            alt={product.display_name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
          />
        ) : (
          <div className="h-full w-full bg-sf-paper" />
        )}
        {BADGES[product.badge] && (
          <span className="absolute left-3 top-3 rounded-full bg-sf-surface/95 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-sf-ink">
            {BADGES[product.badge]}
          </span>
        )}
        <span className={`absolute right-3 top-3 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${badge.className}`}>
          {badge.label}
        </span>
        {product.in_stock === false && (
          <span className="absolute bottom-3 left-3 rounded-full bg-sf-ink/85 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white">
            Out of stock
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <p className="text-[15px] font-semibold leading-snug">{product.display_name}</p>
        {product.generic_name && product.generic_name !== product.display_name && (
          <p className="mt-0.5 text-[12px] text-sf-muted">{product.generic_name}</p>
        )}

        {product.short_pitch && (
          <p className="mt-1.5 line-clamp-2 text-[11px] leading-relaxed text-sf-muted">{product.short_pitch}</p>
        )}

        {product.lot_number && (
          <p className="mt-2 flex items-center gap-1.5 text-[11px] font-medium text-sf-accent">
            <FlaskConical className="h-3 w-3" />
            {`Lot ${product.lot_number}${product.purity_pct ? ` · ${product.purity_pct}% HPLC` : ''}`}
          </p>
        )}

        <div className="mt-3 flex flex-wrap items-baseline gap-x-2 gap-y-1">
          <span className="text-[17px] font-semibold">{price.primary}</span>
        </div>
        <p className="mt-1 text-[11px] text-sf-muted">{price.secondary}</p>

        {isCompounded(product) && (
          <span className={`mt-2 inline-flex w-fit rounded-full px-2 py-0.5 text-[10px] font-semibold ${chip.className}`}>
            {chip.label}
          </span>
        )}

        <div className="relative z-20 mt-auto pt-4">
          {directBuy ? (
            <QuickAdd product={product} className="w-full" />
          ) : (
            <Link
              to={href}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-sf-ink px-4 py-2 text-[12px] font-semibold text-sf-ink transition-colors hover:bg-sf-ink hover:text-white"
            >
              View details
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}