import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link, useLocation, useSearch } from "wouter";
import { Check, ChevronDown, SlidersHorizontal, X } from "lucide-react";
import { products, type Category, type Product } from "@/data/products";
import { useBag } from "@/hooks/use-bag";
import { ProductCard } from "@/components/product-card";
import { SiteHeader, BagPanel } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import {
  clearShopStateSnapshot,
  readShopStateSnapshot,
  saveShopStateSnapshot,
  type ProductNavContextInput,
  type ShopSortOption,
} from "@/lib/product-navigation";
import type { MarketCode } from "@/config/markets";
import "./shop.css";

const categories: { label: string; value: Category | "all" }[] = [
  { label: "All pieces", value: "all" },
  { label: "Necklaces", value: "necklaces" },
  { label: "Earrings", value: "earrings" },
  { label: "Rings", value: "rings" },
  { label: "Bracelets", value: "bracelets" },
];

interface PriceRangeTier {
  id: string;
  label: string;
  minInclusive?: number;
  maxExclusive?: number;
  maxInclusive?: number;
  minExclusive?: number;
}

const MARKET_PRICE_RANGES: Record<MarketCode, readonly PriceRangeTier[]> = {
  MY: [
    { id: "my-under-40", label: "Under RM40", maxExclusive: 40 },
    { id: "my-40-60", label: "RM40–RM60", minInclusive: 40, maxInclusive: 60 },
    { id: "my-above-60", label: "Above RM60", minExclusive: 60 },
  ],
  SG: [
    { id: "sg-under-12", label: "Under S$12", maxExclusive: 12 },
    { id: "sg-12-18", label: "S$12–S$18", minInclusive: 12, maxInclusive: 18 },
    { id: "sg-above-18", label: "Above S$18", minExclusive: 18 },
  ],
  INTL: [],
};

interface MaterialFilterOption {
  id: string;
  label: string;
  matches: (product: Product) => boolean;
}

const MATERIAL_FILTERS: readonly MaterialFilterOption[] = [
  {
    id: "stainless-steel",
    label: "316L stainless steel",
    matches: (p) => /316l|steel/i.test(p.specs.material),
  },
  {
    id: "freshwater-pearl",
    label: "Freshwater pearl",
    matches: (p) => /pearl/i.test(p.specs.material),
  },
  {
    id: "cubic-zirconia",
    label: "Cubic zirconia",
    matches: (p) => /cubic zirconia/i.test(p.specs.material),
  },
];

const SORT_OPTIONS: readonly { value: ShopSortOption; label: string }[] = [
  { value: "featured", label: "Featured" },
  { value: "price-asc", label: "Price: Low to high" },
  { value: "price-desc", label: "Price: High to low" },
];

function matchesPriceRange(amount: number | null, tier: PriceRangeTier): boolean {
  if (amount === null) return false;
  if (tier.minInclusive !== undefined && amount < tier.minInclusive) return false;
  if (tier.minExclusive !== undefined && amount <= tier.minExclusive) return false;
  if (tier.maxInclusive !== undefined && amount > tier.maxInclusive) return false;
  if (tier.maxExclusive !== undefined && amount >= tier.maxExclusive) return false;
  return true;
}

function HandwrittenCategoryUnderline() {
  return (
    <svg
      className="shop-cat-underline"
      viewBox="0 0 120 10"
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M2 6.8 C 28 3.6, 74 8.0, 118 4.4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

export default function ShopPage() {
  const bag = useBag();
  const [, setLocation] = useLocation();
  const search = useSearch();

  const initialSnapshotRef = useRef<ReturnType<typeof readShopStateSnapshot> | null>(null);
  if (initialSnapshotRef.current === null) {
    initialSnapshotRef.current = readShopStateSnapshot();
  }
  const initialSnapshot = initialSnapshotRef.current;

  const urlParams = new URLSearchParams(
    typeof window !== "undefined" ? window.location.search : "",
  );
  const urlCategoryParam = urlParams.get("category");
  const urlQueryParam = urlParams.get("q") || "";
  const validUrlCategory = categories.some(({ value }) => value === urlCategoryParam)
    ? (urlCategoryParam as Category)
    : null;

  const marketPriceRanges = MARKET_PRICE_RANGES[bag.region];

  const [category, setCategory] = useState<Category | "all">(() => {
    if (validUrlCategory) return validUrlCategory;
    if (
      initialSnapshot?.shouldRestoreScroll &&
      categories.some(({ value }) => value === initialSnapshot.category)
    ) {
      return initialSnapshot.category as Category | "all";
    }
    return "all";
  });

  const [query, setQuery] = useState<string>(() => {
    if (urlQueryParam) return urlQueryParam;
    if (initialSnapshot?.shouldRestoreScroll && initialSnapshot.query) {
      return initialSnapshot.query;
    }
    return "";
  });

  const [priceRange, setPriceRange] = useState<string | null>(() => {
    if (!initialSnapshot?.shouldRestoreScroll || !initialSnapshot.priceRange) return null;
    return marketPriceRanges.some((tier) => tier.id === initialSnapshot.priceRange)
      ? initialSnapshot.priceRange
      : null;
  });

  const [materials, setMaterials] = useState<string[]>(() => {
    if (!initialSnapshot?.shouldRestoreScroll) return [];
    const validIds = new Set(MATERIAL_FILTERS.map((m) => m.id));
    return initialSnapshot.materials.filter((id) => validIds.has(id));
  });

  const [sort, setSort] = useState<ShopSortOption>(() =>
    initialSnapshot?.shouldRestoreScroll ? initialSnapshot.sort : "featured",
  );

  const [filterOpen, setFilterOpen] = useState(false);
  const [sortOpen, setSortOpen] = useState(false);
  const sortRef = useRef<HTMLDivElement | null>(null);
  const filterTriggerRef = useRef<HTMLButtonElement | null>(null);
  const filterCloseRef = useRef<HTMLButtonElement | null>(null);
  const previousRegionRef = useRef<MarketCode>(bag.region);
  const isFirstSearchSyncRef = useRef(true);

  // Sync URL query changes (e.g. from Header Shop dropdown or Global Search)
  useEffect(() => {
    if (isFirstSearchSyncRef.current) {
      isFirstSearchSyncRef.current = false;
      return;
    }
    const next = new URLSearchParams(search);
    const value = next.get("category");
    setCategory(
      categories.some((item) => item.value === value)
        ? (value as Category | "all")
        : "all",
    );
    setQuery(next.get("q") || "");
  }, [search]);

  // Revalidate price range if market changes
  useEffect(() => {
    if (previousRegionRef.current === bag.region) return;
    previousRegionRef.current = bag.region;
    if (priceRange && !MARKET_PRICE_RANGES[bag.region].some((tier) => tier.id === priceRange)) {
      setPriceRange(null);
    }
  }, [bag.region, priceRange]);

  // Document metadata & scroll restoration
  useEffect(() => {
    document.title = "Shop everyday jewellery | Lora & Me";
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute(
        "content",
        "Pieces for every day. Browse Lora & Me's curated collection of everyday jewellery.",
      );

    if (initialSnapshot?.shouldRestoreScroll && initialSnapshot.scrollY > 0) {
      const targetScrollY = initialSnapshot.scrollY;
      saveShopStateSnapshot({
        ...initialSnapshot,
        shouldRestoreScroll: false,
      });
      let frame2 = 0;
      const frame1 = requestAnimationFrame(() => {
        frame2 = requestAnimationFrame(() => {
          window.scrollTo({ top: targetScrollY, behavior: "auto" });
        });
      });
      return () => {
        cancelAnimationFrame(frame1);
        cancelAnimationFrame(frame2);
      };
    }

    window.scrollTo({ top: 0, behavior: "auto" });
    return undefined;
  }, []);

  // Close sort dropdown on outside click or Escape
  useEffect(() => {
    if (!sortOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      if (sortRef.current && event.target instanceof Node && !sortRef.current.contains(event.target)) {
        setSortOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSortOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [sortOpen]);

  // Filter drawer Escape + focus management
  useEffect(() => {
    if (!filterOpen) return;
    filterCloseRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setFilterOpen(false);
        filterTriggerRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [filterOpen]);

  const activePriceTier = useMemo(
    () => marketPriceRanges.find((tier) => tier.id === priceRange) ?? null,
    [marketPriceRanges, priceRange],
  );

  const filteredAndSorted = useMemo(() => {
    const term = query.trim().toLowerCase();
    const activeMaterialMatchers = MATERIAL_FILTERS.filter((m) =>
      materials.includes(m.id),
    );

    const list = products.filter((product) => {
      if (category !== "all" && product.category !== category) return false;
      if (term && !`${product.name} ${product.category}`.toLowerCase().includes(term)) {
        return false;
      }
      if (activePriceTier && !matchesPriceRange(bag.priceOf(product), activePriceTier)) {
        return false;
      }
      if (
        activeMaterialMatchers.length > 0 &&
        !activeMaterialMatchers.some((matcher) => matcher.matches(product))
      ) {
        return false;
      }
      return true;
    });

    if (sort === "featured") return list;

    return [...list].sort((a, b) => {
      const priceA = bag.priceOf(a);
      const priceB = bag.priceOf(b);
      if (priceA === null && priceB === null) return 0;
      if (priceA === null) return 1;
      if (priceB === null) return -1;
      return sort === "price-asc" ? priceA - priceB : priceB - priceA;
    });
  }, [category, query, activePriceTier, materials, sort, bag]);

  const activeFilterCount = (priceRange ? 1 : 0) + materials.length;

  const chooseCategory = (value: Category | "all", nextQuery = query) => {
    setCategory(value);
    const next = new URLSearchParams();
    if (value !== "all") next.set("category", value);
    if (nextQuery.trim()) next.set("q", nextQuery.trim());
    const qs = next.toString();
    setLocation(`/shop${qs ? `?${qs}` : ""}`);
  };

  const toggleMaterial = (materialId: string) => {
    setMaterials((current) =>
      current.includes(materialId)
        ? current.filter((id) => id !== materialId)
        : [...current, materialId],
    );
  };

  const clearAllFilters = () => {
    setPriceRange(null);
    setMaterials([]);
    setSort("featured");
    clearShopStateSnapshot();
  };

  const clearSearch = () => {
    setQuery("");
    chooseCategory(category, "");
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

  const handleOpenProduct = () => {
    saveShopStateSnapshot({
      category,
      priceRange,
      materials,
      sort,
      query,
      market: bag.region,
      scrollY: typeof window !== "undefined" ? window.scrollY : 0,
      shouldRestoreScroll: true,
    });
  };

  const activeSortLabel =
    SORT_OPTIONS.find((option) => option.value === sort)?.label ?? "Featured";

  return (
    <div className="shop-page">
      <SiteHeader />

      <main className="mx-auto max-w-7xl px-5 pb-20 pt-8 md:px-10 md:pb-28 md:pt-14">
        {/* Compact editorial opening */}
        <header className="max-w-2xl">
          <h1 className="shop-heading" data-testid="heading-shop-title">
            Pieces for <em>every day.</em>
          </h1>
          <p className="shop-subtitle">Only the ones I&apos;d wear myself.</p>
        </header>

        {/* Borderless category navigation */}
        <nav
          className="shop-cat-nav mt-7 md:mt-9"
          aria-label="Filter by category"
          data-testid="nav-shop-categories"
        >
          {categories.map((item) => {
            const selected = category === item.value;
            return (
              <button
                key={item.value}
                type="button"
                onClick={() => chooseCategory(item.value)}
                aria-pressed={selected}
                className="shop-cat-btn"
                data-testid={`button-shop-category-${item.value}`}
              >
                <span className="shop-cat-inner">
                  <span className="shop-cat-ghost" aria-hidden="true">
                    {item.label}
                  </span>
                  <span className="shop-cat-label">{item.label}</span>
                  <HandwrittenCategoryUnderline />
                </span>
              </button>
            );
          })}
        </nav>

        {/* Compact Filter & Sort toolbar */}
        <div className="shop-toolbar mt-4 md:mt-5" data-testid="toolbar-shop">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <p
              className="text-sm text-[#3D2C29]/80"
              aria-live="polite"
              data-testid="text-shop-count"
            >
              {filteredAndSorted.length}{" "}
              {filteredAndSorted.length === 1 ? "piece" : "pieces"}
              {query.trim() ? ` matching “${query.trim()}”` : ""}
            </p>
            {query.trim() && (
              <button
                type="button"
                onClick={clearSearch}
                className="text-xs text-[#582D40] underline underline-offset-4 transition-opacity hover:opacity-75"
                data-testid="button-clear-search"
              >
                Clear search
              </button>
            )}
          </div>

          <div className="flex items-center gap-5 sm:gap-6">
            <button
              ref={filterTriggerRef}
              type="button"
              onClick={() => {
                setSortOpen(false);
                setFilterOpen(true);
              }}
              aria-expanded={filterOpen}
              aria-controls="shop-filter-drawer"
              className="shop-toolbar-btn"
              data-testid="button-shop-filter"
            >
              <SlidersHorizontal size={15} strokeWidth={1.6} aria-hidden="true" />
              <span>Filter</span>
              {activeFilterCount > 0 && (
                <span className="shop-filter-count" data-testid="badge-filter-count">
                  {activeFilterCount}
                </span>
              )}
            </button>

            <div ref={sortRef} className="relative">
              <button
                type="button"
                onClick={() => setSortOpen((open) => !open)}
                aria-expanded={sortOpen}
                aria-haspopup="listbox"
                className="shop-toolbar-btn"
                data-testid="button-shop-sort"
              >
                <span>
                  Sort by
                  {sort !== "featured" && (
                    <span className="hidden font-normal text-[#3D2C29]/75 sm:inline">
                      : {activeSortLabel}
                    </span>
                  )}
                </span>
                <ChevronDown
                  size={15}
                  strokeWidth={1.6}
                  aria-hidden="true"
                  className={`transition-transform duration-200 ${sortOpen ? "rotate-180" : ""}`}
                />
              </button>

              {sortOpen && (
                <div
                  role="listbox"
                  aria-label="Sort pieces"
                  className="shop-sort-menu"
                  data-testid="menu-shop-sort"
                >
                  {SORT_OPTIONS.map((option) => {
                    const selected = sort === option.value;
                    return (
                      <button
                        key={option.value}
                        type="button"
                        role="option"
                        aria-selected={selected}
                        onClick={() => {
                          setSort(option.value);
                          setSortOpen(false);
                        }}
                        className="shop-sort-option"
                        data-testid={`option-sort-${option.value}`}
                      >
                        <span>{option.label}</span>
                        {selected && <Check size={14} strokeWidth={1.8} aria-hidden="true" />}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Product Grid */}
        {filteredAndSorted.length > 0 ? (
          <div
            className="mt-8 grid grid-cols-2 gap-x-4 gap-y-9 sm:gap-x-6 md:grid-cols-3 lg:grid-cols-4 md:gap-x-7 md:gap-y-12"
            data-testid="grid-shop-products"
          >
            {filteredAndSorted.map((product) => (
              <ProductCard
                key={product.id}
                p={product}
                price={bag.formatPrice(product)}
                variant="collection"
                navContext={cardNavContext}
                onNavigate={handleOpenProduct}
              />
            ))}
          </div>
        ) : (
          <div
            className="mt-10 border border-[#582D40]/14 bg-[#F7EBC0]/35 px-6 py-14 text-center"
            data-testid="empty-shop-results"
          >
            <p className="font-serif text-3xl italic text-[#582D40]">
              Nothing matches just yet.
            </p>
            <p className="mt-2 text-sm text-[#3D2C29]/75">
              Try clearing a filter, or browse every piece in the collection.
            </p>
            <button
              type="button"
              onClick={() => {
                clearAllFilters();
                if (query.trim()) setQuery("");
                chooseCategory("all", "");
              }}
              className="mt-5 border-b border-[#582D40] pb-1 text-sm font-medium text-[#582D40] transition-opacity hover:opacity-75"
              data-testid="button-empty-clear-filters"
            >
              Clear filters
            </button>
          </div>
        )}

        <div className="mt-14 text-center">
          <Link
            href="/gift-guide"
            className="inline-block text-sm text-[#582D40] underline decoration-[#582D40]/40 underline-offset-4 transition-colors hover:decoration-[#582D40]"
          >
            Choosing for someone else? Try the gift guide.
          </Link>
        </div>
      </main>

      {/* Filter Side Drawer */}
      {filterOpen &&
        createPortal(
          <>
            <div
              className="shop-filter-backdrop"
              aria-hidden="true"
              onClick={() => {
                setFilterOpen(false);
                filterTriggerRef.current?.focus();
              }}
            />
            <div
              id="shop-filter-drawer"
              role="dialog"
              aria-modal="true"
              aria-labelledby="shop-filter-title"
              className="shop-filter-panel"
              data-testid="drawer-shop-filter"
            >
              <div className="flex items-center justify-between border-b border-[#582D40]/14 px-6 py-5">
                <h2
                  id="shop-filter-title"
                  className="font-serif text-2xl italic text-[#582D40]"
                >
                  Filter
                </h2>
                <button
                  ref={filterCloseRef}
                  type="button"
                  onClick={() => {
                    setFilterOpen(false);
                    filterTriggerRef.current?.focus();
                  }}
                  aria-label="Close filter drawer"
                  className="inline-flex h-10 w-10 items-center justify-center text-[#582D40] transition-opacity hover:opacity-70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#582D40]"
                  data-testid="button-close-filter"
                >
                  <X size={20} strokeWidth={1.6} />
                </button>
              </div>

              <div className="flex-1 space-y-8 overflow-y-auto px-6 py-6">
                {/* Price range */}
                <section aria-labelledby="filter-price-heading">
                  <h3
                    id="filter-price-heading"
                    className="text-sm font-medium text-[#582D40]"
                  >
                    Price ({bag.market.currency})
                  </h3>
                  {marketPriceRanges.length > 0 ? (
                    <div className="mt-3 space-y-1.5">
                      {marketPriceRanges.map((tier) => {
                        const checked = priceRange === tier.id;
                        return (
                          <button
                            key={tier.id}
                            type="button"
                            role="radio"
                            aria-checked={checked}
                            onClick={() =>
                              setPriceRange((current) =>
                                current === tier.id ? null : tier.id,
                              )
                            }
                            className={`flex min-h-11 w-full items-center justify-between px-3 text-left text-sm transition-colors ${
                              checked
                                ? "bg-[#F7EBC0] font-medium text-[#582D40]"
                                : "text-[#3D2C29] hover:bg-[#582D40]/[0.05]"
                            }`}
                            data-testid={`filter-price-${tier.id}`}
                          >
                            <span>{tier.label}</span>
                            {checked && <Check size={15} strokeWidth={1.8} aria-hidden="true" />}
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="mt-2 text-xs leading-relaxed text-[#3D2C29]/70">
                      Price filtering will be available once {bag.market.displayName} (
                      {bag.market.currency}) prices are confirmed.
                    </p>
                  )}
                </section>

                {/* Material */}
                <section aria-labelledby="filter-material-heading">
                  <h3
                    id="filter-material-heading"
                    className="text-sm font-medium text-[#582D40]"
                  >
                    Material
                  </h3>
                  <div className="mt-3 space-y-1.5">
                    {MATERIAL_FILTERS.map((option) => {
                      const checked = materials.includes(option.id);
                      return (
                        <button
                          key={option.id}
                          type="button"
                          role="checkbox"
                          aria-checked={checked}
                          onClick={() => toggleMaterial(option.id)}
                          className={`flex min-h-11 w-full items-center justify-between px-3 text-left text-sm transition-colors ${
                            checked
                              ? "bg-[#F7EBC0] font-medium text-[#582D40]"
                              : "text-[#3D2C29] hover:bg-[#582D40]/[0.05]"
                          }`}
                          data-testid={`filter-material-${option.id}`}
                        >
                          <span>{option.label}</span>
                          {checked && <Check size={15} strokeWidth={1.8} aria-hidden="true" />}
                        </button>
                      );
                    })}
                  </div>
                </section>
              </div>

              <div className="flex items-center justify-between gap-4 border-t border-[#582D40]/14 px-6 py-4">
                <button
                  type="button"
                  onClick={() => {
                    setPriceRange(null);
                    setMaterials([]);
                  }}
                  disabled={activeFilterCount === 0}
                  className="min-h-11 text-sm text-[#582D40] underline underline-offset-4 disabled:cursor-default disabled:opacity-40"
                  data-testid="button-filter-clear"
                >
                  Clear all
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFilterOpen(false);
                    filterTriggerRef.current?.focus();
                  }}
                  className="min-h-11 bg-[#582D40] px-6 text-sm font-medium text-[#F8F1E6] transition-colors duration-200 hover:bg-[#F7EBC0] hover:text-[#582D40]"
                  data-testid="button-filter-apply"
                >
                  Show {filteredAndSorted.length}{" "}
                  {filteredAndSorted.length === 1 ? "piece" : "pieces"}
                </button>
              </div>
            </div>
          </>,
          document.body,
        )}

      <SiteFooter />
      <BagPanel />
    </div>
  );
}
