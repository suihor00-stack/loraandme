import { DEFAULT_MARKET, isMarketCode, mapCountryCodeToMarket, type MarketCode } from "@/config/markets";

export interface MarketDetectionResult {
  detected: boolean;
  countryCode: string | null;
  market: MarketCode;
  source: "proxy_header" | "dev_override" | "unavailable";
  fallbackApplied: boolean;
}

/**
 * Non-blocking first-visit country detection via the project's API server.
 *
 * - Never requests browser GPS or location permissions.
 * - Never blocks initial render.
 * - Falls back safely to MY when country headers are unavailable or detection fails.
 * - In development only, supports `?__testCountry=MY|SG|US|FAIL` to test detection flows.
 */
export async function detectVisitorMarket(signal?: AbortSignal): Promise<MarketDetectionResult> {
  const baseUrl = import.meta.env.BASE_URL.endsWith("/") ? import.meta.env.BASE_URL : `${import.meta.env.BASE_URL}/`;
  const params = new URLSearchParams();

  if (import.meta.env.DEV && typeof window !== "undefined") {
    const devOverride = new URLSearchParams(window.location.search).get("__testCountry");
    if (devOverride) {
      params.set("testCountry", devOverride);
    }
  }

  const query = params.toString();
  const endpoint = `${baseUrl}api/market/detect${query ? `?${query}` : ""}`;

  try {
    const response = await fetch(endpoint, {
      method: "GET",
      headers: { Accept: "application/json" },
      signal,
    });
    if (!response.ok) {
      return {
        detected: false,
        countryCode: null,
        market: DEFAULT_MARKET,
        source: "unavailable",
        fallbackApplied: true,
      };
    }

    const data = (await response.json()) as Partial<MarketDetectionResult>;
    const market = isMarketCode(data.market)
      ? data.market
      : mapCountryCodeToMarket(typeof data.countryCode === "string" ? data.countryCode : null);

    return {
      detected: data.detected === true,
      countryCode: typeof data.countryCode === "string" ? data.countryCode : null,
      market,
      source: data.source === "proxy_header" || data.source === "dev_override" ? data.source : "unavailable",
      fallbackApplied: data.fallbackApplied !== false && data.detected !== true,
    };
  } catch {
    return {
      detected: false,
      countryCode: null,
      market: DEFAULT_MARKET,
      source: "unavailable",
      fallbackApplied: true,
    };
  }
}
