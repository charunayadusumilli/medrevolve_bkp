import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Minus, Plus, ShieldCheck, Truck, Check, FlaskConical } from 'lucide-react';
import {
  money,
  statusChip,
  railBadge,
  isPrescription,
  isResearch,
  isCompounded,
  isLabPanel,
  isAgeGated,
  memberPrice,
  priceDisplay,
  COMPLIANCE,
} from '@/lib/storefront/catalog';
import { addLine, resolveUnitPrice } from '@/lib/storefront/cart';
import { useToast } from '@/components/ui/use-toast';

export default function BuyBox({ product }) {
  const navigate = useNavigate();
  const rx = isPrescription(product);
  const intakeOnly = rx;
  // A prescription price is shown only when the record publishes one; payment
  // still unlocks after intake and clinician approval.
  const published = priceDisplay(product);
  const showGatedPrice = intakeOnly && published.primary !== 'Pricing after intake';
  const hidePrice = intakeOnly && !showGatedPrice;
  const research = isResearch(product);
  const limit = product.quantity_limit || 6;
  const cadences = product.subscription_cadences?.length ? product.subscription_cadences : [30, 60, 90];
  const [dose, setDose] = useState(product.dose_options?.[0]?.label);
  // Brand GLP-1s lead with the stored cash price, so they open on one-time.
  const brandCash = product.fda_status === 'fda_approved' && product.subscription_price != null;
  const [purchaseType, setPurchaseType] = useState(
    product.subscription_price != null && !research && !brandCash ? 'subscription' : 'one_time'
  );
  const [cadence, setCadence] = useState(cadences[0]);
  const [quantity, setQuantity] = useState(1);
  const [acknowledged, setAcknowledged] = useState(false);
  const [added, setAdded] = useState(false);
  const { toast } = useToast();

  const inStock = product.in_stock !== false;
  const unitPrice = resolveUnitPrice(product, research ? 'one_time' : purchaseType, dose);
  const member = memberPrice(product);
  const atCeiling = quantity >= limit;
  const badge = railBadge(product);
  const needsAck = (rx || isAgeGated(product)) && !acknowledged;

  const commit = (goToCheckout) => {
    const result = addLine(product, {
      quantity,
      purchaseType: research ? 'one_time' : purchaseType,
      cadenceDays: cadence,
      doseLabel: dose,
      rxAcknowledged: acknowledged,
    });
    if (result?.blocked) {
      toast({ title: 'Confirm the review notice first', variant: 'destructive' });
      return;
    }
    if (goToCheckout) {
      navigate('/checkout');
      return;
    }
    setAdded(true);
    setTimeout(() => setAdded(false), 2200);
    toast({ title: 'Added to basket', description: `${quantity} × ${product.display_name}` });
  };

  return (
    <div className="rounded-2xl border border-sf-line bg-sf-surface p-5">
      <span className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold ${badge.className}`}>
        {badge.label}
      </span>

      <div className="mt-3 flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <p className="text-[34px] font-display leading-none">
          {showGatedPrice
            ? published.primary
            : hidePrice
              ? 'Cash price confirmed before you start'
              : money(brandCash ? Number(product.price) : unitPrice)}
          <span className="font-body text-base text-sf-muted">
            {hidePrice || showGatedPrice ? '' : research
              ? ' per vial'
              : brandCash || purchaseType === 'subscription'
                ? '/mo'
                : ' one-time'}
          </span>
        </p>
        {!hidePrice && product.compare_at_price > 0 && Number(product.compare_at_price) > unitPrice && (
          <span className="text-[13px] text-sf-muted line-through">{money(product.compare_at_price)}</span>
        )}
      </div>

      {showGatedPrice && <p className="mt-1.5 text-[12px] text-sf-muted">{published.secondary}</p>}

      {member != null && !research && !hidePrice && (
        <p className="mt-1 text-[12px] font-semibold text-sf-accent">
          {product.fda_status === 'fda_approved'
            ? `From ${money(member)}/mo with insurance`
            : `Member ${money(member)}/mo`}
        </p>
      )}

      {isCompounded(product) && (
        <span className={`mt-3 inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold ${statusChip(product).className}`}>
          {statusChip(product).label}
        </span>
      )}

      {product.dose_options?.length > 0 && (
        <div className="mt-5">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-sf-muted">Strength</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {product.dose_options.map((option) => (
              <button
                key={option.label}
                type="button"
                onClick={() => setDose(option.label)}
                className={`rounded-full border px-3 py-1.5 text-[12px] font-medium transition-colors ${
                  dose === option.label
                    ? 'border-sf-ink bg-sf-ink text-white'
                    : 'border-sf-line text-sf-ink hover:border-sf-ink'
                }`}
              >
                {option.label}
                {!hidePrice && option.price_delta > 0 && (
                  <span className="ml-1 opacity-70">+{money(option.price_delta)}</span>
                )}
              </button>
            ))}
          </div>
        </div>
      )}

      {!research && product.subscription_price != null && (
        <div className="mt-5 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setPurchaseType('one_time')}
            className={`rounded-xl border px-3 py-3 text-left transition-colors ${
              purchaseType === 'one_time' ? 'border-sf-ink bg-sf-paper' : 'border-sf-line'
            }`}
          >
            <span className="block text-[12px] font-semibold">One-time</span>
            <span className="block text-[11px] text-sf-muted">
              {hidePrice ? 'Confirmed before you start' : money(resolveUnitPrice(product, 'one_time', dose))}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setPurchaseType('subscription')}
            className={`rounded-xl border px-3 py-3 text-left transition-colors ${
              purchaseType === 'subscription' ? 'border-sf-ink bg-sf-paper' : 'border-sf-line'
            }`}
          >
            <span className="block text-[12px] font-semibold">
              {rx ? 'Monthly' : 'Subscribe'}
            </span>
            <span className="block text-[11px] text-sf-muted">
              {hidePrice ? 'Confirmed before you start' : money(resolveUnitPrice(product, 'subscription', dose)) + '/mo'}
            </span>
          </button>
        </div>
      )}

      {purchaseType === 'subscription' && !research && (
        <div className="mt-3 flex items-center justify-between rounded-xl bg-sf-paper px-3 py-2.5">
          <div>
            <p className="text-[12px] font-semibold">Ships every</p>
            <p className="text-[11px] text-sf-muted">Cancel anytime</p>
          </div>
          <select
            value={cadence}
            onChange={(e) => setCadence(Number(e.target.value))}
            className="rounded-lg border border-sf-line bg-sf-surface px-2 py-1.5 text-[12px] font-medium"
          >
            {cadences.map((days) => (
              <option key={days} value={days}>{days} days</option>
            ))}
          </select>
        </div>
      )}

      <div className="mt-5 flex items-center gap-3">
        <div className="inline-flex items-center rounded-full border border-sf-line">
          <button
            type="button"
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            disabled={quantity <= 1}
            className="grid h-10 w-10 place-items-center rounded-l-full disabled:opacity-30"
            aria-label="Decrease quantity"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
          <input
            type="number"
            min={1}
            max={limit}
            value={quantity}
            onChange={(e) => {
              const next = Number(e.target.value);
              if (Number.isFinite(next)) setQuantity(Math.max(1, Math.min(limit, Math.round(next) || 1)));
            }}
            className="h-10 w-12 border-x border-sf-line bg-transparent text-center text-[13px] font-semibold outline-none"
            aria-label="Quantity"
          />
          <button
            type="button"
            onClick={() => setQuantity((q) => Math.min(limit, q + 1))}
            disabled={atCeiling || !inStock}
            className="grid h-10 w-10 place-items-center rounded-r-full disabled:opacity-30"
            aria-label="Increase quantity"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>
        <p className="text-[11px] text-sf-muted">Max {limit} per order</p>
      </div>

      {rx && (
        <p className="mt-4 rounded-xl bg-sf-paper px-3 py-2.5 text-[11px] leading-relaxed text-sf-ink/80">
          Prescription items unlock only after a signed-in intake and a licensed provider's approval. Nothing is
          charged before that decision, and a decline is a real outcome.
        </p>
      )}

      {intakeOnly ? (
        <>
          <Link
            to={`/intake/${product.category || 'care'}`}
            className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-sf-ink px-5 py-3.5 text-sm font-semibold text-white transition-opacity hover:opacity-90"
          >
            Start medical intake
          </Link>
          <p className="mt-2.5 text-center text-[11px] leading-relaxed text-sf-muted">
            Payment unlocks only after a licensed provider approves treatment. Until our prescriber
            and exam partners are active in your state, your intake joins the waitlist.
          </p>
        </>
      ) : (
        <>
          <button
            type="button"
            onClick={() => commit(false)}
            disabled={!inStock || needsAck}
            className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-sf-ink px-5 py-3.5 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:bg-sf-line disabled:text-sf-muted"
          >
            {added ? <Check className="h-4 w-4" /> : null}
            {inStock ? (added ? 'Added to basket' : 'Add to basket') : 'Out of stock'}
          </button>

          <button
            type="button"
            onClick={() => commit(true)}
            disabled={!inStock || needsAck}
            className="mt-2 inline-flex w-full items-center justify-center rounded-full border border-sf-ink px-5 py-3 text-sm font-semibold text-sf-ink transition-colors hover:bg-sf-ink hover:text-white disabled:border-sf-line disabled:text-sf-muted"
          >
            Buy now
          </button>
        </>
      )}

      {added && (
        <Link to="/cart" className="mt-3 block text-center text-[12px] font-semibold text-sf-accent underline">
          View basket
        </Link>
      )}

      <div className="mt-5 space-y-2 border-t border-sf-line pt-4 text-[12px] text-sf-muted">
        {research ? (
          <p className="flex items-start gap-2">
            <FlaskConical className="mt-0.5 h-4 w-4 shrink-0 text-sf-accent" />
            {COMPLIANCE.research}
          </p>
        ) : (
          <>
            <p className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-sf-accent" /> Reviewed by US-licensed providers</p>
            {isLabPanel(product)
              ? <p className="flex items-center gap-2"><FlaskConical className="h-4 w-4 text-sf-accent" /> Lab requisition and instructions emailed</p>
              : <p className="flex items-center gap-2"><Truck className="h-4 w-4 text-sf-accent" /> Free shipping over $50</p>}
            {rx && <p className="text-[11px] leading-relaxed">{COMPLIANCE.prescription}</p>}
          </>
        )}
      </div>
    </div>
  );
}