import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { products, type Product } from "@/data/products";

// Local-only preview bag. Stored in this browser only; no checkout exists yet.
export type Currency = "RM" | "SGD";
type Line = { id: string; qty: number };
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
  priceOf: (p: Product) => number;
  fmt: (n: number) => string;
}
const Ctx = createContext<BagCtx | null>(null);
const KEY = "lora-me-preview-bag";
const CUR_KEY = "lora-me-currency";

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
  const [currency, setCurrency] = useState<Currency>(() => {
    try { return localStorage.getItem(CUR_KEY) === "SGD" ? "SGD" : "RM"; } catch { return "RM"; }
  });
  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(raw)); }, [raw]);
  useEffect(() => { localStorage.setItem(CUR_KEY, currency); }, [currency]);

  const lines = raw.map((l) => ({ ...l, product: products.find((p) => p.id === l.id)! })).filter((l) => l.product);
  const add = (id: string) =>
    setRaw((r) => (r.some((l) => l.id === id) ? r.map((l) => (l.id === id ? { ...l, qty: Math.min(99, l.qty + 1) } : l)) : [...r, { id, qty: 1 }]));
  const setQty = (id: string, qty: number) =>
    setRaw((r) => (qty <= 0 ? r.filter((l) => l.id !== id) : r.map((l) => (l.id === id ? { ...l, qty: Math.min(99, qty) } : l))));
  const priceOf = (p: Product) => (currency === "SGD" ? p.sgd : p.price);
  const fmt = (n: number) => (currency === "SGD" ? `S$${n.toFixed(2)}` : `RM${n.toFixed(2)}`);

  return (
    <Ctx.Provider value={{
      lines, add, setQty, open, setOpen, currency, setCurrency, priceOf, fmt,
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
