import { describe, it, expect } from "vitest";
import {
  resolveTierPrice,
  calculateWorstCaseTotal,
  calculateVerifiedSavings,
  type PriceTier,
} from "./pricing";

const COOKING_OIL_TIERS: PriceTier[] = [
  { minQty: 1, maxQty: 9, unitPrice: 2750 },
  { minQty: 10, maxQty: 19, unitPrice: 2650 },
  { minQty: 20, maxQty: 29, unitPrice: 2550 },
  { minQty: 30, maxQty: null, unitPrice: 2450 },
];

describe("lib/pricing", () => {
  it("resolves tier boundaries accurately (9->10, 19->20, 29->30)", () => {
    const at9 = resolveTierPrice(COOKING_OIL_TIERS, 9, 2800, "OPEN");
    expect(at9.currentUnitPrice).toBe(2750);
    expect(at9.unitsToNextTier).toBe(1);
    expect(at9.nextTier?.unitPrice).toBe(2650);
    expect(at9.priceState).toBe("PROVISIONAL");

    const at10 = resolveTierPrice(COOKING_OIL_TIERS, 10, 2800, "OPEN");
    expect(at10.currentUnitPrice).toBe(2650);
    expect(at10.unitsToNextTier).toBe(10);

    const at19 = resolveTierPrice(COOKING_OIL_TIERS, 19, 2800, "OPEN");
    expect(at19.currentUnitPrice).toBe(2650);
    expect(at19.unitsToNextTier).toBe(1);

    const at20 = resolveTierPrice(COOKING_OIL_TIERS, 20, 2800, "OPEN");
    expect(at20.currentUnitPrice).toBe(2550);
    expect(at20.unitsToNextTier).toBe(10);

    const at29 = resolveTierPrice(COOKING_OIL_TIERS, 29, 2800, "OPEN");
    expect(at29.currentUnitPrice).toBe(2550);
    expect(at29.unitsToNextTier).toBe(1);

    const at30 = resolveTierPrice(COOKING_OIL_TIERS, 30, 2800, "LOCKED");
    expect(at30.currentUnitPrice).toBe(2450);
    expect(at30.unitsToNextTier).toBe(0);
    expect(at30.nextTier).toBeNull();
    expect(at30.priceState).toBe("LOCKED");
  });

  it("calculates worst-case payable amount", () => {
    expect(calculateWorstCaseTotal(2650, 3)).toBe(7950);
    expect(calculateWorstCaseTotal(2650, 0)).toBe(0);
  });

  it("enforces verified savings exclusions", () => {
    expect(calculateVerifiedSavings(2800, 2450, 2, "COMPLETED", true)).toBe(700);
    expect(calculateVerifiedSavings(2800, 2450, 2, "GROUP_FORMING", false)).toBe(0);
    expect(calculateVerifiedSavings(2800, 2450, 2, "CANCELLED", false)).toBe(0);
    expect(calculateVerifiedSavings(2800, 2450, 2, "COMPLETED", false)).toBe(0);
  });
});
