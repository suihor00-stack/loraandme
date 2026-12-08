import { useEffect, useState } from "react";
import { Link, useLocation } from "wouter";
import { Menu, Search, ShoppingBag } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { BrandLogo } from "@/components/brand-logo";
import { useBag } from "@/hooks/use-bag";
import { useFaqDrawer } from "@/hooks/use-faq-drawer";
import { GiftCardEditor } from "@/components/gift-card-editor";

const categories = [["All", ""], ["Necklaces", "necklaces"], ["Earrings", "earrings"], ["Rings", "rings"], ["Bracelets", "bracelets"]] as const;

function CurrencyChoices({ className = "" }: { className?: string }) {
  const bag = useBag();
  return <div aria-label="Currency" className={`flex w-fit overflow-hidden rounded border border-[#2E2622]/20 text-xs ${className}`}>
    {(["RM", "SGD"] as const).map((currency) => <button key={currency} onClick={() => bag.setCurrency(currency)} aria-pressed={bag.currency === currency} className={`px-2.5 py-1.5 transition-colors ${bag.currency === currency ? "bg-[#4A4D32] text-[#F7F3EE]" : "hover:bg-[#E6E4D6]"}`}>{currency}</button>)}
  </div>;
}

export function SiteHeader({ overlay = false }: { overlay?: boolean }) {
  const bag = useBag();
  const { openFaq, closeFaq } = useFaqDrawer();
  const [location, setLocation] = useLocation();
  const [menu, setMenu] = useState(false);
  const [search, setSearch] = useState(false);
  const [query, setQuery] = useState("");
  const isHomeOverlay = overlay && location === "/";
  const burgundyColourway = isHomeOverlay && new URLSearchParams(window.location.search).get("palette") !== "original";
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
  return <>
    <header data-compact={compactHomeHeader} className={isHomeOverlay ? `site-header-home fixed inset-x-0 top-0 z-40 border-b transition-colors duration-300 ${compactHomeHeader ? "border-[#2E2622]/10 bg-[#F8F1E6]/95 text-[#2E2622] shadow-[0_4px_20px_rgba(46,38,34,.05)] backdrop-blur" : "border-[#F7F3EE]/15 bg-gradient-to-b from-[#202319]/35 to-transparent text-[#F7F3EE]"}` : overlay ? "absolute inset-x-0 top-0 z-40 border-b border-[#F7F3EE]/15 bg-gradient-to-b from-[#202319]/35 to-transparent text-[#F7F3EE]" : "sticky top-0 z-40 border-b border-[#2E2622]/10 bg-[#F7F3EE]/95 backdrop-blur"}>
      <div className={`mx-auto flex max-w-7xl items-center justify-between gap-1 px-2 sm:px-5 md:px-10 ${isHomeOverlay ? "min-h-12 md:min-h-[62.4px]" : "min-h-[76px] md:min-h-[96px]"}`}>
         <Link href="/" aria-label="Lora & Me home" aria-hidden={isHomeOverlay && heroVisible && !burgundyColourway ? true : undefined} tabIndex={isHomeOverlay && heroVisible && !burgundyColourway ? -1 : undefined} className={`inline-flex shrink-0 transition-opacity duration-200 ${isHomeOverlay && heroVisible && !burgundyColourway ? "pointer-events-none invisible opacity-0" : "visible opacity-100"}`}><BrandLogo inverse={overlay && !compactHomeHeader} colourway={burgundyColourway} /></Link>
        <nav className="hidden items-center gap-7 text-sm font-medium lg:flex">
          <div className="group relative py-5">
            <Link href="/shop" className="inline-flex items-center gap-1 hover:text-[#6B6E4A]">Shop</Link>
            <div className="invisible absolute left-0 top-full z-50 min-w-48 border border-[#2E2622]/10 bg-[#F7F3EE] p-2 text-[#2E2622] opacity-0 shadow-md transition-opacity group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
              {categories.map(([label, category]) => <Link key={label} href={category ? `/shop?category=${category}` : "/shop"} className="block px-3 py-2.5 text-sm hover:bg-[#E6E4D6]">{label}</Link>)}
            </div>
          </div>
          <Link href="/gift-guide" className="hover:text-[#6B6E4A]">Gift guide</Link>
          <a href={`${import.meta.env.BASE_URL}#story`} className="hover:text-[#6B6E4A]">Our story</a>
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
            className="hover:text-[#6B6E4A]"
            data-testid="header-faq-trigger"
          >
            FAQ
          </a>
        </nav>
        <div className="flex shrink-0 items-center gap-0.5 sm:gap-1.5">
          <div className="hidden sm:block"><CurrencyChoices /></div>
          <button onClick={() => { closeFaq(); setSearch(true); }} aria-label="Search the collection" className="p-2.5 hover:text-[#6B6E4A]" data-testid="button-search"><Search size={18} strokeWidth={1.6}/></button>
          <button onClick={() => { closeFaq(); bag.setOpen(true); }} aria-label={`Open bag, ${bag.count} items`} className="relative p-2.5 hover:text-[#6B6E4A]" data-testid="button-open-bag"><ShoppingBag size={18} strokeWidth={1.6}/>{bag.count > 0 && <span className="absolute right-0.5 top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-[#4A4D32] px-1 text-[9px] text-[#F7F3EE]">{bag.count}</span>}</button>
          <button onClick={() => { closeFaq(); setMenu(true); }} aria-label="Open menu" className="p-2.5 lg:hidden" data-testid="button-menu"><Menu size={19} strokeWidth={1.6}/></button>
        </div>
      </div>
    </header>
    <Sheet open={menu} onOpenChange={setMenu}>
      <SheetContent side="right" className="w-[min(86vw,380px)] border-[#2E2622]/10 bg-[#F7F3EE]">
        <SheetTitle className="font-serif text-3xl font-normal">Come on in.</SheetTitle>
        <SheetDescription>Find the piece that feels like you.</SheetDescription>
        <nav className="mt-7 grid gap-1">
          <p className="px-2 pb-1 text-xs uppercase tracking-[.12em] text-[#2E2622]/50">Shop</p>
          {categories.map(([label, category]) => <Link key={label} href={category ? `/shop?category=${category}` : "/shop"} onClick={() => setMenu(false)} className="px-2 py-2.5 text-lg">{label}</Link>)}
          <Link href="/gift-guide" onClick={() => setMenu(false)} className="mt-2 border-t border-[#2E2622]/10 px-2 pt-4 text-lg">Gift guide</Link>
          <a href={`${import.meta.env.BASE_URL}#story`} onClick={() => setMenu(false)} className="px-2 py-2.5 text-lg">Our story</a>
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
            className="px-2 py-2.5 text-left text-lg"
            data-testid="mobile-menu-faq-trigger"
          >
            FAQ
          </a>
        </nav>
        <div className="mt-7 border-t border-[#2E2622]/10 pt-5"><p className="mb-2 text-xs uppercase tracking-[.12em] text-[#2E2622]/50">Currency</p><CurrencyChoices/></div>
      </SheetContent>
    </Sheet>
    <Dialog open={search} onOpenChange={setSearch}><DialogContent className="max-w-lg border-[#2E2622]/10 bg-[#F7F3EE] p-6 sm:p-8">
      <DialogTitle className="font-serif text-3xl font-normal">Find your piece</DialogTitle><DialogDescription>Search by name or category.</DialogDescription>
      <form onSubmit={(event) => { event.preventDefault(); setSearch(false); setLocation(`/shop?q=${encodeURIComponent(query.trim())}`); }} className="mt-4 flex gap-2">
        <label className="sr-only" htmlFor="site-search">Search the collection</label><input autoFocus id="site-search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Try hoops or necklaces" className="min-w-0 flex-1 border-b border-[#2E2622]/30 bg-transparent px-1 py-3 outline-none focus:border-[#4A4D32]" />
        <button className="bg-[#4A4D32] px-5 text-sm text-[#F7F3EE]">Search</button>
      </form>
    </DialogContent></Dialog>
  </>;
}

export function BagPanel() {
  const bag = useBag();
  return <Sheet open={bag.open} onOpenChange={bag.setOpen}>
    <SheetContent side="right" className="flex w-[92vw] max-w-md flex-col border-[#2E2622]/10 bg-[#F7F3EE]">
      <SheetTitle className="font-serif text-3xl font-normal">Your bag</SheetTitle><SheetDescription>Saved in this browser only. Checkout is not live.</SheetDescription>
      {bag.lines.length ? <>
        <ul className="mt-4 flex-1 divide-y divide-[#2E2622]/10 overflow-y-auto">{bag.lines.map((line) => <li key={line.id} className="flex gap-3 py-4"><img src={line.product.image} alt="" className="h-20 w-20 object-cover"/><div className="min-w-0 flex-1"><p className="font-medium">{line.product.name}</p><p className="mt-1 text-xs text-[#2E2622]/60">{bag.fmt(bag.priceOf(line.product))}</p><div className="mt-3 flex items-center gap-3"><button aria-label={`Decrease ${line.product.name} quantity`} onClick={() => bag.setQty(line.id, line.qty - 1)}>−</button><span>{line.qty}</span><button aria-label={`Increase ${line.product.name} quantity`} onClick={() => bag.setQty(line.id, line.qty + 1)}>+</button><button aria-label={`Remove ${line.product.name}`} className="ml-auto underline" onClick={() => bag.setQty(line.id, 0)}>Remove</button></div></div><span className="text-sm">{bag.fmt(bag.priceOf(line.product) * line.qty)}</span></li>)}</ul>
        <GiftCardEditor idPrefix="shared-bag"/><div className="border-t border-[#2E2622]/15 pt-4"><div className="flex justify-between font-medium"><span>Subtotal</span><span>{bag.fmt(bag.total)}</span></div><p className="mt-3 text-xs text-[#2E2622]/55">Checkout is not available in this preview.</p></div>
      </> : <div className="flex-1 pt-8"><p className="font-serif text-2xl">A little room for something lovely.</p><Link href="/shop" onClick={() => bag.setOpen(false)} className="mt-4 inline-block underline underline-offset-4">Browse the collection</Link></div>}
    </SheetContent>
  </Sheet>;
}

