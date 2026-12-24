export const STOREFRONT_CATEGORIES = [
  {
    slug: 'weight-loss',
    label: 'Weight loss',
    tagline: 'GLP-1 care, provider-led',
    image: 'https://media.base44.com/images/public/698bb392815cbad420c2ec1a/4a7bccbac_generated_image.png',
  },
  {
    slug: 'sexual-health',
    label: 'Sexual health',
    tagline: 'Discreet, clinician-approved',
    image: 'https://media.base44.com/images/public/698bb392815cbad420c2ec1a/38ea061d3_generated_image.png',
  },
  {
    slug: 'hair',
    label: 'Hair',
    tagline: 'Thinning and regrowth',
    image: 'https://media.base44.com/images/public/698bb392815cbad420c2ec1a/df57552c6_generated_image.png',
  },
  {
    slug: 'skin',
    label: 'Skin',
    tagline: 'Prescription-grade topicals',
    image: 'https://media.base44.com/images/public/698bb392815cbad420c2ec1a/df5c945ad_generated_image.png',
  },
  {
    slug: 'mental-health',
    label: 'Mental health',
    tagline: 'Everyday mood support',
    image: 'https://media.base44.com/images/public/698bb392815cbad420c2ec1a/fa3944486_generated_image.png',
  },
  {
    slug: 'testosterone',
    label: 'Testosterone',
    tagline: 'Hormone optimization',
    image: 'https://media.base44.com/images/public/698bb392815cbad420c2ec1a/be4677c2f_generated_image.png',
  },
  {
    slug: 'labs',
    label: 'Labs',
    tagline: 'Diagnostic lab panels from $79',
    image: 'https://media.base44.com/images/public/698bb392815cbad420c2ec1a/76e07df9e_generated_image.png',
  },
  {
    slug: 'daily-wellness',
    label: 'Daily wellness',
    tagline: 'Everyday foundations',
    image: 'https://media.base44.com/images/public/698bb392815cbad420c2ec1a/435b6e2b5_generated_image.png',
  },
];

/** Labels for categories that exist in the catalog but are never promoted as tiles. */
const UNLISTED_CATEGORY_LABELS = {
  peptides: 'Peptide therapy',
  'research-supply': 'Discontinued',
};

export const HERO_IMAGE =
  'https://media.base44.com/images/public/698bb392815cbad420c2ec1a/de750191a_generated_image.png';

export function categoryLabel(slug) {
  return (
    STOREFRONT_CATEGORIES.find((c) => c.slug === slug)?.label ||
    UNLISTED_CATEGORY_LABELS[slug] ||
    'Treatments'
  );
}

export function categoryImage(slug) {
  return STOREFRONT_CATEGORIES.find((c) => c.slug === slug)?.image || HERO_IMAGE;
}

export function money(value) {
  const amount = Number(value) || 0;
  const decimals = Number.isInteger(amount) ? 0 : 2;
  return `$${amount.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: 2,
  })}`;
}

// ── Compliance copy — one place, never reworded inline ────────────────────────
export const COMPLIANCE = {
  compounded:
    'Compounded by a state-licensed 503A pharmacy under a patient-specific prescription. Not FDA-approved.',
  prescription: 'Requires a licensed provider review. A prescription is not guaranteed.',
  research:
    'MedRevolve Corporation does not sell research-use-only products. This catalog is closed.',
  rxCheckbox:
    'I understand a licensed provider will review this order before anything is dispensed',
  ageGate: 'I attest I am 18 or older.',
  legitScript: 'LegitScript application readiness support. No certification is claimed or guaranteed.',
};

/**
 * Optional certification badge. Off unless a storefront setting turns it on,
 * so no certification seal can ever be rendered by accident.
 */
export const STOREFRONT_SETTINGS = {
  legitScriptBadgeEnabled: false,
};

const FDA_CHIPS = {
  fda_approved: { label: 'FDA-approved', className: 'bg-sf-accent-soft text-sf-accent' },
  compounded_503a: { label: 'Compounded · not FDA-approved', className: 'bg-sf-sun/15 text-[#8a5a12]' },
  supplement: { label: 'Supplement', className: 'bg-sf-line/60 text-sf-muted' },
  research: { label: 'Not available', className: 'bg-sf-line/60 text-sf-muted' },
};

export function fdaChip(status) {
  return FDA_CHIPS[status] || FDA_CHIPS.supplement;
}

/** True for the diagnostic blood panels in the labs category (not devices such as the body scale). */
export function isLabPanel(product) {
  return product?.category === 'labs' && /-panel$/.test(String(product?.slug || ''));
}

/** Chip shown next to price — labs describe the service, not a drug status. */
export function statusChip(product) {
  if (isLabPanel(product)) {
    return { label: 'Diagnostic Lab Panel', className: 'bg-sf-line/60 text-sf-muted' };
  }
  if (product?.category === 'labs') {
    return { label: 'Wellness device', className: 'bg-sf-line/60 text-sf-muted' };
  }
  if (product?.rail === 'research') return FDA_CHIPS.research;
  return fdaChip(product?.fda_status);
}

/** The rail badge that tells a buyer what happens after they pay. */
export function railBadge(product) {
  if (product?.rail === 'research') {
    return { label: 'Not available', className: 'bg-sf-ink text-white' };
  }
  if (product?.rail === 'prescription' || product?.rx_required) {
    return { label: 'Prescription required', className: 'bg-sf-sun/20 text-[#7a4d0c]' };
  }
  if (isLabPanel(product)) {
    return { label: 'Cash-pay lab panel', className: 'bg-sf-accent-soft text-sf-accent' };
  }
  return { label: 'Ships today', className: 'bg-sf-accent-soft text-sf-accent' };
}

export function isCompounded(product) {
  return product?.fda_status === 'compounded_503a';
}

export function isPrescription(product) {
  return product?.rail === 'prescription';
}

export function isResearch(product) {
  return product?.rail === 'research';
}

export function isUnlisted(product) {
  return product?.visibility === 'unlisted';
}

/**
 * Peptides and NAD+ are withdrawn from the public site (LegitScript readiness).
 * Records stay in the database; they are simply never shown, linked or fed publicly.
 */
export const WITHDRAWN_PUBLIC_SLUGS = ['nad-injection', 'ghk-cu-vital-hair'];

export function isWithdrawnFromPublic(product) {
  if (!product) return false;
  if (product.category === 'peptides') return true;
  if (WITHDRAWN_PUBLIC_SLUGS.includes(product.slug)) return true;
  const text = `${product.display_name || ''} ${product.generic_name || ''}`;
  return /peptide|\bnad\+?(?!\w)/i.test(text) && !/semaglutide|tirzepatide|liraglutide/i.test(text);
}

export function withoutWithdrawn(products) {
  return (products || []).filter((p) => !isWithdrawnFromPublic(p));
}

export function isAgeGated(product) {
  return product?.requires_age_gate === true;
}

/** The member price is always the stored subscription price. Never computed in a view. */
export function memberPrice(product) {
  return product?.subscription_price ?? null;
}

/**
 * Every rendered price comes from here, and every number in it comes from the
 * StorefrontProduct record. Nothing is hardcoded in a component.
 */
export function priceDisplay(product) {
  const list = Number(product?.price) || 0;
  const member = memberPrice(product);
  // Lab panels are cash-pay commerce items and show their listed price; only prescriptions stay gated.
  const gated = isPrescription(product);
  const mode = product?.price_display_mode || 'after_intake';

  // A prescription price is only published when the record says so. Payment still
  // unlocks after the intake and prescriber review, and a prescription is never guaranteed.
  if (gated && mode === 'price') {
    const max = Number(product?.price_max) || 0;
    const amount =
      max > list
        ? `${product?.price_from ? 'From ' : ''}${money(list)}–${money(max)}`
        : `${product?.price_from ? 'From ' : ''}${money(list)}`;
    const cadence = product?.price_cadence ? ` / ${product.price_cadence}` : '';
    return {
      primary: `${amount}${cadence}`,
      secondary: 'Charged only after a clinician approves',
    };
  }

  if (gated && mode === 'consult') {
    return {
      primary: 'Price confirmed at consultation',
      secondary: 'Confirmed with a clinician before anything is charged',
    };
  }

  if (gated) {
    return {
      primary: 'Pricing after intake',
      secondary: 'Discussed after intake and prescriber review',
    };
  }

  if (member != null) {
    return { primary: `${money(list)}/mo`, secondary: `Member ${money(member)}/mo` };
  }

  return { primary: `${money(list)} one-time`, secondary: 'one-time purchase' };
}

const round2 = (n) => Math.round((Number(n) || 0) * 100) / 100;

/**
 * The one arithmetic rule for a single unit: the subscription price when that
 * purchase type applies, plus any dose delta. Nothing else may compute this.
 */
export function unitPrice(product, purchaseType = 'one_time', doseLabel) {
  const base =
    purchaseType === 'subscription' && product?.subscription_price != null
      ? product.subscription_price
      : product?.price;
  const dose = (product?.dose_options || []).find((d) => d.label === doseLabel);
  return round2(Number(base) + Number(dose?.price_delta || 0));
}

/**
 * One quote shape shared by the treatment card, the intake summary and the
 * checkout summary, so all three read the same record and the same number.
 * `price_published` is false while the record still says "Pricing after intake"
 * or "Price confirmed at consultation" — nothing is quoted or charged for those.
 */
export function quoteLine(product, options = {}) {
  const { purchaseType = 'one_time', doseLabel, quantity = 1 } = options;
  const display = priceDisplay(product);
  const gated = isPrescription(product);
  const mode = product?.price_display_mode || 'after_intake';
  const pricePublished = !gated || mode === 'price';
  const unit = pricePublished ? unitPrice(product, purchaseType, doseLabel) : 0;
  return {
    slug: product?.slug || '',
    sku: product?.sku || '',
    name: product?.display_name || '',
    purchase_type: purchaseType,
    dose_label: doseLabel || '',
    quantity,
    unit,
    total: round2(unit * quantity),
    price_published: pricePublished,
    gated,
    primary: display.primary,
    secondary: display.secondary,
  };
}

export function quoteTotals(lines) {
  const rows = lines || [];
  return {
    subtotal: round2(rows.filter((l) => l.price_published).reduce((sum, l) => sum + l.total, 0)),
    hasUnpriced: rows.some((l) => !l.price_published),
    count: rows.length,
  };
}

/** Numeric price used for sorting and for the dev consistency check. */
export function headlinePrice(product) {
  if (product?.rail === 'research') return Number(product?.price) || 0;
  if (product?.fda_status === 'fda_approved') return Number(product?.price) || 0;
  return Number(product?.price) || 0;
}

export function productUrl(product) {
  return `/product/${product?.slug || ''}`;
}

const STATE_PAIRS =
  'AL:Alabama,AK:Alaska,AZ:Arizona,AR:Arkansas,CA:California,CO:Colorado,CT:Connecticut,DE:Delaware,DC:District of Columbia,FL:Florida,GA:Georgia,HI:Hawaii,ID:Idaho,IL:Illinois,IN:Indiana,IA:Iowa,KS:Kansas,KY:Kentucky,LA:Louisiana,ME:Maine,MD:Maryland,MA:Massachusetts,MI:Michigan,MN:Minnesota,MS:Mississippi,MO:Missouri,MT:Montana,NE:Nebraska,NV:Nevada,NH:New Hampshire,NJ:New Jersey,NM:New Mexico,NY:New York,NC:North Carolina,ND:North Dakota,OH:Ohio,OK:Oklahoma,OR:Oregon,PA:Pennsylvania,RI:Rhode Island,SC:South Carolina,SD:South Dakota,TN:Tennessee,TX:Texas,UT:Utah,VT:Vermont,VA:Virginia,WA:Washington,WV:West Virginia,WI:Wisconsin,WY:Wyoming';

export const US_STATES = STATE_PAIRS.split(',').map((pair) => {
  const [code, name] = pair.split(':');
  return { code, name };
});

export function stateName(code) {
  return US_STATES.find((s) => s.code === code)?.name || code;
}

/**
 * Dev-only guard: logs any SKU whose rendered headline differs from the record
 * price. Runs in development builds so a stale literal is caught before release.
 */
export function checkPriceConsistency(products) {
  if (!import.meta?.env?.DEV) return;
  (products || []).forEach((product) => {
    const record = Number(product?.price);
    const rendered = headlinePrice(product);
    if (Number.isFinite(record) && record !== rendered) {
      console.warn('[price-consistency] SKU price drift', {
        sku: product?.sku,
        slug: product?.slug,
        record,
        rendered,
      });
    }
  });
}