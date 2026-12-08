export const FREE_SHIPPING_THRESHOLD = 75;
export const STANDARD_SHIPPING_FEE = 7.99;

export interface PromoRule {
  code: string;
  percentOff: number;
  minSubtotal: number;
  label: string;
}

export const PROMO_CODES: Record<string, PromoRule> = {
  WELCOME10: {
    code: "WELCOME10",
    percentOff: 10,
    minSubtotal: 0,
    label: "10% off your order",
  },
  FESTIVE20: {
    code: "FESTIVE20",
    percentOff: 20,
    minSubtotal: 100,
    label: "20% off orders $100+",
  },
};

export function validatePromoCode(
  rawCode: string | undefined | null,
  subtotal: number
): { valid: boolean; rule?: PromoRule; error?: string } {
  const code = (rawCode ?? "").trim().toUpperCase();
  if (!code) return { valid: false };

  const rule = PROMO_CODES[code];
  if (!rule) {
    return { valid: false, error: `Promo code "${code}" is not valid.` };
  }

  if (subtotal < rule.minSubtotal) {
    return {
      valid: false,
      error: `${rule.code} requires a minimum subtotal of $${rule.minSubtotal.toFixed(2)}.`,
    };
  }

  return { valid: true, rule };
}

export function calculateShippingFee(subtotalAfterDiscount: number): number {
  if (subtotalAfterDiscount <= 0) return 0;
  return subtotalAfterDiscount >= FREE_SHIPPING_THRESHOLD
    ? 0
    : STANDARD_SHIPPING_FEE;
}

export function calculateOrderTotals(
  subtotal: number,
  rawPromoCode?: string | null
): {
  subtotal: number;
  discountAmount: number;
  appliedPromo: string | null;
  promoError?: string;
  shippingFee: number;
  total: number;
} {
  const cleanSubtotal = Number(Math.max(0, subtotal).toFixed(2));
  const promoCheck = validatePromoCode(rawPromoCode, cleanSubtotal);

  const discountAmount =
    promoCheck.valid && promoCheck.rule
      ? Number(((cleanSubtotal * promoCheck.rule.percentOff) / 100).toFixed(2))
      : 0;

  const discountedSubtotal = Math.max(0, cleanSubtotal - discountAmount);
  const shippingFee = calculateShippingFee(discountedSubtotal);
  const total = Number((discountedSubtotal + shippingFee).toFixed(2));

  return {
    subtotal: cleanSubtotal,
    discountAmount,
    appliedPromo: promoCheck.valid && promoCheck.rule ? promoCheck.rule.code : null,
    promoError: promoCheck.error,
    shippingFee,
    total,
  };
}
