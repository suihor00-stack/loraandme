import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { products, type Product } from "@/data/products";

// Local-only preview bag. Stored in this browser only; no checkout exists yet.
export type Currency = "RM" | "SGD";
export type Region = "MY" | "SG" | "INTL";
type Line = { id: string; qty: number };
type GiftCard = { enabled: boolean; message: string };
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
  lines: (Line & { product: Product })[];
  count: number;
  total: number;
  add: (id: string) => void;
  setQty: (id: string, qty: number) => void;
  open: boolean;
  setOpen: (o: boolean) => void;
  currency: Currency;
  setCurrency: (c: Currency) => void;
  region: Region;
  setRegion: (r: Region) => void;
  priceOf: (p: Product) => number;
  fmt: (n: number) => string;
  giftCard: GiftCard;
  giftCardStorageAvailable: boolean;
  setGiftCard: (card: GiftCard) => void;
}
const Ctx = createContext<BagCtx | null>(null);
const KEY = "lora-me-preview-bag";
const CUR_KEY = "lora-me-currency";
const REGION_KEY = "lora-me-region";
const CARD_KEY = "lora-me-gift-card";

function readBag(): Line[] {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || "[]");
    if (!Array.isArray(v)) return [];
    return v
      .filter((l) => l && typeof l.id === "string" && products.some((p) => p.id === l.id))
      .map((l) => ({ id: l.id, qty: Math.max(1, Math.min(99, Math.floor(Number(l.qty)) || 1)) }));
  } catch {
    return [];
  }
}

export function BagProvider({ children }: { children: ReactNode }) {
  const [raw, setRaw] = useState<Line[]>(readBag);
  const [open, setOpen] = useState(false);
  const [initialCard] = useState(readGiftCard);
  const [giftCard, setGiftCardState] = useState<GiftCard>(initialCard.card);
  const [giftCardStorageAvailable, setGiftCardStorageAvailable] = useState(initialCard.storageAvailable);
  const [currency, setCurrency] = useState<Currency>(() => {
    try { return localStorage.getItem(CUR_KEY) === "SGD" ? "SGD" : "RM"; } catch { return "RM"; }
  });
  const [region, setRegionState] = useState<Region>(() => {
    try {
      const saved = localStorage.getItem(REGION_KEY);
      if (saved === "MY" || saved === "SG" || saved === "INTL") return saved;
      return localStorage.getItem(CUR_KEY) === "SGD" ? "SG" : "MY";
    } catch {
      return "MY";
    }
  });
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(raw)); } catch { /* local preview can continue in memory */ } }, [raw]);
  useEffect(() => { try { localStorage.setItem(CUR_KEY, currency); } catch { /* keep current session currency */ } }, [currency]);
  useEffect(() => { try { localStorage.setItem(REGION_KEY, region); } catch { /* keep current session region */ } }, [region]);
  const setRegion = (next: Region) => {
    setRegionState(next);
    if (next === "MY") setCurrency("RM");
    if (next === "SG") setCurrency("SGD");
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

  const lines = raw.map((l) => ({ ...l, product: products.find((p) => p.id === l.id)! })).filter((l) => l.product);
  const add = (id: string) =>
    setRaw((r) => (r.some((l) => l.id === id) ? r.map((l) => (l.id === id ? { ...l, qty: Math.min(99, l.qty + 1) } : l)) : [...r, { id, qty: 1 }]));
  const setQty = (id: string, qty: number) =>
    setRaw((r) => (qty <= 0 ? r.filter((l) => l.id !== id) : r.map((l) => (l.id === id ? { ...l, qty: Math.min(99, qty) } : l))));
  const priceOf = (p: Product) => (currency === "SGD" ? p.sgd : p.price);
  const fmt = (n: number) => (currency === "SGD" ? `S$${n.toFixed(2)}` : `RM${n.toFixed(2)}`);

  return (
    <Ctx.Provider value={{
      lines, add, setQty, open, setOpen, currency, setCurrency, region, setRegion, priceOf, fmt, giftCard, giftCardStorageAvailable, setGiftCard,
      count: lines.reduce((s, l) => s + l.qty, 0),
      total: lines.reduce((s, l) => s + l.qty * priceOf(l.product), 0),
    }}>{children}</Ctx.Provider>
  );
}

export function useBag() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useBag outside BagProvider");
  return c;
}
