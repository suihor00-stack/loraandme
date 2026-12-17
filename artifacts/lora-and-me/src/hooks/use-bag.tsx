import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { products, type Product } from "@/data/products";
import {
  DEFAULT_MARKET,
  formatMarketAmount,
  getMarketConfig,
  type CurrencyCode,
  type MarketCode,
  type MarketConfig,
  type Region,
} from "@/config/markets";
import { resolveProductMarketPrice, type ResolvedProductPrice } from "@/config/product-pricing";
import { evaluateCartCheckout, type CheckoutSafeguardEvaluation } from "@/config/checkout-safeguards";
import {
  readSavedMarketPreference,
  saveManualMarketPreference,
  subscribeMarketPreferenceChanges,
} from "@/lib/market-storage";
import { detectVisitorMarket } from "@/lib/market-detection";

// Local-only preview bag. Stored in this browser only; no live checkout exists yet.
export type { CurrencyCode as Currency, MarketCode, MarketConfig, Region };

type Line = { id: string; qty: number };
type GiftCard = { enabled: boolean; message: string };

export interface ResolvedBagLine extends Line {
  product: Product;
  pricing: ResolvedProductPrice;
  lineTotal: number | null;
}

function sanitizeGiftCard(value: unknown): GiftCard {
  if (!value || typeof value !== "object" || Array.isArray(value)) return { enabled: false, message: "" };
  const candidate = value as Record<string, unknown>;
  return {
    enabled: candidate.enabled === true,
    message: typeof candidate.message === "string" ? candidate.message.slice(0, 180) : "",
  };
}

function readGiftCard() {
  try {
    const raw = localStorage.getItem(CARD_KEY);
    return { card: sanitizeGiftCard(raw ? JSON.parse(raw) : null), storageAvailable: true };
  } catch {
    return { card: { enabled: false, message: "" }, storageAvailable: false };
  }
}

interface BagCtx {
  lines: ResolvedBagLine[];
  count: number;
  total: number | null;
  add: (id: string) => void;
  setQty: (id: string, qty: number) => void;
  open: boolean;
  setOpen: (o: boolean) => void;
  market: MarketConfig;
  region: MarketCode;
  setRegion: (r: MarketCode) => void;
  marketSource: "manual" | "detected" | "default";
  currency: CurrencyCode;
  resolvePrice: (p: Product | string) => ResolvedProductPrice;
  formatPrice: (p: Product | string) => string;
  priceOf: (p: Product) => number | null;
  fmt: (n: number) => string;
  checkout: CheckoutSafeguardEvaluation;
  giftCard: GiftCard;
  giftCardStorageAvailable: boolean;
  setGiftCard: (card: GiftCard) => void;
}

const Ctx = createContext<BagCtx | null>(null);
const KEY = "lora-me-preview-bag";
const CARD_KEY = "lora-me-gift-card";

// Variant IDs are stable when a merchant changes the SKU, price or photo.
function resolveLine(id: string): Product | undefined {
  const [productId, optionId, extra] = id.split(":");
  const product = products.find((item) => item.id === productId);
  if (!product || extra !== undefined) return;
  const options = product.specs.options;
  if (!options?.length) return optionId === undefined ? product : undefined;
  const selected = options.find((option) => option.id === optionId && option.available);
  if (!selected) return;
  const label = [selected.color, selected.size].filter(Boolean).join(" / ");
  return {
    ...product,
    name: product.name + " · " + label,
    image: [product.image, ...(product.specs.gallery ?? [])][selected.photo] || product.image,
    price: selected.myr_cents / 100,
    sgd: selected.sgd_cents / 100,
  };
}

function readBag(): Line[] {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || "[]");
    if (!Array.isArray(v)) return [];
    return v
      .filter((l) => l && typeof l.id === "string" && resolveLine(l.id))
      .map((l) => ({ id: l.id, qty: Math.max(1, Math.min(99, Math.floor(Number(l.qty)) || 1)) }));
  } catch {
    return [];
  }
}

function getInitialMarketState(): { market: MarketCode; source: "manual" | "default" } {
  // Dev-only query override for testing fresh first-visit detection without clearing browser storage
  if (import.meta.env.DEV && typeof window !== "undefined") {
    const params = new URLSearchParams(window.location.search);
    if (params.get("__testFirstVisit") === "1") {
      return { market: DEFAULT_MARKET, source: "default" };
    }
  }
  const saved = readSavedMarketPreference();
  if (saved) {
    return { market: saved.market, source: "manual" };
  }
  return { market: DEFAULT_MARKET, source: "default" };
}

export function BagProvider({ children }: { children: ReactNode }) {
  const [raw, setRaw] = useState<Line[]>(readBag);
  const [open, setOpen] = useState(false);
  const [initialCard] = useState(readGiftCard);
  const [giftCard, setGiftCardState] = useState<GiftCard>(initialCard.card);
  const [giftCardStorageAvailable, setGiftCardStorageAvailable] = useState(initialCard.storageAvailable);

  const [initialMarket] = useState(getInitialMarketState);
  const [region, setRegionState] = useState<MarketCode>(initialMarket.market);
  const [marketSource, setMarketSource] = useState<"manual" | "detected" | "default">(initialMarket.source);
  const manualSelectionRef = useRef(initialMarket.source === "manual");

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(raw));
    } catch {
      // Local preview continues in memory
    }
  }, [raw]);

  // First-visit non-blocking country detection (never overrides a saved manual choice)
  useEffect(() => {
    if (manualSelectionRef.current) return;
    const controller = new AbortController();
    void detectVisitorMarket(controller.signal).then((result) => {
      if (controller.signal.aborted || manualSelectionRef.current) return;
      if (result.detected) {
        setRegionState(result.market);
        setMarketSource("detected");
      }
    });
    return () => controller.abort();
  }, []);

  // Keep market synchronized across browser tabs
  useEffect(() => {
    return subscribeMarketPreferenceChanges((nextMarket) => {
      manualSelectionRef.current = true;
      setRegionState(nextMarket);
      setMarketSource("manual");
    });
  }, []);

  const setRegion = (next: MarketCode) => {
    manualSelectionRef.current = true;
    setRegionState(next);
    setMarketSource("manual");
    saveManualMarketPreference(next);
  };

  const setGiftCard = (value: GiftCard) => {
    const card = sanitizeGiftCard(value);
    setGiftCardState(card);
    try {
      localStorage.setItem(CARD_KEY, JSON.stringify(card));
      setGiftCardStorageAvailable(true);
    } catch {
      setGiftCardStorageAvailable(false);
    }
  };

  const market = getMarketConfig(region);

  const resolvePrice = (p: Product | string): ResolvedProductPrice => {
    const productId = typeof p === "string" ? p : p.id;
    return resolveProductMarketPrice(productId, region);
  };

  const formatPrice = (p: Product | string): string => {
    const price = resolvePrice(p);
    const product = typeof p === "string" ? products.find(item => item.id === p) : p;
    return product?.specs.options?.length && price.status === "confirmed" ? "From " + price.formatted : price.formatted;
  };
  const priceOf = (p: Product): number | null => resolvePrice(p).amount;
  const fmt = (n: number): string => formatMarketAmount(n, market);

  const lines: ResolvedBagLine[] = useMemo(
    () =>
      raw
        .map((line) => {
          const product = resolveLine(line.id);
          if (!product) return null;
          const pricing = resolveProductMarketPrice(line.id, region);
          const lineTotal = pricing.status === "confirmed" && pricing.amount !== null ? pricing.amount * line.qty : null;
          return { ...line, product, pricing, lineTotal };
        })
        .filter((line): line is ResolvedBagLine => line !== null),
    [raw, region],
  );

  const total = useMemo(() => {
    if (lines.length === 0) return 0;
    if (lines.some((line) => line.lineTotal === null)) return null;
    return lines.reduce((sum, line) => sum + (line.lineTotal ?? 0), 0);
  }, [lines]);

  const checkout = useMemo(
    () =>
      evaluateCartCheckout({
        marketCode: region,
        lines: lines.map((line) => ({
          id: line.id,
          name: line.product.name,
          qty: line.qty,
          pricing: line.pricing,
        })),
      }),
    [region, lines],
  );

  const add = (id: string) => {
    if (products.find(p => p.id === id)?.specs.options?.length) {
      window.location.assign("/products/" + encodeURIComponent(id));
      return;
    }
    if (!resolveLine(id)) return;
    setRaw((r) =>
      r.some((l) => l.id === id)
        ? r.map((l) => (l.id === id ? { ...l, qty: Math.min(99, l.qty + 1) } : l))
        : [...r, { id, qty: 1 }],
    );
  };

  const setQty = (id: string, qty: number) =>
    setRaw((r) => (qty <= 0 ? r.filter((l) => l.id !== id) : r.map((l) => (l.id === id ? { ...l, qty: Math.min(99, qty) } : l))));

  return (
    <Ctx.Provider
      value={{
        lines,
        add,
        setQty,
        open,
        setOpen,
        market,
        region,
        setRegion,
        marketSource,
        currency: market.currency,
        resolvePrice,
        formatPrice,
        priceOf,
        fmt,
        checkout,
        giftCard,
        giftCardStorageAvailable,
        setGiftCard,
        count: lines.reduce((s, l) => s + l.qty, 0),
        total,
      }}
    >
      {children}
    </Ctx.Provider>
  );
}

export function useBag() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useBag outside BagProvider");
  return c;
}
