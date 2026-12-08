import { isMarketCode, type MarketCode } from "@/config/markets";

export const MARKET_PREFERENCE_STORAGE_KEY = "lora-me-market-preference";
export const MARKET_COOKIE_NAME = "lora_me_market";
const LEGACY_REGION_KEY = "lora-me-region";
const LEGACY_CURRENCY_KEY = "lora-me-currency";

export interface StoredMarketPreference {
  market: MarketCode;
  source: "manual";
  updatedAt: string;
}

function readCookieMarket(): MarketCode | null {
  if (typeof document === "undefined") return null;
  try {
    const match = document.cookie
      .split(";")
      .map((part) => part.trim())
      .find((part) => part.startsWith(`${MARKET_COOKIE_NAME}=`));
    if (!match) return null;
    const value = decodeURIComponent(match.slice(MARKET_COOKIE_NAME.length + 1));
    return isMarketCode(value) ? value : null;
  } catch {
    return null;
  }
}

function writeCookieMarket(market: MarketCode): void {
  if (typeof document === "undefined") return;
  try {
    document.cookie = `${MARKET_COOKIE_NAME}=${encodeURIComponent(market)}; path=/; max-age=31536000; SameSite=Lax`;
  } catch {
    // Continue with localStorage/session memory if cookies are blocked
  }
}

/**
 * Synchronously reads a previously saved manual market selection.
 * Returns `null` on a true first visit so first-visit detection can run cleanly.
 */
export function readSavedMarketPreference(): StoredMarketPreference | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(MARKET_PREFERENCE_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<StoredMarketPreference>;
      if (isMarketCode(parsed?.market) && parsed?.source === "manual") {
        return {
          market: parsed.market,
          source: "manual",
          updatedAt: typeof parsed.updatedAt === "string" ? parsed.updatedAt : "",
        };
      }
    }

    // Migrate legacy keys from earlier stages if present
    const legacyRegion = window.localStorage.getItem(LEGACY_REGION_KEY);
    if (isMarketCode(legacyRegion)) {
      return { market: legacyRegion, source: "manual", updatedAt: "" };
    }
    const legacyCurrency = window.localStorage.getItem(LEGACY_CURRENCY_KEY);
    if (legacyCurrency === "SGD") {
      return { market: "SG", source: "manual", updatedAt: "" };
    }
  } catch {
    // Fall through to cookie check
  }

  const cookieMarket = readCookieMarket();
  if (cookieMarket) {
    return { market: cookieMarket, source: "manual", updatedAt: "" };
  }
  return null;
}

/**
 * Persists a customer's manual market selection across navigation, refresh, and future visits.
 */
export function saveManualMarketPreference(market: MarketCode): void {
  if (typeof window === "undefined") return;
  const payload: StoredMarketPreference = {
    market,
    source: "manual",
    updatedAt: new Date().toISOString(),
  };
  try {
    window.localStorage.setItem(MARKET_PREFERENCE_STORAGE_KEY, JSON.stringify(payload));
    window.localStorage.setItem(LEGACY_REGION_KEY, market);
    if (market === "MY") window.localStorage.setItem(LEGACY_CURRENCY_KEY, "RM");
    if (market === "SG") window.localStorage.setItem(LEGACY_CURRENCY_KEY, "SGD");
  } catch {
    // Keep session memory + cookie fallback
  }
  writeCookieMarket(market);
}

/**
 * Subscribes to market preference updates across browser tabs.
 */
export function subscribeMarketPreferenceChanges(onChange: (market: MarketCode) => void): () => void {
  if (typeof window === "undefined") return () => {};
  const handler = (event: StorageEvent) => {
    if (event.key !== MARKET_PREFERENCE_STORAGE_KEY || !event.newValue) return;
    try {
      const parsed = JSON.parse(event.newValue) as Partial<StoredMarketPreference>;
      if (isMarketCode(parsed?.market)) onChange(parsed.market);
    } catch {
      // Ignore malformed storage values
    }
  };
  window.addEventListener("storage", handler);
  return () => window.removeEventListener("storage", handler);
}
