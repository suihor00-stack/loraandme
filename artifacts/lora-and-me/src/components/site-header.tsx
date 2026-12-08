import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "wouter";
import { Check, ChevronDown, Menu, Search, ShoppingCart } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { BrandLogo } from "@/components/brand-logo";
import { MARKET_LIST } from "@/config/markets";
import { useBag } from "@/hooks/use-bag";
import { useFaqDrawer } from "@/hooks/use-faq-drawer";
import { GiftCardEditor } from "@/components/gift-card-editor";

const categories = [["All", ""], ["Necklaces", "necklaces"], ["Earrings", "earrings"], ["Rings", "rings"], ["Bracelets", "bracelets"]] as const;

function getDevHeaderPreview() {
  if (!import.meta.env.DEV || typeof window === "undefined") return null;
  return new URLSearchParams(window.location.search).get("__previewHeader");
}

function RegionDropdown({ inverse = false, initialOpen = false }: { inverse?: boolean; initialOpen?: boolean }) {
  const bag = useBag();
  const [open, setOpen] = useState(initialOpen);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const optionRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const handleTriggerKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === "ArrowDown" || event.key === "Enter" || event.key === " ") {
      if (!open && event.key === "ArrowDown") {
        event.preventDefault();
        setOpen(true);
        requestAnimationFrame(() => {
          const activeIndex = MARKET_LIST.findIndex((opt) => opt.code === bag.region);
          optionRefs.current[activeIndex >= 0 ? activeIndex : 0]?.focus();
        });
      }
    }
  };

  const handleOptionKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      optionRefs.current[(index + 1) % MARKET_LIST.length]?.focus();
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      optionRefs.current[(index - 1 + MARKET_LIST.length) % MARKET_LIST.length]?.focus();
    } else if (event.key === "Home") {
      event.preventDefault();
      optionRefs.current[0]?.focus();
    } else if (event.key === "End") {
      event.preventDefault();
      optionRefs.current[MARKET_LIST.length - 1]?.focus();
    }
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        onKeyDown={handleTriggerKeyDown}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`Shopping region: ${bag.region}`}
        data-testid="button-region-selector"
        className={`inline-flex items-center gap-1 bg-transparent px-0.5 py-2 text-[14px] font-normal leading-none tracking-[0.01em] text-current transition-opacity focus-visible:outline focus-visible:outline-1 focus-visible:outline-current focus-visible:outline-offset-4 ${inverse ? "hover:opacity-80" : "hover:opacity-75"}`}
      >
        <span>{bag.region}</span>
        <ChevronDown
          size={13}
          strokeWidth={1.5}
          aria-hidden="true"
          className={`transition-transform duration-150 ${open ? "rotate-180" : ""}`}
        />
      </button>
      <div
        role="listbox"
        aria-label="Shopping region"
        aria-hidden={!open}
        data-testid="region-dropdown-menu"
        className={`absolute right-0 top-full z-50 mt-2 w-[200px] rounded-[2px] border border-[#582D40]/[0.12] bg-[#F8F1E6] py-1.5 text-[#582D40] shadow-[0_4px_12px_rgba(88,45,64,0.05)] transition-[opacity,transform,visibility] duration-[165ms] ease-out motion-reduce:transition-none motion-reduce:translate-y-0 ${open ? "pointer-events-auto visible translate-y-0 opacity-100" : "pointer-events-none invisible -translate-y-1 opacity-0"}`}
      >
        {MARKET_LIST.map((option, index) => {
          const selected = bag.region === option.code;
          return (
            <button
              key={option.code}
              ref={(el) => { optionRefs.current[index] = el; }}
              type="button"
              role="option"
              tabIndex={open ? 0 : -1}
              aria-selected={selected}
              data-testid={`region-option-${option.code.toLowerCase()}`}
              onClick={() => {
                bag.setRegion(option.code);
                setOpen(false);
                triggerRef.current?.focus();
              }}
              onKeyDown={(event) => handleOptionKeyDown(event, index)}
              className="flex h-[40px] w-full items-center justify-between px-4 text-left transition-colors duration-150 hover:bg-[#582D40]/[0.04] focus-visible:bg-[#582D40]/[0.05] focus-visible:outline-none"
            >
              <span className={`text-[14px] leading-none text-[#582D40] ${selected ? "font-medium" : "font-normal"}`}>
                {option.displayName}
              </span>
              <span className="ml-3 flex shrink-0 items-center gap-2.5">
                <span className="text-[13px] font-normal leading-none text-[#582D40]/70">
                  {option.currencySymbol}
                </span>
                <span className="inline-flex w-3.5 items-center justify-center">
                  {selected && <Check size={13} strokeWidth={1.75} aria-hidden="true" className="text-[#582D40]" />}
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function SiteHeader({ overlay = false }: { overlay?: boolean }) {
  const bag = useBag();
  const { openFaq, closeFaq } = useFaqDrawer();
  const [location, setLocation] = useLocation();
  const previewMode = getDevHeaderPreview();
  const [menu, setMenu] = useState(previewMode === "mobile-menu");
  const [search, setSearch] = useState(false);
  const [query, setQuery] = useState("");
  const isHomeOverlay = overlay && location === "/";
  const [heroVisible, setHeroVisible] = useState(isHomeOverlay);
  useEffect(() => {
    if (!isHomeOverlay) {
      setHeroVisible(false);
      return;
    }
    const hero = document.querySelector(".home-hero");
    if (!hero) {
      setHeroVisible(false);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => setHeroVisible(entry.isIntersecting), { threshold: 0 });
    observer.observe(hero);
    return () => observer.disconnect();
  }, [isHomeOverlay, location]);
  const compactHomeHeader = isHomeOverlay && !heroVisible;
  const isTransparentOverlay = overlay && !compactHomeHeader;
  const interactiveHover = isTransparentOverlay ? "transition-opacity hover:opacity-80" : "transition-opacity hover:opacity-75";
  const displayBagCount = previewMode === "cart-items" && bag.count === 0 ? 2 : bag.count;
  return <>
    <header data-compact={compactHomeHeader} className={isHomeOverlay ? `site-header-home fixed inset-x-0 top-0 z-40 border-b transition-colors duration-300 ${compactHomeHeader ? "border-[#582D40]/[0.14] bg-[#F8F1E6] text-[#582D40] shadow-[0_4px_20px_rgba(46,38,34,.05)]" : "border-[#F7F3EE]/15 bg-transparent text-[#F7F3EE]"}` : overlay ? "absolute inset-x-0 top-0 z-40 border-b border-[#F7F3EE]/15 bg-transparent text-[#F7F3EE]" : "sticky top-0 z-40 border-b border-[#582D40]/[0.14] bg-[#F8F1E6] text-[#582D40]"}>
      <div className={`mx-auto flex max-w-7xl items-center justify-between gap-1 px-2 sm:px-5 md:px-10 ${isHomeOverlay ? "min-h-12 md:min-h-[62.4px]" : "min-h-[76px] md:min-h-[96px]"}`}>
         <Link href="/" aria-label="Lora & Me home" className="inline-flex shrink-0 transition-opacity duration-200 visible opacity-100"><BrandLogo inverse={isTransparentOverlay} colourway /></Link>
        <nav className="hidden items-center gap-7 text-sm font-medium lg:flex">
          <div className="group relative py-5">
            <Link href="/shop" className={`inline-flex items-center gap-1 ${interactiveHover}`}>Shop</Link>
            <div className="invisible absolute left-0 top-full z-50 min-w-48 border border-[#582D40]/[0.14] bg-[#F8F1E6] p-2 text-[#582D40] opacity-0 shadow-md transition-opacity group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
              {categories.map(([label, category]) => <Link key={label} href={category ? `/shop?category=${category}` : "/shop"} className="block px-3 py-2.5 text-sm transition-colors hover:bg-[#F7EBC0]/65">{label}</Link>)}
            </div>
          </div>
          <Link href="/gift-guide" className={interactiveHover}>Gift guide</Link>
          <Link href="/our-story" className={interactiveHover}>Our story</Link>
          <a
            href={`${import.meta.env.BASE_URL}faq`}
            onClick={(event) => {
              if (!event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey && event.button === 0) {
                event.preventDefault();
                bag.setOpen(false);
                setSearch(false);
                setMenu(false);
                openFaq(event.currentTarget);
              }
            }}
            className={interactiveHover}
            data-testid="header-faq-trigger"
          >
            FAQ
          </a>
        </nav>
        <div className="flex shrink-0 items-center gap-0.5 sm:gap-1 lg:gap-7">
          <div className="hidden lg:block"><RegionDropdown inverse={isTransparentOverlay} initialOpen={previewMode === "region"} /></div>
          <button
            type="button"
            onClick={() => { closeFaq(); setSearch(true); }}
            aria-label="Search the collection"
            className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center focus-visible:outline focus-visible:outline-1 focus-visible:outline-current focus-visible:outline-offset-2 lg:min-h-0 lg:min-w-0 lg:p-1 ${interactiveHover}`}
            data-testid="button-search"
          >
            <Search size={20} strokeWidth={1.6} />
          </button>
          <button
            type="button"
            onClick={() => { closeFaq(); bag.setOpen(true); }}
            aria-label={displayBagCount > 0 ? `Shopping cart, ${displayBagCount} items` : "Shopping cart"}
            className={`relative inline-flex min-h-[44px] min-w-[44px] items-center justify-center focus-visible:outline focus-visible:outline-1 focus-visible:outline-current focus-visible:outline-offset-2 lg:min-h-0 lg:min-w-0 lg:p-1 ${interactiveHover}`}
            data-testid="button-open-bag"
          >
            <ShoppingCart size={20} strokeWidth={1.6} />
            {displayBagCount > 0 && (
              <span
                aria-hidden="true"
                className={`absolute right-1.5 top-1.5 grid h-4 min-w-4 place-items-center rounded-full px-1 text-[10px] font-medium leading-none lg:-right-2 lg:-top-1.5 ${isTransparentOverlay ? "bg-[#F7F3EE] text-[#582D40]" : "bg-[#582D40] text-[#F8F1E6]"}`}
              >
                {displayBagCount}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => { closeFaq(); setMenu(true); }}
            aria-label="Open menu"
            className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center focus-visible:outline focus-visible:outline-1 focus-visible:outline-current focus-visible:outline-offset-2 lg:hidden ${interactiveHover}`}
            data-testid="button-menu"
          >
            <Menu size={20} strokeWidth={1.6} />
          </button>
        </div>
      </div>
    </header>
    <Sheet open={menu} onOpenChange={setMenu}>
      <SheetContent side="right" className="w-[min(86vw,380px)] overflow-y-auto border-[#582D40]/[0.14] bg-[#F8F1E6] text-[#3D2C29]">
        <SheetTitle className="font-serif text-3xl font-normal text-[#582D40]">Come on in.</SheetTitle>
        <SheetDescription>Find the piece that feels like you.</SheetDescription>
        <nav className="mt-7 grid gap-1 text-[#582D40]">
          <p className="px-2 pb-1 text-xs uppercase tracking-[.12em] text-[#582D40]/60">Shop</p>
          {categories.map(([label, category]) => <Link key={label} href={category ? `/shop?category=${category}` : "/shop"} onClick={() => setMenu(false)} className="flex min-h-[44px] items-center px-2 text-lg">{label}</Link>)}
          <Link href="/gift-guide" onClick={() => setMenu(false)} className="mt-2 flex min-h-[44px] items-center border-t border-[#582D40]/[0.14] px-2 pt-2 text-lg">Gift guide</Link>
          <Link href="/our-story" onClick={() => setMenu(false)} className="flex min-h-[44px] items-center px-2 text-lg">Our story</Link>
          <a
            href={`${import.meta.env.BASE_URL}faq`}
            onClick={(event) => {
              if (!event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey && event.button === 0) {
                event.preventDefault();
                setMenu(false);
                bag.setOpen(false);
                openFaq(event.currentTarget);
              }
            }}
            className="flex min-h-[44px] items-center px-2 text-left text-lg"
            data-testid="mobile-menu-faq-trigger"
          >
            FAQ
          </a>
        </nav>
        <div className="mt-7 border-t border-[#582D40]/[0.14] pt-5" role="radiogroup" aria-label="Shopping region">
          <p className="mb-1.5 px-2 text-xs font-normal text-[#582D40]/65">Shopping region</p>
          <div className="grid">
            {MARKET_LIST.map((option) => {
              const selected = bag.region === option.code;
              return (
                <button
                  key={option.code}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  data-testid={`mobile-region-option-${option.code.toLowerCase()}`}
                  onClick={() => bag.setRegion(option.code)}
                  className="flex min-h-[44px] w-full items-center justify-between rounded-[2px] px-2 text-left transition-colors duration-150 hover:bg-[#582D40]/[0.04] focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#582D40] focus-visible:outline-offset-2"
                >
                  <span className={`text-[15px] leading-none text-[#582D40] ${selected ? "font-medium" : "font-normal"}`}>
                    {option.displayName}
                  </span>
                  <span className="ml-3 flex shrink-0 items-center gap-3">
                    <span className="text-[13px] font-normal leading-none text-[#582D40]/70">
                      {option.currencySymbol}
                    </span>
                    <span className="inline-flex w-4 items-center justify-center">
                      {selected && <Check size={14} strokeWidth={1.75} aria-hidden="true" className="text-[#582D40]" />}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </SheetContent>
    </Sheet>
    <Dialog open={search} onOpenChange={setSearch}><DialogContent className="max-w-lg border-[#582D40]/[0.14] bg-[#F8F1E6] p-6 text-[#3D2C29] sm:p-8">
      <DialogTitle className="font-serif text-3xl font-normal text-[#582D40]">Find your piece</DialogTitle><DialogDescription>Search by name or category.</DialogDescription>
      <form onSubmit={(event) => { event.preventDefault(); setSearch(false); setLocation(`/shop?q=${encodeURIComponent(query.trim())}`); }} className="mt-4 flex gap-2">
        <label className="sr-only" htmlFor="site-search">Search the collection</label><input autoFocus id="site-search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Try hoops or necklaces" className="min-w-0 flex-1 border-b border-[#582D40]/30 bg-transparent px-1 py-3 outline-none focus:border-[#582D40]" />
        <button className="bg-[#582D40] px-5 text-sm text-[#F8F1E6]">Search</button>
      </form>
    </DialogContent></Dialog>
  </>;
}

export function BagPanel() {
  const bag = useBag();
  const hasUnavailable = bag.checkout.unavailableItems.length > 0;
  const hasUnpriced = bag.checkout.unpricedItems.length > 0;
  return <Sheet open={bag.open} onOpenChange={bag.setOpen}>
    <SheetContent side="right" className="flex w-[92vw] max-w-md flex-col border-[#582D40]/[0.14] bg-[#F8F1E6] text-[#3D2C29]">
      <SheetTitle className="font-serif text-3xl font-normal text-[#582D40]">Your bag</SheetTitle>
      <SheetDescription>
        Shopping in {bag.market.displayName} ({bag.market.currency}). Saved in this browser only.
      </SheetDescription>
      {bag.lines.length ? <>
        <ul className="mt-4 flex-1 divide-y divide-[#582D40]/[0.14] overflow-y-auto">
          {bag.lines.map((line) => (
            <li key={line.id} className="flex gap-3 py-4">
              <img src={line.product.image} alt="" className="h-20 w-20 object-cover"/>
              <div className="min-w-0 flex-1">
                <p className="font-medium">{line.product.name}</p>
                <p className="mt-1 text-xs text-[#3D2C29]/65">{line.pricing.formatted}</p>
                <div className="mt-3 flex items-center gap-3">
                  <button aria-label={`Decrease ${line.product.name} quantity`} onClick={() => bag.setQty(line.id, line.qty - 1)}>−</button>
                  <span>{line.qty}</span>
                  <button aria-label={`Increase ${line.product.name} quantity`} onClick={() => bag.setQty(line.id, line.qty + 1)}>+</button>
                  <button aria-label={`Remove ${line.product.name}`} className="ml-auto underline" onClick={() => bag.setQty(line.id, 0)}>Remove</button>
                </div>
              </div>
              <span className="text-sm whitespace-nowrap">{line.lineTotal !== null ? bag.fmt(line.lineTotal) : line.pricing.formatted}</span>
            </li>
          ))}
        </ul>
        {(hasUnavailable || hasUnpriced) && (
          <div className="mb-3 rounded-[2px] border border-[#582D40]/15 bg-[#582D40]/[0.04] px-3.5 py-2.5 text-xs leading-relaxed text-[#582D40]">
            {hasUnavailable
              ? `Some items in your bag are not available in ${bag.market.displayName}. Your items remain saved here if you switch back.`
              : `${bag.market.currency} pricing is not yet confirmed for ${bag.checkout.unpricedItems.length === bag.lines.length ? "these items" : "some items in your bag"}. Your saved items have not been removed.`}
          </div>
        )}
        <GiftCardEditor idPrefix="shared-bag"/>
        <div className="border-t border-[#582D40]/15 pt-4">
          <div className="flex justify-between font-medium">
            <span>Subtotal</span>
            <span data-testid="bag-subtotal">{bag.total !== null ? bag.fmt(bag.total) : `${bag.market.currency} price TBC`}</span>
          </div>
          <p className="mt-3 text-xs text-[#3D2C29]/65" data-testid="bag-checkout-notice">
            {bag.checkout.customerMessage}
          </p>
        </div>
      </> : <div className="flex-1 pt-8">
        <p className="font-serif text-2xl text-[#582D40]">A little room for something lovely.</p>
        <Link href="/shop" onClick={() => bag.setOpen(false)} className="mt-4 inline-block text-[#582D40] underline underline-offset-4">Browse the collection</Link>
        {bag.market.checkout.reason === "international_launch_restricted" && (
          <p className="mt-6 text-xs text-[#3D2C29]/65" data-testid="bag-checkout-notice">{bag.market.checkout.customerMessage}</p>
        )}
      </div>}
    </SheetContent>
  </Sheet>;
}

