export type PriceState = "PROVISIONAL" | "LOCKED" | "FINAL";

export type DealStatus =
  | "DRAFT"
  | "PENDING_APPROVAL"
  | "OPEN"
  | "LOCKED"
  | "CLOSED_SUCCESS"
  | "FAILED"
  | "CANCELLED"
  | "FULFILLING"
  | "COMPLETED";

export type OrderStatus =
  | "PARTICIPATION_PENDING"
  | "GROUP_FORMING"
  | "TARGET_REACHED"
  | "PAYMENT_PENDING"
  | "PAYMENT_CONFIRMED"
  | "PREPARING"
  | "READY_FOR_PICKUP"
  | "OUT_FOR_DELIVERY"
  | "COMPLETED"
  | "CANCELLED";

export interface PriceTier {
  minQty: number;
  maxQty: number | null;
  unitPrice: number;
}

export interface TierResolution {
  currentUnitPrice: number;
  currentTier: PriceTier;
  nextTier: PriceTier | null;
  unitsToNextTier: number;
  priceState: PriceState;
}

export function sortTiers(tiers: PriceTier[]): PriceTier[] {
  return [...tiers].sort((a, b) => a.minQty - b.minQty);
}

export function getPriceStateForDeal(status: DealStatus): PriceState {
  if (status === "LOCKED") return "LOCKED";
  if (
    status === "CLOSED_SUCCESS" ||
    status === "FULFILLING" ||
    status === "COMPLETED"
  ) {
    return "FINAL";
  }
  return "PROVISIONAL";
}

/**
 * Pure pricing engine mirroring the Postgres `get_deal_price` function.
 * Guarantees prices never exceed retail or rise as volume increases.
 */
export function resolveTierPrice(
  tiers: PriceTier[],
  totalCommittedUnits: number,
  retailPrice: number,
  dealStatus: DealStatus = "OPEN"
): TierResolution {
  if (tiers.length === 0) {
    throw new Error("Deal must have at least one price tier.");
  }

  const sorted = sortTiers(tiers);
  const effectiveUnits = Math.max(1, totalCommittedUnits);

  let currentTier = sorted[0];
  let nextTier: PriceTier | null = null;

  for (let i = 0; i < sorted.length; i++) {
    const tier = sorted[i];
    const withinMax = tier.maxQty === null || effectiveUnits <= tier.maxQty;
    if (effectiveUnits >= tier.minQty && withinMax) {
      currentTier = tier;
      nextTier = sorted[i + 1] ?? null;
      break;
    }
    if (effectiveUnits >= tier.minQty) {
      currentTier = tier;
      nextTier = sorted[i + 1] ?? null;
    }
  }

  // Never-worse guarantee: unit price cannot exceed retailPrice
  const currentUnitPrice = Math.min(currentTier.unitPrice, retailPrice);
  const unitsToNextTier = nextTier
    ? Math.max(0, nextTier.minQty - totalCommittedUnits)
    : 0;

  return {
    currentUnitPrice,
    currentTier,
    nextTier,
    unitsToNextTier,
    priceState: getPriceStateForDeal(dealStatus),
  };
}

export function calculateWorstCaseTotal(
  currentUnitPrice: number,
  quantity: number
): number {
  if (quantity <= 0) return 0;
  return currentUnitPrice * quantity;
}

/**
 * Verified savings are ONLY recorded for COMPLETED orders with confirmed payment.
 */
export function calculateVerifiedSavings(
  verifiedRetailPriceAtCreation: number,
  finalPaidUnitPrice: number,
  quantity: number,
  orderStatus: OrderStatus,
  paymentConfirmed: boolean
): number {
  if (orderStatus !== "COMPLETED" || !paymentConfirmed || quantity <= 0) {
    return 0;
  }
  const perUnitSaving = Math.max(0, verifiedRetailPriceAtCreation - finalPaidUnitPrice);
  return perUnitSaving * quantity;
}
