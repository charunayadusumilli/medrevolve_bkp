import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

/**
 * Circular arrow control. Hairline ring, fills on hover and focus.
 * Renders as a router link, an anchor, or a button.
 */
export default function CircleArrow({ label, onClick, href, to, size = 56, tone = 'moss', className = '' }) {
  const base =
    'group inline-flex items-center justify-center rounded-full border transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-site-rust focus-visible:ring-offset-2';
  const palette =
    tone === 'cream'
      ? 'border-site-cream/40 text-site-cream hover:bg-site-cream hover:text-site-moss focus-visible:ring-offset-site-moss'
      : 'border-site-moss/30 text-site-moss hover:bg-site-moss hover:text-site-cream';
  const inner = (
    <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" aria-hidden="true" />
  );
  const style = { width: size, height: size };
  const classes = `${base} ${palette} ${className}`;

  if (to) {
    return (
      <Link to={to} aria-label={label} className={classes} style={style}>
        {inner}
      </Link>
    );
  }
  if (href) {
    return (
      <a href={href} aria-label={label} className={classes} style={style}>
        {inner}
      </a>
    );
  }
  return (
    <button type="button" onClick={onClick} aria-label={label} className={classes} style={style}>
      {inner}
    </button>
  );
}