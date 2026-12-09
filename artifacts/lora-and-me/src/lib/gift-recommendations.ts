import type { Product } from "@/data/products";
import {
  getMarketConfig,
  type GiftBudgetId,
  type MarketCode,
  type MarketGiftBudgetTier,
} from "@/config/markets";
import { resolveProductMarketPrice, type ResolvedProductPrice } from "@/config/product-pricing";
import {
  GIFT_PRODUCT_METADATA,
  type GiftOccasion,
  type GiftRecipient,
  type ProductGiftMetadata,
} from "@/config/gift-guide-metadata";
import type { LoraExpression } from "@/components/home/lora-avatar";

export interface GiftRecommendationInput {
  products: readonly Product[];
  marketCode: MarketCode;
  recipient: GiftRecipient | null;
  occasion: GiftOccasion | null;
  budgetId: GiftBudgetId | null;
  maxResults?: number;
}

export interface GiftRecommendationItem {
  product: Product;
  price: ResolvedProductPrice;
  metadata: ProductGiftMetadata | null;
  loraNote: string;
  matchedRecipient: boolean;
  matchedOccasion: boolean;
}

export type GiftRecommendationState =
  | "initial"
  | "exact_match"
  | "general_alternatives"
  | "no_budget_match"
  | "market_unavailable";

export interface GiftRecommendationResult {
  state: GiftRecommendationState;
  items: GiftRecommendationItem[];
  loraExpression: LoraExpression;
  loraMessage: string;
  activeBudget: MarketGiftBudgetTier | null;
  totalMarketEligible: number;
  totalBudgetEligible: number;
}

export function matchesMarketBudget(amount: number, tier: MarketGiftBudgetTier | null): boolean {
  if (!tier || tier.id === "no-preference") return true;
  if (typeof tier.minInclusive === "number" && amount < tier.minInclusive) return false;
  if (typeof tier.minExclusive === "number" && amount <= tier.minExclusive) return false;
  if (typeof tier.maxInclusive === "number" && amount > tier.maxInclusive) return false;
  if (typeof tier.maxExclusive === "number" && amount >= tier.maxExclusive) return false;
  return true;
}

export function computeGiftRecommendations({
  products,
  marketCode,
  recipient,
  occasion,
  budgetId,
  maxResults = 6,
}: GiftRecommendationInput): GiftRecommendationResult {
  const market = getMarketConfig(marketCode);
  const activeBudget =
    budgetId !== null
      ? (market.giftBudgets.tiers.find((tier) => tier.id === budgetId) ?? null)
      : null;

  // 1. First priority: active market availability and confirmed market prices.
  const marketEligible = products
    .map((product) => ({
      product,
      price: resolveProductMarketPrice(product.id, marketCode),
      metadata: GIFT_PRODUCT_METADATA[product.id] ?? null,
    }))
    .filter((entry) => entry.price.available && entry.price.status === "confirmed" && entry.price.amount !== null);

  if (marketEligible.length === 0) {
    return {
      state: "market_unavailable",
      items: [],
      loraExpression: "thinking",
      loraMessage: `${market.displayName} pricing and availability aren't confirmed just yet. Switch to Malaysia or Singapore to browse available pieces.`,
      activeBudget,
      totalMarketEligible: 0,
      totalBudgetEligible: 0,
    };
  }

  // 2. Strictly enforce selected budget on effective displayed market selling price.
  const budgetEligible = marketEligible.filter((entry) =>
    matchesMarketBudget(entry.price.amount as number, activeBudget),
  );

  if (budgetEligible.length === 0) {
    return {
      state: "no_budget_match",
      items: [],
      loraExpression: "thinking",
      loraMessage: "Nothing quite fits this budget just yet. Shall we try a different range?",
      activeBudget,
      totalMarketEligible: marketEligible.length,
      totalBudgetEligible: 0,
    };
  }

  const hasSelection = recipient !== null || occasion !== null || activeBudget !== null;
  const shoppingForSomeoneElse = recipient !== null && recipient !== "Myself";

  // 3. Rank by recipient suitability, occasion suitability, and verified sizing practicality.
  const ranked = budgetEligible
    .map((entry) => {
      const meta = entry.metadata;
      const matchedRecipient = recipient !== null && Boolean(meta?.recipients.includes(recipient));
      const matchedOccasion = occasion !== null && Boolean(meta?.occasions.includes(occasion));

      let score = 0;
      if (matchedRecipient) score += 4;
      if (matchedOccasion) score += 4;

      if (shoppingForSomeoneElse && meta) {
        if (meta.sizingRequirement === "none") score += 2;
        else if (meta.sizingRequirement === "adjustable") score += 1;
      }

      if (meta?.defaultEdit) score += 1;

      return {
        product: entry.product,
        price: entry.price,
        metadata: meta,
        loraNote: meta?.loraNote ?? entry.product.note,
        matchedRecipient,
        matchedOccasion,
        score,
      };
    })
    .sort((a, b) => {
      if (!hasSelection) {
        const aDefault = a.metadata?.defaultEdit ? 1 : 0;
        const bDefault = b.metadata?.defaultEdit ? 1 : 0;
        if (bDefault !== aDefault) return bDefault - aDefault;
      }
      if (b.score !== a.score) return b.score - a.score;
      return a.product.id.localeCompare(b.product.id);
    });

  const items: GiftRecommendationItem[] = ranked.slice(0, maxResults).map(({ score: _score, ...item }) => item);

  if (!hasSelection) {
    return {
      state: "initial",
      items,
      loraExpression: "welcome",
      loraMessage: "Here are a few of my favourites to get you started.",
      activeBudget,
      totalMarketEligible: marketEligible.length,
      totalBudgetEligible: budgetEligible.length,
    };
  }

  const hasPreferenceFilter = recipient !== null || occasion !== null;
  const anyPreferenceMatched = items.some((item) => item.matchedRecipient || item.matchedOccasion);

  if (hasPreferenceFilter && !anyPreferenceMatched) {
    return {
      state: "general_alternatives",
      items,
      loraExpression: "idea",
      loraMessage: "Here are a few other lovely pieces within your budget.",
      activeBudget,
      totalMarketEligible: marketEligible.length,
      totalBudgetEligible: budgetEligible.length,
    };
  }

  return {
    state: "exact_match",
    items,
    loraExpression: "idea",
    loraMessage: "I've found a few pieces that might feel just right.",
    activeBudget,
    totalMarketEligible: marketEligible.length,
    totalBudgetEligible: budgetEligible.length,
  };
}
