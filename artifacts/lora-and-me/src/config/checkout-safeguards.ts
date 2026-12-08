import { getMarketConfig, mapCountryCodeToMarket, type MarketCode } from "@/config/markets";
import type { ResolvedProductPrice } from "@/config/product-pricing";

export interface CartCheckoutLine {
  id: string;
  name: string;
  qty: number;
  pricing: ResolvedProductPrice;
}

export interface CheckoutSafeguardEvaluation {
  allowed: boolean;
  reason:
    | "empty_cart"
    | "international_launch_restricted"
    | "preview_only"
    | "payment_gateway_disabled"
    | "payment_currency_unconfirmed"
    | "unavailable_items"
    | "unconfirmed_prices"
    | "shipping_market_mismatch"
    | "ready_for_server_validation";
  customerMessage: string;
  unavailableItems: string[];
  unpricedItems: string[];
  requiresMarketConfirmation: boolean;
  recommendedMarket: MarketCode | null;
  /** Always true: live payment processing must revalidate totals on the server. */
  requiresServerRevalidation: true;
}

/**
 * Evaluates checkout eligibility and safeguards for a cart in the selected market.
 * Preserves preview/launch restrictions and blocks checkout on unconfirmed prices,
 * unavailable items, disabled payment gateways, or shipping-country mismatches.
 */
export function evaluateCartCheckout({
  marketCode,
  lines,
  shippingCountryCode,
}: {
  marketCode: MarketCode;
  lines: readonly CartCheckoutLine[];
  shippingCountryCode?: string | null;
}): CheckoutSafeguardEvaluation {
  const market = getMarketConfig(marketCode);
  const unavailableItems = lines.filter((line) => line.pricing.status === "unavailable").map((line) => line.name);
  const unpricedItems = lines.filter((line) => line.pricing.status === "unconfirmed").map((line) => line.name);

  if (lines.length === 0) {
    return {
      allowed: false,
      reason: "empty_cart",
      customerMessage: "Your cart is empty.",
      unavailableItems,
      unpricedItems,
      requiresMarketConfirmation: false,
      recommendedMarket: null,
      requiresServerRevalidation: true,
    };
  }

  if (market.checkout.reason === "international_launch_restricted") {
    return {
      allowed: false,
      reason: "international_launch_restricted",
      customerMessage: market.checkout.customerMessage,
      unavailableItems,
      unpricedItems,
      requiresMarketConfirmation: false,
      recommendedMarket: null,
      requiresServerRevalidation: true,
    };
  }

  if (shippingCountryCode) {
    const normalizedCountry = shippingCountryCode.trim().toUpperCase();
    if (normalizedCountry && !market.supportedCountryCodes.includes(normalizedCountry)) {
      const recommendedMarket = mapCountryCodeToMarket(normalizedCountry);
      return {
        allowed: false,
        reason: "shipping_market_mismatch",
        customerMessage: `Your shipping destination (${normalizedCountry}) does not match the selected ${market.displayName} market. Please confirm switching markets before checkout.`,
        unavailableItems,
        unpricedItems,
        requiresMarketConfirmation: true,
        recommendedMarket,
        requiresServerRevalidation: true,
      };
    }
  }

  if (unavailableItems.length > 0) {
    return {
      allowed: false,
      reason: "unavailable_items",
      customerMessage: `Some items in your bag are not available in ${market.displayName}.`,
      unavailableItems,
      unpricedItems,
      requiresMarketConfirmation: false,
      recommendedMarket: null,
      requiresServerRevalidation: true,
    };
  }

  if (unpricedItems.length > 0) {
    return {
      allowed: false,
      reason: "unconfirmed_prices",
      customerMessage: `${market.currency} pricing is not yet confirmed for all items in your bag.`,
      unavailableItems,
      unpricedItems,
      requiresMarketConfirmation: false,
      recommendedMarket: null,
      requiresServerRevalidation: true,
    };
  }

  if (!market.checkout.enabled) {
    return {
      allowed: false,
      reason: "preview_only",
      customerMessage: market.checkout.customerMessage,
      unavailableItems,
      unpricedItems,
      requiresMarketConfirmation: false,
      recommendedMarket: null,
      requiresServerRevalidation: true,
    };
  }

  if (!market.payments.gatewayEnabled) {
    return {
      allowed: false,
      reason: "payment_gateway_disabled",
      customerMessage: "Online checkout is not active yet.",
      unavailableItems,
      unpricedItems,
      requiresMarketConfirmation: false,
      recommendedMarket: null,
      requiresServerRevalidation: true,
    };
  }

  if (!market.payments.paymentCurrency) {
    return {
      allowed: false,
      reason: "payment_currency_unconfirmed",
      customerMessage: "Payment currency is not yet configured for this market.",
      unavailableItems,
      unpricedItems,
      requiresMarketConfirmation: false,
      recommendedMarket: null,
      requiresServerRevalidation: true,
    };
  }

  return {
    allowed: true,
    reason: "ready_for_server_validation",
    customerMessage: "",
    unavailableItems,
    unpricedItems,
    requiresMarketConfirmation: false,
    recommendedMarket: null,
    requiresServerRevalidation: true,
  };
}
