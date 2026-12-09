export type MarketCode = "MY" | "SG" | "INTL";
export type Region = MarketCode;
export type CurrencyCode = "MYR" | "SGD" | "USD";

export interface MarketShippingConfig {
  destinations: readonly string[];
  flatFee: number | null;
  freeShippingThreshold: number | null;
  estimatedDeliveryDays: string | null;
  statusNote: string | null;
}

export interface MarketPaymentConfig {
  /** Currency shown in the storefront UI. */
  displayCurrency: CurrencyCode;
  /** Currency charged by the payment provider (kept separate from display currency). */
  paymentCurrency: CurrencyCode | null;
  /** Currency settled to the merchant bank account. */
  settlementCurrency: CurrencyCode | null;
  supportedMethods: readonly string[];
  gatewayEnabled: boolean;
}

export interface MarketTaxConfig {
  mode: "unconfirmed" | "inclusive" | "exclusive";
  note: string | null;
}

export interface MarketPromotionConfig {
  enabled: boolean;
  activeCodes: readonly string[];
}

export interface MarketCheckoutConfig {
  enabled: boolean;
  reason: "preview_only" | "international_launch_restricted" | "ready";
  customerMessage: string;
}

export type GiftBudgetId = "under-100" | "100-200" | "above-200" | "no-preference";

export interface MarketGiftBudgetTier {
  id: GiftBudgetId;
  label: string;
  /** Inclusive lower bound in the market's currency (amount >= minInclusive). */
  minInclusive?: number;
  /** Exclusive lower bound in the market's currency (amount > minExclusive). */
  minExclusive?: number;
  /** Inclusive upper bound in the market's currency (amount <= maxInclusive). */
  maxInclusive?: number;
  /** Exclusive upper bound in the market's currency (amount < maxExclusive). */
  maxExclusive?: number;
}

export interface MarketGiftBudgetConfig {
  configured: boolean;
  tiers: readonly MarketGiftBudgetTier[];
  unconfiguredNote: string | null;
}

export interface MarketConfig {
  code: MarketCode;
  displayName: string;
  currency: CurrencyCode;
  currencySymbol: string;
  dropdownDetail: string;
  mobileLabel: string;
  /** Explicit ISO 3166-1 alpha-2 country codes eligible for shipping/checkout in this market. */
  supportedCountryCodes: readonly string[];
  pricing: {
    priceSource: "confirmed" | "unconfirmed";
    allowSamplePreviewPrices: boolean;
  };
  availability: {
    catalogAvailable: boolean;
    defaultProductAvailable: boolean;
  };
  giftBudgets: MarketGiftBudgetConfig;
  shipping: MarketShippingConfig;
  payments: MarketPaymentConfig;
  taxesAndDuties: MarketTaxConfig;
  promotions: MarketPromotionConfig;
  checkout: MarketCheckoutConfig;
}

export const DEFAULT_MARKET: MarketCode = "MY";

/**
 * Central market configuration for Lora & Me.
 * Update market-level policies, shipping destinations, payment currencies,
 * promotions, and checkout readiness here without changing header or product UI.
 */
export const MARKETS: Record<MarketCode, MarketConfig> = {
  MY: {
    code: "MY",
    displayName: "Malaysia",
    currency: "MYR",
    currencySymbol: "RM",
    dropdownDetail: "MYR · RM",
    mobileLabel: "Malaysia (MYR)",
    supportedCountryCodes: ["MY"],
    pricing: {
      priceSource: "confirmed",
      allowSamplePreviewPrices: false,
    },
    availability: {
      catalogAvailable: true,
      defaultProductAvailable: true,
    },
    giftBudgets: {
      configured: true,
      tiers: [
        { id: "under-100", label: "Under RM100", maxExclusive: 100 },
        { id: "100-200", label: "RM100–200", minInclusive: 100, maxInclusive: 200 },
        { id: "above-200", label: "Above RM200", minExclusive: 200 },
        { id: "no-preference", label: "No preference" },
      ],
      unconfiguredNote: null,
    },
    shipping: {
      destinations: ["MY"],
      flatFee: null,
      freeShippingThreshold: null,
      estimatedDeliveryDays: null,
      statusNote: "Final Malaysia shipping rates and timelines pending confirmation.",
    },
    payments: {
      displayCurrency: "MYR",
      paymentCurrency: null,
      settlementCurrency: null,
      supportedMethods: [],
      gatewayEnabled: false,
    },
    taxesAndDuties: {
      mode: "unconfirmed",
      note: null,
    },
    promotions: {
      enabled: false,
      activeCodes: [],
    },
    checkout: {
      enabled: false,
      reason: "preview_only",
      customerMessage: "Checkout is not available in this preview.",
    },
  },
  SG: {
    code: "SG",
    displayName: "Singapore",
    currency: "SGD",
    currencySymbol: "S$",
    dropdownDetail: "SGD · S$",
    mobileLabel: "Singapore (SGD)",
    supportedCountryCodes: ["SG"],
    pricing: {
      priceSource: "confirmed",
      allowSamplePreviewPrices: false,
    },
    availability: {
      catalogAvailable: true,
      defaultProductAvailable: true,
    },
    giftBudgets: {
      configured: false,
      tiers: [{ id: "no-preference", label: "No preference" }],
      unconfiguredNote:
        "Singapore (SGD) budget ranges aren't configured yet — you can still browse all eligible pieces in S$.",
    },
    shipping: {
      destinations: ["SG"],
      flatFee: null,
      freeShippingThreshold: null,
      estimatedDeliveryDays: null,
      statusNote: "Final Singapore shipping rates and timelines pending confirmation.",
    },
    payments: {
      displayCurrency: "SGD",
      paymentCurrency: null,
      settlementCurrency: null,
      supportedMethods: [],
      gatewayEnabled: false,
    },
    taxesAndDuties: {
      mode: "unconfirmed",
      note: null,
    },
    promotions: {
      enabled: false,
      activeCodes: [],
    },
    checkout: {
      enabled: false,
      reason: "preview_only",
      customerMessage: "Checkout is not available in this preview.",
    },
  },
  INTL: {
    code: "INTL",
    displayName: "International",
    currency: "USD",
    currencySymbol: "US$",
    dropdownDetail: "USD · US$",
    mobileLabel: "International (USD)",
    supportedCountryCodes: [],
    pricing: {
      priceSource: "unconfirmed",
      allowSamplePreviewPrices: false,
    },
    availability: {
      catalogAvailable: true,
      defaultProductAvailable: true,
    },
    giftBudgets: {
      configured: false,
      tiers: [{ id: "no-preference", label: "No preference" }],
      unconfiguredNote:
        "International (USD) pricing and budget ranges aren't available just yet.",
    },
    shipping: {
      destinations: [],
      flatFee: null,
      freeShippingThreshold: null,
      estimatedDeliveryDays: null,
      statusNote: "International delivery isn't available just yet.",
    },
    payments: {
      displayCurrency: "USD",
      paymentCurrency: null,
      settlementCurrency: null,
      supportedMethods: [],
      gatewayEnabled: false,
    },
    taxesAndDuties: {
      mode: "unconfirmed",
      note: null,
    },
    promotions: {
      enabled: false,
      activeCodes: [],
    },
    checkout: {
      enabled: false,
      reason: "international_launch_restricted",
      customerMessage: "International delivery isn't available just yet.",
    },
  },
};

export const MARKET_LIST: readonly MarketConfig[] = [MARKETS.MY, MARKETS.SG, MARKETS.INTL];

export function isMarketCode(value: unknown): value is MarketCode {
  return value === "MY" || value === "SG" || value === "INTL";
}

export function getMarketConfig(code: MarketCode): MarketConfig {
  return MARKETS[code] ?? MARKETS[DEFAULT_MARKET];
}

/**
 * Formats an amount using the selected market's exact currency symbol and 2-decimal rounding.
 * Examples: RM139.00, S$45.00, US$39.00.
 */
export function formatMarketAmount(amount: number, market: MarketConfig): string {
  const rounded = Math.round((Number.isFinite(amount) ? amount : 0) * 100) / 100;
  return `${market.currencySymbol}${rounded.toFixed(2)}`;
}

/**
 * Maps an ISO 3166-1 alpha-2 country code to a Lora & Me market.
 * - MY -> MY
 * - SG -> SG
 * - Any other valid 2-letter country code -> INTL
 * - Missing/invalid -> MY fallback
 */
export function mapCountryCodeToMarket(countryCode: string | null | undefined): MarketCode {
  if (!countryCode || typeof countryCode !== "string") return DEFAULT_MARKET;
  const normalized = countryCode.trim().toUpperCase();
  if (!/^[A-Z]{2}$/.test(normalized) || normalized === "XX" || normalized === "ZZ" || normalized === "T1") {
    return DEFAULT_MARKET;
  }
  if (normalized === "MY") return "MY";
  if (normalized === "SG") return "SG";
  return "INTL";
}
