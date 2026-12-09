// Wholesale pricing rules for the gated B2B portal.
// Keep in step with base44/functions/b2bPlaceOrder/entry.ts, which recomputes every order.

export const MIN_ORDER_USD = 2000;

// The case ladder published on the wholesale page, applied per line.
export const LADDER = [
  { min_cases: 25, pct: 30 },
  { min_cases: 10, pct: 22 },
  { min_cases: 5, pct: 15 },
];

export const discountFor = (cases) => {
  const tier = LADDER.find((t) => cases >= t.min_cases);
  return tier ? tier.pct : 0;
};

const round2 = (n) => Math.round(n * 100) / 100;

export const priceLine = (row, cases) => {
  const caseSize = row.case_size > 0 ? row.case_size : 10;
  const units = cases * caseSize;
  const pct = discountFor(cases);
  const unit = round2((row.list_unit_price || 0) * (1 - pct / 100));
  return { cases, caseSize, units, pct, unit, total: round2(unit * units) };
};

export const usd = (n) =>
  typeof n === 'number'
    ? n.toLocaleString('en-US', { style: 'currency', currency: 'USD' })
    : '—';

export const SERVICES = [
  { key: 'wholesale_pricing', label: 'Wholesale pricing' },
  { key: 'bulk_ordering', label: 'Bulk ordering' },
  { key: 'pharmacy_integration', label: 'Pharmacy integration' },
];

export const ACCOUNT_TYPES = [
  'Pharmacy',
  'Compounding pharmacy (503A)',
  'Outsourcing facility (503B)',
  'Wholesale distributor',
  'Clinic or practice',
  'Research lab or university',
  'Other',
];

export const VOLUMES = [
  '$2,000 – $5,000 per month',
  '$5,000 – $15,000 per month',
  '$15,000 – $50,000 per month',
  '$50,000+ per month',
];

export const ORDER_STATUSES = ['submitted', 'confirmed', 'invoiced', 'paid', 'shipped', 'delivered', 'cancelled'];

export const STATUS_LABEL = {
  new: 'New',
  reviewing: 'In review',
  approved: 'Approved',
  declined: 'Declined',
  suspended: 'Suspended',
  submitted: 'Submitted',
  confirmed: 'Confirmed',
  invoiced: 'Invoiced',
  paid: 'Paid',
  shipped: 'Shipped',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};
