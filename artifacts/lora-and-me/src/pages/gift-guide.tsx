import { useEffect, useMemo, useState } from "react";
import { Link } from "wouter";
import { ArrowRight } from "lucide-react";
import { products, type Mood, type Product } from "@/data/products";
import { useBag } from "@/hooks/use-bag";
import { ProductCard } from "@/components/product-card";
import { GiftCardEditor } from "@/components/gift-card-editor";
import { SiteHeader, BagPanel } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

const occasionMood: Record<string, Mood> = { Birthday: "gift", "Thank you": "everyday", Anniversary: "date-night", "Just because": "everyday" };
const recipientCategories: Record<string, string[]> = { Partner: ["necklaces", "earrings"], Friend: ["earrings", "rings"], Mum: ["bracelets", "necklaces"], "For me": ["rings", "earrings"] };

export default function GiftGuide() {
  useEffect(() => {
    document.title = "Gift guide | Lora & Me";
    document.querySelector('meta[name="description"]')?.setAttribute("content", "Choose a jewelry gift by recipient, occasion and budget, with an optional handwritten card.");
    window.scrollTo(0, 0);
  }, []);
  const bag = useBag();
  const [recipient, setRecipient] = useState("Partner");
  const [occasion, setOccasion] = useState("Birthday");
  const [budget, setBudget] = useState("80");
  const limit = Math.max(0, Number(budget) || 0);
  const hasConfirmedMarketPrices = useMemo(() => products.some((product) => bag.priceOf(product) !== null), [bag.region]);
  const giftIdeas = useMemo(() => products.filter((product) => {
    const amount = bag.priceOf(product);
    return hasConfirmedMarketPrices ? amount !== null && amount <= limit : true;
  }).sort((a, b) => {
    const score = (product: Product) => (product.moods.includes(occasionMood[occasion]) ? 3 : 0) + (recipientCategories[recipient].includes(product.category) ? 2 : 0) + (product.featured ? 1 : 0);
    return score(b) - score(a) || a.id.localeCompare(b.id);
  }).slice(0, 6), [bag.region, hasConfirmedMarketPrices, occasion, recipient, limit]);
  const reset = () => { setRecipient("Partner"); setOccasion("Birthday"); setBudget("80"); };
  return <div className="min-h-[100dvh] bg-[#F7F3EE] text-[#2E2622]"><SiteHeader/>
    <main>
      <section className="bg-[#4A4D32] text-[#F7F3EE]">
        <div className="mx-auto max-w-7xl px-5 py-10 md:px-10 md:py-16"><Link href="/" className="text-xs text-[#F7F3EE]/70 hover:text-[#F7F3EE]">Lora &amp; Me / Home</Link><h1 className="mt-5 max-w-3xl text-4xl leading-tight md:text-6xl">A good gift, without the guesswork.</h1><p className="mt-4 max-w-xl text-base leading-relaxed text-[#F7F3EE]/75">Tell me who it’s for and what you have in mind. I’ll keep every suggestion within your budget.</p></div>
      </section>
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-10 md:grid-cols-[.7fr_1.3fr] md:gap-16 md:px-10 md:py-14">
        <aside>
          <h2 className="text-2xl">A few details</h2>
          <p className="mt-2 text-sm leading-relaxed text-[#2E2622]/65">Suggestions update as you choose. Nothing is reserved or ordered in this preview.</p>
          <div className="mt-6 grid gap-4">
            <label className="grid gap-2 text-sm font-medium">Who’s it for?<select value={recipient} onChange={(event) => setRecipient(event.target.value)} className="min-h-12 border border-[#2E2622]/20 bg-transparent px-3 font-normal outline-none focus:border-[#4A4D32]" data-testid="select-gift-recipient">{["Partner", "Friend", "Mum", "For me"].map((item) => <option key={item}>{item}</option>)}</select></label>
            <label className="grid gap-2 text-sm font-medium">What’s the occasion?<select value={occasion} onChange={(event) => setOccasion(event.target.value)} className="min-h-12 border border-[#2E2622]/20 bg-transparent px-3 font-normal outline-none focus:border-[#4A4D32]" data-testid="select-gift-occasion">{["Birthday", "Thank you", "Anniversary", "Just because"].map((item) => <option key={item}>{item}</option>)}</select></label>
            <label className="grid gap-2 text-sm font-medium">Your budget<div className="flex border border-[#2E2622]/20 focus-within:border-[#4A4D32]"><span className="px-3 py-3 text-sm text-[#2E2622]/60">{bag.market.currencySymbol}</span><input type="number" min="0" step="1" value={budget} onChange={(event) => setBudget(event.target.value)} className="min-h-12 w-full bg-transparent px-2 outline-none" aria-label={`Budget in ${bag.currency}`} data-testid="input-gift-budget"/></div></label>
          </div>
          <div className="mt-5"><GiftCardEditor idPrefix="gift-guide"/></div>
          <button onClick={reset} className="mt-3 text-sm underline underline-offset-4" data-testid="button-reset-gift">Reset choices</button>
        </aside>
        <section>
          <div className="flex items-end justify-between gap-4 border-b border-[#2E2622]/15 pb-4"><div><p className="text-sm text-[#6B6E4A]">Chosen with you in mind</p><h2 className="mt-1 text-2xl">{!hasConfirmedMarketPrices ? `${giftIdeas.length} ideas (${bag.currency} pricing TBC)` : giftIdeas.length ? `${giftIdeas.length} ideas under ${bag.fmt(limit)}` : "A little rethink?"}</h2></div></div>
          {giftIdeas.length ? <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-9 md:grid-cols-3 md:gap-x-6">{giftIdeas.map((product) => <ProductCard key={product.id} p={product} price={bag.formatPrice(product)} onAdd={() => bag.add(product.id)}/>)}</div> :
            <div className="mt-6 border border-[#2E2622]/10 bg-[#E6E4D6]/40 p-7"><p className="font-serif text-2xl">Nothing fits that amount just yet.</p><p className="mt-2 text-sm leading-relaxed text-[#2E2622]/65">Try a little more room in the budget. I’ll never show something over your limit.</p><button onClick={() => setBudget("80")} className="mt-4 border-b border-[#4A4D32] pb-1 text-sm">Reset budget to {bag.market.currencySymbol}80</button></div>}
          <Link href="/shop" className="mt-8 inline-flex items-center gap-2 text-sm underline underline-offset-4">Browse all pieces <ArrowRight size={14}/></Link>
        </section>
      </div>
      <p className="mx-auto max-w-7xl px-5 pb-10 text-xs text-[#2E2622]/55 md:px-10">Sample products, prices and policies. The saved card note stays in this browser; checkout is not live.</p>
    </main><SiteFooter/><BagPanel/>
  </div>;
}
