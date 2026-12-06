import { useEffect, useState } from "react";
import { Link, useLocation } from "wouter";
import { Menu, Search, ShoppingBag } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { BrandLogo } from "@/components/brand-logo";
import { useBag } from "@/hooks/use-bag";
import { GiftCardEditor } from "@/components/gift-card-editor";

const categories = [["All", ""], ["Necklaces", "necklaces"], ["Earrings", "earrings"], ["Rings", "rings"], ["Bracelets", "bracelets"]] as const;

function CurrencyChoices({ className = "" }: { className?: string }) {
  const bag = useBag();
  return <div aria-label="Currency" className={`flex w-fit overflow-hidden rounded border border-[#3D2C29]/35 text-xs ${className}`}>
    {(["RM", "SGD"] as const).map((currency) => <button key={currency} onClick={() => bag.setCurrency(currency)} aria-pressed={bag.currency === currency} className={`px-2.5 py-1.5 transition-colors ${bag.currency === currency ? "bg-[#66364D] text-[#F8F1E6]" : "hover:bg-[#F5E5A8] hover:text-[#66364D]"}`}>{currency}</button>)}
  </div>;
}

export function SiteHeader({ overlay = false }: { overlay?: boolean }) {
  const bag = useBag();
  const [location, setLocation] = useLocation();
  const [menu, setMenu] = useState(false);
  const [search, setSearch] = useState(false);
  const [query, setQuery] = useState("");
  const [faq, setFaq] = useState(false);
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
  const headerHover = overlay && !compactHomeHeader
    ? "hover:text-[#F5E5A8]"
    : "hover:bg-[#F5E5A8] hover:text-[#66364D]";
  return <>
    <header className={isHomeOverlay ? `site-header-home fixed inset-x-0 top-0 z-40 border-b transition-colors duration-300 ${compactHomeHeader ? "border-[#3D2C29]/15 bg-[#F8F1E6]/95 text-[#3D2C29] shadow-[0_4px_20px_rgba(61,44,41,.08)] backdrop-blur" : "border-[#F8F1E6]/40 bg-gradient-to-b from-[#66364D]/85 to-transparent text-[#F8F1E6]"}` : overlay ? "absolute inset-x-0 top-0 z-40 border-b border-[#F8F1E6]/40 bg-gradient-to-b from-[#66364D]/85 to-transparent text-[#F8F1E6]" : "sticky top-0 z-40 border-b border-[#3D2C29]/15 bg-[#F8F1E6]/95 backdrop-blur"}>
      <div className={`mx-auto flex max-w-7xl items-center justify-between gap-1 px-2 sm:px-5 md:px-10 ${isHomeOverlay ? "min-h-12 md:min-h-[62.4px]" : "min-h-[76px] md:min-h-[96px]"}`}>
        <Link href="/" aria-label="Lora & Me home" aria-hidden={isHomeOverlay && heroVisible ? true : undefined} tabIndex={isHomeOverlay && heroVisible ? -1 : undefined} className={`inline-flex shrink-0 transition-opacity duration-200 ${isHomeOverlay && heroVisible ? "pointer-events-none invisible opacity-0" : "visible opacity-100"}`}><BrandLogo inverse={overlay && !compactHomeHeader} /></Link>
        <nav className="hidden items-center gap-7 text-sm font-medium lg:flex">
          <div className="group relative py-5">
            <Link href="/shop" className={`inline-flex items-center gap-1 ${headerHover}`}>Shop</Link>
            <div className="invisible absolute left-0 top-full z-50 min-w-48 border border-[#3D2C29]/15 bg-[#F8F1E6] p-2 text-[#3D2C29] opacity-0 shadow-md transition-opacity group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
              {categories.map(([label, category]) => <Link key={label} href={category ? `/shop?category=${category}` : "/shop"} className="block px-3 py-2.5 text-sm hover:bg-[#F5E5A8]">{label}</Link>)}
            </div>
          </div>
          <Link href="/gift-guide" className={headerHover}>Gift guide</Link>
          <a href={`${import.meta.env.BASE_URL}#story`} className={headerHover}>Our story</a>
          <button onClick={() => setFaq(true)} className={headerHover}>FAQ</button>
        </nav>
        <div className="flex shrink-0 items-center gap-0.5 sm:gap-1.5">
          <div className="hidden sm:block"><CurrencyChoices /></div>
          <button onClick={() => setSearch(true)} aria-label="Search the collection" className={`p-2.5 ${headerHover}`} data-testid="button-search"><Search size={18} strokeWidth={1.6}/></button>
          <button onClick={() => bag.setOpen(true)} aria-label={`Open bag, ${bag.count} items`} className={`relative p-2.5 ${headerHover}`} data-testid="button-open-bag"><ShoppingBag size={18} strokeWidth={1.6}/>{bag.count > 0 && <span className="absolute right-0.5 top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-[#66364D] px-1 text-[9px] text-[#F8F1E6]">{bag.count}</span>}</button>
          <button onClick={() => setMenu(true)} aria-label="Open menu" className="p-2.5 lg:hidden" data-testid="button-menu"><Menu size={19} strokeWidth={1.6}/></button>
        </div>
      </div>
    </header>
    <Sheet open={menu} onOpenChange={setMenu}>
      <SheetContent side="right" className="w-[min(86vw,380px)] border-[#3D2C29]/15 bg-[#F8F1E6] text-[#3D2C29]">
        <SheetTitle className="font-serif text-3xl font-normal">Come on in.</SheetTitle>
        <SheetDescription>Find the piece that feels like you.</SheetDescription>
        <nav className="mt-7 grid gap-1">
          <p className="px-2 pb-1 text-xs uppercase tracking-[.12em] text-[#3D2C29]">Shop</p>
          {categories.map(([label, category]) => <Link key={label} href={category ? `/shop?category=${category}` : "/shop"} onClick={() => setMenu(false)} className="px-2 py-2.5 text-lg">{label}</Link>)}
          <Link href="/gift-guide" onClick={() => setMenu(false)} className="mt-2 border-t border-[#3D2C29]/20 px-2 pt-4 text-lg">Gift guide</Link>
          <a href={`${import.meta.env.BASE_URL}#story`} onClick={() => setMenu(false)} className="px-2 py-2.5 text-lg">Our story</a>
          <button onClick={() => { setMenu(false); setFaq(true); }} className="px-2 py-2.5 text-left text-lg">FAQ</button>
        </nav>
        <div className="mt-7 border-t border-[#3D2C29]/15 pt-5"><p className="mb-2 text-xs uppercase tracking-[.12em] text-[#3D2C29]">Currency</p><CurrencyChoices/></div>
      </SheetContent>
    </Sheet>
    <Dialog open={search} onOpenChange={setSearch}><DialogContent className="max-w-lg border-[#3D2C29]/15 bg-[#F8F1E6] p-6 text-[#3D2C29] sm:p-8">
      <DialogTitle className="font-serif text-3xl font-normal">Find your piece</DialogTitle><DialogDescription>Search by name or category.</DialogDescription>
      <form onSubmit={(event) => { event.preventDefault(); setSearch(false); setLocation(`/shop?q=${encodeURIComponent(query.trim())}`); }} className="mt-4 flex gap-2">
        <label className="sr-only" htmlFor="site-search">Search the collection</label><input autoFocus id="site-search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Try hoops or necklaces" className="min-w-0 flex-1 border-b border-[#3D2C29]/40 bg-transparent px-1 py-3 outline-none focus:border-[#66364D]" />
        <button className="bg-[#66364D] px-5 text-sm text-[#F8F1E6]">Search</button>
      </form>
    </DialogContent></Dialog>
    <Dialog open={faq} onOpenChange={setFaq}><DialogContent className="max-w-lg border-[#3D2C29]/15 bg-[#F8F1E6] p-7 text-[#3D2C29] sm:p-9">
      <DialogTitle className="font-serif text-3xl font-normal">A few useful things</DialogTitle><DialogDescription>What to know before you choose.</DialogDescription>
      <div className="mt-3 divide-y divide-[#3D2C29]/15 text-sm leading-relaxed">
        <p className="py-4"><strong>Can I order online?</strong><br/>Not yet. This is a shopping preview; checkout is not live and no payment or order can be placed.</p>
        <p className="py-4"><strong>Are the product details final?</strong><br/>Product materials, prices and policies shown are samples pending supplier and business verification.</p>
        <p className="py-4"><strong>How can I reach Lora?</strong><br/>Instagram is the current contact channel.</p>
      </div>
    </DialogContent></Dialog>
  </>;
}

export function BagPanel() {
  const bag = useBag();
  return <Sheet open={bag.open} onOpenChange={bag.setOpen}>
    <SheetContent side="right" className="flex w-[92vw] max-w-md flex-col border-[#3D2C29]/15 bg-[#F8F1E6] text-[#3D2C29]">
      <SheetTitle className="font-serif text-3xl font-normal">Your bag</SheetTitle><SheetDescription>Saved in this browser only. Checkout is not live.</SheetDescription>
      {bag.lines.length ? <>
        <ul className="mt-4 flex-1 divide-y divide-[#3D2C29]/15 overflow-y-auto">{bag.lines.map((line) => <li key={line.id} className="flex gap-3 py-4"><img src={line.product.image} alt="" className="h-20 w-20 object-cover"/><div className="min-w-0 flex-1"><p className="font-medium">{line.product.name}</p><p className="mt-1 text-xs text-[#3D2C29]">{bag.fmt(bag.priceOf(line.product))}</p><div className="mt-3 flex items-center gap-3"><button aria-label={`Decrease ${line.product.name} quantity`} onClick={() => bag.setQty(line.id, line.qty - 1)}>−</button><span>{line.qty}</span><button aria-label={`Increase ${line.product.name} quantity`} onClick={() => bag.setQty(line.id, line.qty + 1)}>+</button><button aria-label={`Remove ${line.product.name}`} className="ml-auto underline" onClick={() => bag.setQty(line.id, 0)}>Remove</button></div></div><span className="text-sm">{bag.fmt(bag.priceOf(line.product) * line.qty)}</span></li>)}</ul>
        <GiftCardEditor idPrefix="shared-bag"/><div className="border-t border-[#3D2C29]/20 pt-4"><div className="flex justify-between font-medium"><span>Subtotal</span><span>{bag.fmt(bag.total)}</span></div><p className="mt-3 text-xs text-[#3D2C29]">Checkout is not available in this preview.</p></div>
      </> : <div className="flex-1 pt-8"><p className="font-serif text-2xl">A little room for something lovely.</p><Link href="/shop" onClick={() => bag.setOpen(false)} className="mt-4 inline-block underline underline-offset-4">Browse the collection</Link></div>}
    </SheetContent>
  </Sheet>;
}

