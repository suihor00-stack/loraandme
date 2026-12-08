import { Router, type IRouter, type Request } from "express";

const router: IRouter = Router();

type MarketCode = "MY" | "SG" | "INTL";

const COUNTRY_HEADER_CANDIDATES = [
  "cf-ipcountry",
  "x-vercel-ip-country",
  "cloudfront-viewer-country",
  "x-appengine-country",
  "fastly-geo-country",
  "x-country-code",
  "x-geo-country",
] as const;

function normalizeCountryCode(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const code = raw.trim().toUpperCase();
  if (!/^[A-Z]{2}$/.test(code) || code === "XX" || code === "ZZ" || code === "T1") {
    return null;
  }
  return code;
}

function mapCountryToMarket(countryCode: string | null): MarketCode {
  if (!countryCode) return "MY";
  if (countryCode === "MY") return "MY";
  if (countryCode === "SG") return "SG";
  return "INTL";
}

function readProxyCountryHeader(req: Request): string | null {
  for (const header of COUNTRY_HEADER_CANDIDATES) {
    const value = req.headers[header];
    const normalized = normalizeCountryCode(Array.isArray(value) ? value[0] : value);
    if (normalized) return normalized;
  }
  return null;
}

/**
 * GET /api/market/detect
 *
 * Reads country-level geolocation headers injected by an upstream CDN or reverse proxy.
 * Does not call paid external geolocation services or simulate geolocation in production.
 * In non-production environments, `?testCountry=MY|SG|US|FAIL` is accepted for testing.
 */
router.get("/market/detect", (req, res) => {
  if (process.env.NODE_ENV !== "production" && typeof req.query.testCountry === "string") {
    const rawOverride = req.query.testCountry.trim().toUpperCase();
    if (rawOverride === "FAIL") {
      res.json({
        detected: false,
        countryCode: null,
        market: "MY",
        source: "unavailable",
        fallbackApplied: true,
      });
      return;
    }
    const overrideCountry = normalizeCountryCode(rawOverride);
    if (overrideCountry) {
      res.json({
        detected: true,
        countryCode: overrideCountry,
        market: mapCountryToMarket(overrideCountry),
        source: "dev_override",
        fallbackApplied: false,
      });
      return;
    }
  }

  const countryCode = readProxyCountryHeader(req);
  if (countryCode) {
    res.json({
      detected: true,
      countryCode,
      market: mapCountryToMarket(countryCode),
      source: "proxy_header",
      fallbackApplied: false,
    });
    return;
  }

  res.json({
    detected: false,
    countryCode: null,
    market: "MY",
    source: "unavailable",
    fallbackApplied: true,
  });
});

export default router;
