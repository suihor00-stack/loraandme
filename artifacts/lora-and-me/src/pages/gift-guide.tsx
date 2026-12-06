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
  const giftIdeas = useMemo(() => products.filter((product) => bag.priceOf(product) <= limit).sort((a, b) => {
    const score = (product: Product) => (product.moods.includes(occasionMood[occasion]) ? 3 : 0) + (recipientCategories[recipient].includes(product.category) ? 2 : 0) + (product.featured ? 1 : 0);
    return score(b) - score(a) || a.id.localeCompare(b.id);
  }).slice(0, 6), [bag.currency, occasion, recipient, limit]);
  const reset = () => { setRecipient("Partner"); setOccasion("Birthday"); setBudget("80"); };
  return <div className="min-h-[100dvh] bg-[#F8F1E6] text-[#3D2C29]"><SiteHeader/>
    <main>
      <section className="bg-[#66364D] text-[#F8F1E6]">
        <div className="mx-auto max-w-7xl px-5 py-10 md:px-10 md:py-16"><Link href="/" className="text-xs text-[#F8F1E6] underline underline-offset-2 hover:text-[#F5E5A8]">Lora &amp; Me / Home</Link><h1 className="mt-5 max-w-3xl text-4xl leading-tight md:text-6xl">A good gift, without the guesswork.</h1><p className="mt-4 max-w-xl text-base leading-relaxed text-[#F8F1E6]">Tell me who it’s for and what you have in mind. I’ll keep every suggestion within your budget.</p></div>
      </section>
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-10 md:grid-cols-[.7fr_1.3fr] md:gap-16 md:px-10 md:py-14">
        <aside>
          <h2 className="text-2xl">A few details</h2>
          <p className="mt-2 text-sm leading-relaxed text-[#3D2C29]">Suggestions update as you choose. Nothing is reserved or ordered in this preview.</p>
          <div className="mt-6 grid gap-4">
            <label className="grid gap-2 text-sm font-medium">Who’s it for?<select value={recipient} onChange={(event) => setRecipient(event.target.value)} className="min-h-12 border border-[#3D2C29]/35 bg-transparent px-3 font-normal outline-none focus:border-[#66364D]" data-testid="select-gift-recipient">{["Partner", "Friend", "Mum", "For me"].map((item) => <option key={item}>{item}</option>)}</select></label>
            <label className="grid gap-2 text-sm font-medium">What’s the occasion?<select value={occasion} onChange={(event) => setOccasion(event.target.value)} className="min-h-12 border border-[#3D2C29]/35 bg-transparent px-3 font-normal outline-none focus:border-[#66364D]" data-testid="select-gift-occasion">{["Birthday", "Thank you", "Anniversary", "Just because"].map((item) => <option key={item}>{item}</option>)}</select></label>
            <label className="grid gap-2 text-sm font-medium">Your budget<div className="flex border border-[#3D2C29]/35 focus-within:border-[#66364D]"><span className="px-3 py-3 text-sm text-[#3D2C29]">{bag.currency === "SGD" ? "S$" : "RM"}</span><input type="number" min="0" step="1" value={budget} onChange={(event) => setBudget(event.target.value)} className="min-h-12 w-full bg-transparent px-2 outline-none" aria-label={`Budget in ${bag.currency}`} data-testid="input-gift-budget"/></div></label>
          </div>
          <div className="mt-5"><GiftCardEditor idPrefix="gift-guide"/></div>
          <button onClick={reset} className="mt-3 text-sm underline underline-offset-4" data-testid="button-reset-gift">Reset choices</button>
        </aside>
        <section>
          <div className="flex items-end justify-between gap-4 border-b border-[#3D2C29]/20 pb-4"><div><p className="text-sm text-[#66364D]">Chosen with you in mind</p><h2 className="mt-1 text-2xl">{giftIdeas.length ? `${giftIdeas.length} ideas under ${bag.fmt(limit)}` : "A little rethink?"}</h2></div></div>
          {giftIdeas.length ? <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-9 md:grid-cols-3 md:gap-x-6">{giftIdeas.map((product) => <ProductCard key={product.id} p={product} price={bag.fmt(bag.priceOf(product))} onAdd={() => bag.add(product.id)}/>)}</div> :
            <div className="mt-6 border border-[#3D2C29]/15 bg-[#F8F1E6] p-7"><p className="font-serif text-2xl">Nothing fits that amount just yet.</p><p className="mt-2 text-sm leading-relaxed text-[#3D2C29]">Try a little more room in the budget. I’ll never show something over your limit.</p><button onClick={() => setBudget("80")} className="mt-4 border-b border-[#66364D] pb-1 text-sm">Reset budget to {bag.currency === "SGD" ? "S$80" : "RM80"}</button></div>}
          <Link href="/shop" className="mt-8 inline-flex items-center gap-2 text-sm underline underline-offset-4">Browse all pieces <ArrowRight size={14}/></Link>
        </section>
      </div>
      <p className="mx-auto max-w-7xl px-5 pb-10 text-xs text-[#3D2C29] md:px-10">Sample products, prices and policies. The saved card note stays in this browser; checkout is not live.</p>
    </main><SiteFooter/><BagPanel/>
  </div>;
}
