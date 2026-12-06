import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { products, type Product } from "@/data/products";

// Local-only preview bag. Stored in this browser only; no checkout exists yet.
type Line = { id: string; qty: number };
interface BagCtx {
  lines: (Line & { product: Product })[];
  count: number;
  total: number;
  add: (id: string) => void;
  setQty: (id: string, qty: number) => void;
  open: boolean;
  setOpen: (o: boolean) => void;
}
const Ctx = createContext<BagCtx | null>(null);
const KEY = "lora-me-preview-bag";

export function BagProvider({ children }: { children: ReactNode }) {
  const [raw, setRaw] = useState<Line[]>(() => {
    try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch { return []; }
  });
  const [open, setOpen] = useState(false);
  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(raw)); }, [raw]);

  const lines = raw
    .map((l) => ({ ...l, product: products.find((p) => p.id === l.id)! }))
    .filter((l) => l.product);
  const add = (id: string) =>
    setRaw((r) => (r.some((l) => l.id === id) ? r.map((l) => (l.id === id ? { ...l, qty: l.qty + 1 } : l)) : [...r, { id, qty: 1 }]));
  const setQty = (id: string, qty: number) =>
    setRaw((r) => (qty <= 0 ? r.filter((l) => l.id !== id) : r.map((l) => (l.id === id ? { ...l, qty } : l))));

  return (
    <Ctx.Provider value={{
      lines, add, setQty, open, setOpen,
      count: lines.reduce((s, l) => s + l.qty, 0),
      total: lines.reduce((s, l) => s + l.qty * l.product.price, 0),
    }}>{children}</Ctx.Provider>
  );
}

export function useBag() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useBag outside BagProvider");
  return c;
}
