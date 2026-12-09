import type { GiftBudgetId, MarketCode } from "../config/markets";
import type { GiftOccasion, GiftRecipient } from "../config/gift-guide-metadata";

const VALID_RECIPIENTS: ReadonlySet<string> = new Set<GiftRecipient>([
  "Myself",
  "My bestie",
  "My partner",
  "My family",
  "Someone else",
]);

const VALID_OCCASIONS: ReadonlySet<string> = new Set<GiftOccasion>([
  "Birthday",
  "Anniversary",
  "A little celebration",
  "A thank you",
  "No occasion. Just because.",
]);

export type ProductNavSource =
  | "gift-guide"
  | "collection"
  | "loras-picks"
  | "drawer"
  | "search";

export interface ProductNavContextInput {
  source: ProductNavSource;
  returnTo?: string;
}

export interface ResolvedProductBackNav {
  source: ProductNavSource;
  label: string;
  returnTo: string;
}

interface StoredProductNavContext {
  source: ProductNavSource;
  returnTo: string;
  productId: string;
}

export interface GiftGuideSnapshot {
  recipient: GiftRecipient | null;
  occasion: GiftOccasion | null;
  budget: GiftBudgetId | null;
  market: MarketCode;
  scrollY: number;
  shouldRestoreScroll: boolean;
}

export type ShopSortOption = "featured" | "price-asc" | "price-desc";

export interface ShopStateSnapshot {
  category: string;
  priceRange: string | null;
  materials: string[];
  sort: ShopSortOption;
  query: string;
  market: MarketCode;
  scrollY: number;
  shouldRestoreScroll: boolean;
}

export interface HomeDrawerSnapshot {
  selectedProductId: string | null;
  scrollY: number;
  shouldRestore: boolean;
}

export interface HomeChatSnapshot {
  choice: string | null;
  scrollY: number;
  shouldRestore: boolean;
}

const PRODUCT_NAV_STORAGE_KEY = "lora-me:product-nav-context";
const GIFT_GUIDE_SNAPSHOT_KEY = "lora-me:gift-guide-snapshot";
const SHOP_SNAPSHOT_KEY = "lora-me:shop-state-snapshot";
const HOME_DRAWER_SNAPSHOT_KEY = "lora-me:home-drawer-snapshot";
const HOME_CHAT_SNAPSHOT_KEY = "lora-me:home-chat-snapshot";

const ALLOWED_STATIC_PATHS = new Set(["/", "/shop", "/gift-guide"]);

const SOURCE_DEFAULTS: Record<ProductNavSource, { label: string; returnTo: string }> = {
  "gift-guide": {
    label: "Back to gift guide",
    returnTo: "/gift-guide",
  },
  collection: {
    label: "Back to the collection",
    returnTo: "/shop",
  },
  "loras-picks": {
    label: "Back to Lora's picks",
    returnTo: "/#loras-picks",
  },
  drawer: {
    label: "Back to my drawer",
    returnTo: "/#drawer",
  },
  search: {
    label: "Back to search results",
    returnTo: "/shop",
  },
};

export function isValidProductNavSource(value: unknown): value is ProductNavSource {
  return typeof value === "string" && value in SOURCE_DEFAULTS;
}

/**
 * Validates that a candidate return destination is a safe internal application route
 * (never an external URL, protocol-relative URL, javascript: URI, or unknown path).
 */
export function isSafeInternalRoute(value: unknown): value is string {
  if (typeof value !== "string") return false;
  const trimmed = value.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//")) return false;
  if (/[\r\n]/.test(trimmed)) return false;

  try {
    const parsed = new URL(trimmed, "https://lora-and-me.local");
    if (parsed.origin !== "https://lora-and-me.local") return false;
    const pathname = parsed.pathname;
    if (ALLOWED_STATIC_PATHS.has(pathname)) return true;
    if (pathname.startsWith("/products/") && pathname.length > "/products/".length) {
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

export function resolveProductBackNav(
  candidate: { source?: unknown; returnTo?: unknown } | null | undefined,
): ResolvedProductBackNav {
  if (!candidate || !isValidProductNavSource(candidate.source)) {
    return {
      source: "collection",
      label: SOURCE_DEFAULTS.collection.label,
      returnTo: SOURCE_DEFAULTS.collection.returnTo,
    };
  }

  const defaults = SOURCE_DEFAULTS[candidate.source];
  const safeReturnTo = isSafeInternalRoute(candidate.returnTo)
    ? candidate.returnTo.trim()
    : defaults.returnTo;

  return {
    source: candidate.source,
    label: defaults.label,
    returnTo: safeReturnTo,
  };
}

export function createProductLinkState(input: ProductNavContextInput): {
  productNav: ResolvedProductBackNav;
} {
  return {
    productNav: resolveProductBackNav(input),
  };
}

export function saveProductNavContext(productId: string, input: ProductNavContextInput): void {
  if (typeof window === "undefined") return;
  const resolved = resolveProductBackNav(input);
  const payload: StoredProductNavContext = {
    source: resolved.source,
    returnTo: resolved.returnTo,
    productId,
  };
  try {
    window.sessionStorage.setItem(PRODUCT_NAV_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Session storage unavailable; router history state still carries navigation context.
  }
}

export function readProductNavContext(productId: string): ResolvedProductBackNav {
  if (typeof window === "undefined") {
    return resolveProductBackNav(null);
  }

  // 1. Prefer history.state attached to this exact navigation entry (survives refresh & browser Back).
  const historyState = window.history.state as { productNav?: unknown } | null;
  if (historyState && typeof historyState === "object" && historyState.productNav) {
    const candidate = historyState.productNav as { source?: unknown; returnTo?: unknown };
    if (isValidProductNavSource(candidate.source)) {
      return resolveProductBackNav(candidate);
    }
  }

  // 2. Fallback to sessionStorage only when it matches this exact product ID.
  try {
    const raw = window.sessionStorage.getItem(PRODUCT_NAV_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<StoredProductNavContext>;
      if (parsed.productId === productId && isValidProductNavSource(parsed.source)) {
        return resolveProductBackNav(parsed);
      }
    }
  } catch {
    // Ignore malformed storage and fall back safely.
  }

  return resolveProductBackNav(null);
}

const VALID_BUDGET_IDS: ReadonlySet<string> = new Set([
  "under-100",
  "100-200",
  "above-200",
  "no-preference",
]);

const VALID_MARKETS: ReadonlySet<string> = new Set(["MY", "SG", "INTL"]);

export function saveGiftGuideSnapshot(snapshot: GiftGuideSnapshot): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(GIFT_GUIDE_SNAPSHOT_KEY, JSON.stringify(snapshot));
  } catch {
    // Ignore storage failures in restricted browsing contexts.
  }
}

export function readGiftGuideSnapshot(): GiftGuideSnapshot | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(GIFT_GUIDE_SNAPSHOT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (!parsed || typeof parsed !== "object") return null;

    const recipient =
      typeof parsed.recipient === "string" && VALID_RECIPIENTS.has(parsed.recipient)
        ? (parsed.recipient as GiftRecipient)
        : null;

    const occasion =
      typeof parsed.occasion === "string" && VALID_OCCASIONS.has(parsed.occasion)
        ? (parsed.occasion as GiftOccasion)
        : null;

    const budget =
      typeof parsed.budget === "string" && VALID_BUDGET_IDS.has(parsed.budget)
        ? (parsed.budget as GiftBudgetId)
        : null;

    const market =
      typeof parsed.market === "string" && VALID_MARKETS.has(parsed.market)
        ? (parsed.market as MarketCode)
        : "MY";

    const scrollY =
      typeof parsed.scrollY === "number" && Number.isFinite(parsed.scrollY) && parsed.scrollY >= 0
        ? parsed.scrollY
        : 0;

    return {
      recipient,
      occasion,
      budget,
      market,
      scrollY,
      shouldRestoreScroll: parsed.shouldRestoreScroll === true,
    };
  } catch {
    return null;
  }
}

export function clearGiftGuideSnapshot(): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.removeItem(GIFT_GUIDE_SNAPSHOT_KEY);
  } catch {
    // Ignore storage failures.
  }
}

const VALID_SHOP_SORTS: ReadonlySet<string> = new Set([
  "featured",
  "price-asc",
  "price-desc",
]);

export function saveShopStateSnapshot(snapshot: ShopStateSnapshot): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(SHOP_SNAPSHOT_KEY, JSON.stringify(snapshot));
  } catch {
    // Ignore storage failures.
  }
}

export function readShopStateSnapshot(): ShopStateSnapshot | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(SHOP_SNAPSHOT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (!parsed || typeof parsed !== "object") return null;

    const category = typeof parsed.category === "string" ? parsed.category : "all";
    const priceRange = typeof parsed.priceRange === "string" ? parsed.priceRange : null;
    const materials = Array.isArray(parsed.materials)
      ? parsed.materials.filter((item): item is string => typeof item === "string")
      : [];
    const sort =
      typeof parsed.sort === "string" && VALID_SHOP_SORTS.has(parsed.sort)
        ? (parsed.sort as ShopSortOption)
        : "featured";
    const query = typeof parsed.query === "string" ? parsed.query : "";
    const market =
      typeof parsed.market === "string" && VALID_MARKETS.has(parsed.market)
        ? (parsed.market as MarketCode)
        : "MY";
    const scrollY =
      typeof parsed.scrollY === "number" && Number.isFinite(parsed.scrollY) && parsed.scrollY >= 0
        ? parsed.scrollY
        : 0;

    return {
      category,
      priceRange,
      materials,
      sort,
      query,
      market,
      scrollY,
      shouldRestoreScroll: parsed.shouldRestoreScroll === true,
    };
  } catch {
    return null;
  }
}

export function clearShopStateSnapshot(): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.removeItem(SHOP_SNAPSHOT_KEY);
  } catch {
    // Ignore storage failures.
  }
}

export function saveHomeDrawerSnapshot(snapshot: HomeDrawerSnapshot): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(HOME_DRAWER_SNAPSHOT_KEY, JSON.stringify(snapshot));
  } catch {
    // Ignore storage failures.
  }
}

export function readHomeDrawerSnapshot(): HomeDrawerSnapshot | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(HOME_DRAWER_SNAPSHOT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (!parsed || typeof parsed !== "object") return null;
    return {
      selectedProductId: typeof parsed.selectedProductId === "string" ? parsed.selectedProductId : null,
      scrollY: typeof parsed.scrollY === "number" && Number.isFinite(parsed.scrollY) && parsed.scrollY >= 0 ? parsed.scrollY : 0,
      shouldRestore: parsed.shouldRestore === true,
    };
  } catch {
    return null;
  }
}

export function clearHomeDrawerSnapshot(): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.removeItem(HOME_DRAWER_SNAPSHOT_KEY);
  } catch {
    // Ignore storage failures.
  }
}

export function saveHomeChatSnapshot(snapshot: HomeChatSnapshot): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(HOME_CHAT_SNAPSHOT_KEY, JSON.stringify(snapshot));
  } catch {
    // Ignore storage failures.
  }
}

export function readHomeChatSnapshot(): HomeChatSnapshot | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(HOME_CHAT_SNAPSHOT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (!parsed || typeof parsed !== "object") return null;
    return {
      choice: typeof parsed.choice === "string" ? parsed.choice : null,
      scrollY: typeof parsed.scrollY === "number" && Number.isFinite(parsed.scrollY) && parsed.scrollY >= 0 ? parsed.scrollY : 0,
      shouldRestore: parsed.shouldRestore === true,
    };
  } catch {
    return null;
  }
}

export function clearHomeChatSnapshot(): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.removeItem(HOME_CHAT_SNAPSHOT_KEY);
  } catch {
    // Ignore storage failures.
  }
}
