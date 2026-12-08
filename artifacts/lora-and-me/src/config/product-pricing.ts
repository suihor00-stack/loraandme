import { formatMarketAmount, getMarketConfig, type MarketCode } from "@/config/markets";

export type PriceStatus = "confirmed" | "unconfirmed" | "unavailable";

export interface MarketPriceEntry {
  /**
   * Confirmed independent retail price for this market.
   * Keep `null` when a market price has not yet been confirmed — never use live FX conversion.
   */
  amount: number | null;
  status: "confirmed" | "unconfirmed";
  available: boolean;
  /** Optional development-only sample price. Never exposed as a confirmed live retail price. */
  devSampleAmount?: number;
}

export type ProductMarketPriceMap = Record<MarketCode, MarketPriceEntry>;

export interface ResolvedProductPrice {
  productId: string;
  market: MarketCode;
  amount: number | null;
  status: PriceStatus;
  available: boolean;
  /** Customer-facing formatted price string (or clear status label if unconfirmed/unavailable). */
  formatted: string;
  /** True only when product is available and has a confirmed retail price in this market. */
  canCheckout: boolean;
}

const confirmed = (amount: number): MarketPriceEntry => ({
  amount,
  status: "confirmed",
  available: true,
});

const unconfirmedUsd = (): MarketPriceEntry => ({
  amount: null,
  status: "unconfirmed",
  available: true,
});

/**
 * Independent per-market product pricing configuration.
 *
 * - MY (MYR) and SG (SGD) preserve all existing approved retail prices verbatim.
 * - INTL (USD) entries are explicitly marked `unconfirmed` (`amount: null`) until
 *   final USD retail prices are assigned. To activate an independent USD price for
 *   any piece, replace `unconfirmedUsd()` with `confirmed(<amount>)`.
 */
export const PRODUCT_MARKET_PRICING: Record<string, ProductMarketPriceMap> = {
  "little-heart": { MY: confirmed(49), SG: confirmed(15), INTL: unconfirmedUsd() },
  "pearl-drop": { MY: confirmed(39), SG: confirmed(12), INTL: unconfirmedUsd() },
  "stack-trio": { MY: confirmed(45), SG: confirmed(14), INTL: unconfirmedUsd() },
  "starry-bracelet": { MY: confirmed(35), SG: confirmed(11), INTL: unconfirmedUsd() },
  "huggie-hoops": { MY: confirmed(29), SG: confirmed(9), INTL: unconfirmedUsd() },
  "layer-set": { MY: confirmed(69), SG: confirmed(21), INTL: unconfirmedUsd() },
  "pearl-ring": { MY: confirmed(32), SG: confirmed(10), INTL: unconfirmedUsd() },
  "name-bar": { MY: confirmed(55), SG: confirmed(17), INTL: unconfirmedUsd() },
  "sparkle-studs": { MY: confirmed(19), SG: confirmed(6), INTL: unconfirmedUsd() },
  "pearl-bracelet": { MY: confirmed(42), SG: confirmed(13), INTL: unconfirmedUsd() },
  "dome-ring": { MY: confirmed(38), SG: confirmed(12), INTL: unconfirmedUsd() },
  "charm-bundle": { MY: confirmed(89), SG: confirmed(27), INTL: unconfirmedUsd() },
};

export function resolveProductMarketPrice(productId: string, marketCode: MarketCode): ResolvedProductPrice {
  const market = getMarketConfig(marketCode);
  const productPricing = PRODUCT_MARKET_PRICING[productId];
  const entry = productPricing?.[marketCode];

  if (!market.availability.catalogAvailable || !entry || !entry.available) {
    return {
      productId,
      market: marketCode,
      amount: null,
      status: "unavailable",
      available: false,
      formatted: `Unavailable in ${market.displayName}`,
      canCheckout: false,
    };
  }

  if (entry.status === "confirmed" && typeof entry.amount === "number" && Number.isFinite(entry.amount)) {
    return {
      productId,
      market: marketCode,
      amount: entry.amount,
      status: "confirmed",
      available: true,
      formatted: formatMarketAmount(entry.amount, market),
      canCheckout: true,
    };
  }

  return {
    productId,
    market: marketCode,
    amount: null,
    status: "unconfirmed",
    available: true,
    formatted: `${market.currency} price TBC`,
    canCheckout: false,
  };
}
