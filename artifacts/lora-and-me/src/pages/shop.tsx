import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useSearch } from "wouter";
import { Search, SlidersHorizontal } from "lucide-react";
import { products, type Category } from "@/data/products";
import { useBag } from "@/hooks/use-bag";
import { ProductCard } from "@/components/product-card";
import { SiteHeader, BagPanel } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import type { ProductNavContextInput } from "@/lib/product-navigation";

const categories: { label: string; value: Category | "all" }[] = [
  { label: "All pieces", value: "all" }, { label: "Necklaces", value: "necklaces" }, { label: "Earrings", value: "earrings" }, { label: "Rings", value: "rings" }, { label: "Bracelets", value: "bracelets" },
];

export default function ShopPage() {
  const bag = useBag();
  const [, setLocation] = useLocation();
  const search = useSearch();
  const params = new URLSearchParams(window.location.search);
  const initialCategory = categories.some(({ value }) => value === params.get("category")) ? params.get("category") as Category : "all";
  const [category, setCategory] = useState<Category | "all">(initialCategory);
  const [query, setQuery] = useState(params.get("q") || "");
  useEffect(() => {
    const next = new URLSearchParams(search);
    const value = next.get("category");
    setCategory(categories.some((item) => item.value === value) ? value as Category | "all" : "all");
    setQuery(next.get("q") || "");
  }, [search]);
  useEffect(() => {
    document.title = "Shop everyday jewelry | Lora & Me";
    document.querySelector('meta[name="description"]')?.setAttribute("content", "Browse the Lora & Me sample jewelry collection by category or search for your next everyday piece.");
    window.scrollTo(0, 0);
  }, []);
  const filtered = useMemo(() => products.filter((product) => {
    const categoryMatches = category === "all" || product.category === category;
    const term = query.trim().toLowerCase();
    const searchMatches = !term || `${product.name} ${product.category}`.toLowerCase().includes(term);
    return categoryMatches && searchMatches;
  }), [category, query]);
  const chooseCategory = (value: Category | "all", nextQuery = query) => {
    setCategory(value);
    const next = new URLSearchParams();
    if (value !== "all") next.set("category", value);
    if (nextQuery.trim()) next.set("q", nextQuery.trim());
    const search = next.toString();
    setLocation(`/shop${search ? `?${search}` : ""}`);
  };
  const currentReturnTo = useMemo(() => {
    const next = new URLSearchParams();
    if (category !== "all") next.set("category", category);
    if (query.trim()) next.set("q", query.trim());
    const qs = next.toString();
    return `/shop${qs ? `?${qs}` : ""}`;
  }, [category, query]);

  const cardNavContext: ProductNavContextInput = useMemo(
    () => ({
      source: query.trim() ? "search" : "collection",
      returnTo: currentReturnTo,
    }),
    [query, currentReturnTo],
  );

  return <div className="min-h-[100dvh] bg-[#F7F3EE] text-[#2E2622]"><SiteHeader/>
    <main className="mx-auto max-w-7xl px-5 py-10 md:px-10 md:py-16">
      <div className="flex flex-col justify-between gap-5 border-b border-[#2E2622]/15 pb-7 sm:flex-row sm:items-end">
        <div><p className="text-sm text-[#6B6E4A]">The collection</p><h1 className="mt-2 text-4xl md:text-6xl">Pieces for every day.</h1><p className="mt-3 max-w-lg text-sm leading-relaxed text-[#2E2622]/65">A considered little edit, from first layer to finishing touch.</p></div>
        <label className="flex w-full items-center gap-2 border-b border-[#2E2622]/25 pb-2 sm:max-w-xs"><Search size={16} className="shrink-0 text-[#6B6E4A]"/><span className="sr-only">Search by name or category</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search the collection" className="w-full bg-transparent text-sm outline-none placeholder:text-[#2E2622]/45" /></label>
      </div>
      <div className="mt-6 flex items-center gap-2 overflow-x-auto pb-2" role="group" aria-label="Filter by category">
        <SlidersHorizontal size={15} className="mr-1 shrink-0 text-[#6B6E4A]"/>
        {categories.map((item) => <button key={item.value} onClick={() => chooseCategory(item.value)} aria-pressed={category === item.value} className={`shrink-0 border px-3.5 py-2 text-xs transition-colors ${category === item.value ? "border-[#4A4D32] bg-[#4A4D32] text-[#F7F3EE]" : "border-[#2E2622]/20 hover:border-[#4A4D32]"}`}>{item.label}</button>)}
      </div>
      <p className="mt-3 text-xs text-[#2E2622]/55" aria-live="polite">{filtered.length} {filtered.length === 1 ? "piece" : "pieces"}{query ? ` matching “${query}”` : ""}</p>
      {filtered.length ? <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 md:grid-cols-3 lg:grid-cols-4 md:gap-x-8">{filtered.map((product) => <ProductCard key={product.id} p={product} price={bag.formatPrice(product)} onAdd={() => bag.add(product.id)} navContext={cardNavContext}/>)}</div> :
        <div className="mt-8 border border-[#2E2622]/10 bg-[#E6E4D6]/40 px-6 py-12 text-center"><p className="font-serif text-3xl">Nothing by that name.</p><p className="mt-2 text-sm text-[#2E2622]/65">Try another search, or see every piece.</p><button onClick={() => { setQuery(""); chooseCategory("all", ""); }} className="mt-5 border-b border-[#4A4D32] pb-1 text-sm">Clear filters</button></div>}
      <p className="mt-12 text-center text-xs text-[#2E2622]/55">Sample collection and specifications; checkout isn’t live.</p>
      <Link href="/gift-guide" className="mx-auto mt-5 block w-fit text-sm underline underline-offset-4">Choosing for someone else? Try the gift guide.</Link>
    </main><SiteFooter/><BagPanel/>
  </div>;
}
