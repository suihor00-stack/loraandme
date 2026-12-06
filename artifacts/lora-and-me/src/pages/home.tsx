import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import { Link } from "wouter";
import { products, type Product } from "@/data/products";
import { useBag } from "@/hooks/use-bag";
import { ProductCard } from "@/components/product-card";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader, BagPanel } from "@/components/site-header";
import { LegacySocialProof } from "@/components/legacy-social-proof";

const base = import.meta.env.BASE_URL;
const image = (file: string) => `${base}images/${file}`;
const picks = ["little-heart", "pearl-drop", "stack-trio", "starry-bracelet", "huggie-hoops", "layer-set"];
const secondLooks: Record<string, string> = {
  "little-heart": "m1.jpg", "pearl-drop": "illustrative-model-deep.jpg", "stack-trio": "v2-hand.jpg",
  "starry-bracelet": "v2-wrist.jpg", "huggie-hoops": "illustrative-model-warm.jpg", "layer-set": "m4.jpg",
};
const recommendations: Record<string, string[]> = {
  Work: ["name-bar", "dome-ring", "pearl-bracelet"],
  Date: ["pearl-ring", "charm-bundle", "name-bar"],
  "Coffee with friends": ["dome-ring", "sparkle-studs", "pearl-ring"],
};
const days = ["Work", "Date", "Coffee with friends", "Gift"] as const;
type Day = typeof days[number];

export default function Home() {
  const bag = useBag();
  const [day, setDay] = useState<Day>("Work");
  const [email, setEmail] = useState("");
  const [newsletterPreview, setNewsletterPreview] = useState(false);
  useEffect(() => {
    document.title = "Lora & Me — Everyday gold, made to be worn";
    const meta = document.querySelector('meta[name="description"]') || document.head.appendChild(Object.assign(document.createElement("meta"), { name: "description" }));
    meta.setAttribute("content", "Everyday jewelry, chosen with care for Malaysia and Singapore.");
    const scrollToHash = () => {
      const target = document.getElementById(window.location.hash.slice(1));
      target?.scrollIntoView({ behavior: "instant" as ScrollBehavior, block: "start" });
    };
    const frame = requestAnimationFrame(scrollToHash);
    window.addEventListener("hashchange", scrollToHash);
    return () => { cancelAnimationFrame(frame); window.removeEventListener("hashchange", scrollToHash); };
  }, []);
  const featured = picks.map((id) => products.find((product) => product.id === id)).filter((product): product is Product => !!product);
  const price = (product: Product) => bag.fmt(bag.priceOf(product));

  return <div className="min-h-[100dvh] overflow-x-clip bg-[#F7F3EE] text-[#2E2622]">
    <SiteHeader/>
    <main id="top">
      <section className="mx-auto grid max-w-7xl items-center gap-10 px-5 pb-14 pt-10 md:grid-cols-[.95fr_1.05fr] md:gap-16 md:px-10 md:pb-20 md:pt-16">
        <div className="order-1">
          <p className="rise label text-[#6B6E4A]">Everyday gold · Malaysia &amp; Singapore</p>
          <h1 className="rise mt-5 max-w-xl text-[3.15rem] leading-[1.02] tracking-[-.04em] sm:text-6xl lg:text-[5.2rem]" style={{ animationDelay: "100ms" }}>Little pieces,<br/><em className="italic">everyday you.</em></h1>
          <p className="rise mt-6 max-w-md text-lg leading-relaxed text-[#2E2622]/75" style={{ animationDelay: "180ms" }}>Pieces I wear, chosen for women who know what they like.</p>
          <div className="rise mt-8 flex flex-wrap gap-3" style={{ animationDelay: "260ms" }}>
            <a href="#picks" className="inline-flex items-center gap-2 bg-[#4A4D32] px-6 py-3.5 text-sm text-[#F7F3EE] transition-colors hover:bg-[#6B6E4A]">Shop Lora’s picks <ArrowRight size={15}/></a>
            <Link href="/shop" className="inline-flex items-center border border-[#2E2622]/25 px-6 py-3.5 text-sm hover:border-[#4A4D32]">Shop all pieces</Link>
          </div>
        </div>
        <div className="rise order-2 aspect-[4/4.3] overflow-hidden md:aspect-[4/4.5]" style={{ animationDelay: "120ms" }}><img src={image("v2-hero.jpg")} alt="Fine gold necklace worn at the collarbone in natural light" className="h-full w-full object-cover"/></div>
      </section>

      <section aria-label="Sample store policies" className="border-y border-[#2E2622]/10 bg-[#E6E4D6]/60">
        <p className="mx-auto max-w-7xl px-5 py-4 text-center text-[10px] leading-relaxed tracking-[.08em] md:px-10 md:text-xs">Free shipping in MY over RM150 · Ships to Singapore · 7-day exchange · Hypoallergenic <span className="mx-1 text-[#2E2622]/30">/</span> Sample policies, not yet confirmed</p>
      </section>

      <section id="picks" className="scroll-mt-24 py-16 md:py-24">
        <div className="mx-auto max-w-7xl px-5 md:px-10">
          <div className="mb-8 flex items-end justify-between gap-4 md:mb-11">
            <div><h2 className="text-4xl tracking-[-.035em] md:text-5xl">Lora’s Picks</h2><p className="mt-2 text-sm text-[#2E2622]/60">The six I keep reaching for.</p></div>
            <Link href="/shop" className="inline-flex shrink-0 items-center gap-1.5 border-b border-[#4A4D32]/45 pb-1 text-sm hover:border-[#4A4D32]">Shop all <ArrowRight size={14}/></Link>
          </div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-9 sm:gap-x-6 md:grid-cols-3 md:gap-x-8 md:gap-y-12">
            {featured.map((product) => <ProductCard key={product.id} p={product} price={price(product)} onAdd={() => bag.add(product.id)} variant="home" secondaryImage={image(secondLooks[product.id])}/>)}
          </div>
        </div>
      </section>

      <section id="today" className="scroll-mt-20 bg-[#4A4D32] py-14 text-[#F7F3EE] md:py-20">
        <div className="mx-auto max-w-7xl px-5 md:px-10">
          <div className="grid gap-5 md:grid-cols-[1fr_.7fr] md:items-end">
            <h2 className="max-w-2xl text-4xl leading-[1.05] tracking-[-.035em] md:text-6xl">Where are you going <em>today?</em></h2>
            <p className="max-w-md text-base leading-relaxed text-[#F7F3EE]/75">Pick the plan. I’ll point you to three things I’d wear.</p>
          </div>
          <div className="mt-7 flex flex-wrap gap-2" role="group" aria-label="Choose where you are going">
            {days.map((choice) => choice === "Gift" ? <Link key={choice} href="/gift-guide" className="border border-[#F7F3EE]/45 px-4 py-2.5 text-sm transition-colors hover:border-[#F7F3EE] hover:bg-[#F7F3EE] hover:text-[#4A4D32]">Gift</Link> : <button key={choice} onClick={() => setDay(choice)} aria-pressed={day === choice} className={`border px-4 py-2.5 text-sm transition-colors ${day === choice ? "border-[#F7F3EE] bg-[#F7F3EE] text-[#4A4D32]" : "border-[#F7F3EE]/45 hover:border-[#F7F3EE]"}`}>{choice}</button>)}
          </div>
          <p className="mt-5 text-sm text-[#F7F3EE]/65" aria-live="polite">For {day.toLowerCase()}, a small edit:</p>
          <div className="mt-3 grid gap-x-7 border-t border-[#F7F3EE]/20 sm:grid-cols-3">
            {recommendations[day].map((id, index) => {
              const product = products.find((item) => item.id === id)!;
              return <Link key={`${day}-${id}-${index}`} href={`/products/${id}`} className="group flex items-center justify-between gap-3 border-b border-[#F7F3EE]/20 py-4 text-sm hover:text-[#E6E4D6]">
                <span>{product.name}</span><span className="font-serif text-xl transition-transform group-hover:translate-x-1"><ArrowRight size={16}/></span>
              </Link>;
            })}
          </div>
          <p className="mt-6 max-w-2xl border-l border-[#D1BE9D] pl-4 text-sm leading-relaxed text-[#F7F3EE]/75">Lora’s note: I keep the everyday pieces close by the door. One small detail is usually all the outfit needs.</p>
        </div>
      </section>

      <section className="relative min-h-[420px] md:min-h-[620px]">
        <img src={image("v2-wide.jpg")} alt="Everyday gold huggie and fine rings in soft window light" className="absolute inset-0 h-full w-full object-cover"/>
        <div className="absolute inset-0 bg-gradient-to-t from-[#4A4D32]/60 via-transparent to-transparent"/>
        <div className="absolute bottom-8 left-5 right-5 text-[#F7F3EE] md:bottom-14 md:left-10"><p className="max-w-3xl text-4xl leading-tight md:text-6xl">Put it on in the morning.<br/><em>Forget it’s there.</em></p></div>
      </section>

      <section id="story" className="scroll-mt-20 bg-[#E6E4D6]/60 py-14 md:py-20">
        <div className="mx-auto grid max-w-7xl gap-7 px-5 md:grid-cols-[.38fr_1fr] md:gap-14 md:px-10">
          <p className="pt-1 text-sm text-[#6B6E4A]">A note from Lora</p>
          <div><h2 className="max-w-3xl text-3xl leading-tight md:text-5xl">Only what I’d wear</h2>
            <p className="mt-5 max-w-3xl text-base leading-relaxed text-[#2E2622]/75">Lora &amp; Me began with a small edit of pieces I reached for every day. I choose each one as if it were going into my own jewelry box. Every piece arrives boxed and ready to give.</p>
            <span className="mt-5 block font-serif text-3xl italic">Lora</span>
          </div>
        </div>
      </section>

      <LegacySocialProof/>
      <section className="border-t border-[#2E2622]/10 py-7">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-5 text-sm text-[#2E2622]/70 md:flex-row md:items-center md:justify-between md:px-10">
          <p>Letters from Lora — good things, now and then.</p>
          {newsletterPreview ? <p role="status">Preview only. Your email wasn’t saved or sent.</p> : <form onSubmit={(event) => { event.preventDefault(); setNewsletterPreview(true); }} className="flex items-center gap-3">
            <label htmlFor="letters-email" className="sr-only">Email address</label>
            <input id="letters-email" type="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Email address" className="min-w-0 flex-1 border-b border-[#4A4D32]/40 bg-transparent py-2 outline-none focus:border-[#4A4D32]"/>
            <button className="shrink-0 border-b border-[#4A4D32]/40 py-2 text-[#4A4D32]">Join · preview</button>
          </form>}
        </div>
      </section>
    </main>
    <SiteFooter/><BagPanel/>
  </div>;
}
