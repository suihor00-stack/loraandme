import { useEffect, useState } from "react";
import { ArrowDownRight, ArrowRight } from "lucide-react";
import { Link } from "wouter";
import { products, type Product } from "@/data/products";
import { useBag } from "@/hooks/use-bag";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader, BagPanel } from "@/components/site-header";
import { DrawerEdit } from "@/components/home/drawer-edit";
import { GoingOutChat } from "@/components/home/going-out-chat";
import { HeroWordmark } from "@/components/home/hero-wordmark";

const base = import.meta.env.BASE_URL;
const image = (file: string) => `${base}images/${file}`;
const featuredIds = ["little-heart", "pearl-drop", "stack-trio", "starry-bracelet", "huggie-hoops", "layer-set"];

export default function Home() {
  const bag = useBag();
  const [email, setEmail] = useState("");
  const [newsletterPreview, setNewsletterPreview] = useState(false);
  const originalColourway = new URLSearchParams(window.location.search).get("palette") === "original";
  const burgundyColourway = !originalColourway;

  useEffect(() => {
    const previousColourway = document.documentElement.getAttribute("data-colourway");
    if (burgundyColourway) document.documentElement.setAttribute("data-colourway", "burgundy");
    else document.documentElement.removeAttribute("data-colourway");
    document.title = "Lora & Me — Jewellery for being you";
    const meta = document.querySelector('meta[name="description"]') || document.head.appendChild(Object.assign(document.createElement("meta"), { name: "description" }));
    meta.setAttribute("content", "A personal edit of everyday jewellery, chosen with care for Malaysia and Singapore.");
    const scrollToHash = () => document.getElementById(window.location.hash.slice(1))?.scrollIntoView({ behavior: "instant" as ScrollBehavior, block: "start" });
    const frame = requestAnimationFrame(scrollToHash);
    window.addEventListener("hashchange", scrollToHash);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("hashchange", scrollToHash);
      if (previousColourway === null) document.documentElement.removeAttribute("data-colourway");
      else document.documentElement.setAttribute("data-colourway", previousColourway);
    };
  }, []);

  const featured = featuredIds.map((id) => products.find((product) => product.id === id)).filter((product): product is Product => !!product);
  const price = (product: Product) => bag.fmt(bag.priceOf(product));

  return <div className={`min-h-[100dvh] overflow-x-clip bg-[#F7F3EE] text-[#2E2622] ${burgundyColourway ? "home-burgundy-colorway" : "home-original-colorway"}`} data-colourway={burgundyColourway ? "burgundy" : "original"}>
    <SiteHeader overlay/>
    <main id="top">
      <section className="home-hero relative isolate flex min-h-[100svh] items-end overflow-hidden text-[#F7F3EE]" aria-label="Lora & Me">
        <img src={image("v2-wide.jpg")} alt="A close, sunlit view of everyday gold jewellery being worn" className="absolute inset-0 -z-20 h-full w-full object-cover object-center"/>
        <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(27,31,21,.54),rgba(27,31,21,.12)_74%),linear-gradient(0deg,rgba(27,31,21,.38),transparent_70%)]"/>
        <div className="home-hero-content w-full px-5 pb-[10svh] pt-36 sm:px-9 md:px-[8vw]">
          <HeroWordmark/>
          <div className="home-hero-copy mt-5 max-w-3xl sm:mt-7">
            <h1 className="text-[clamp(1.4rem,3.1vw,2.8rem)] font-medium leading-tight tracking-[-.035em]">Jewellery for being you.</h1>
            <a href="#drawer" className="mt-6 inline-flex min-h-12 items-center gap-8 border border-[#F7F3EE]/75 px-5 text-sm text-[#F7F3EE] transition-colors hover:bg-[#F7F3EE] hover:text-[#2E2622] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D1BE9D]" data-testid="link-open-drawer">
              Open my drawer <ArrowDownRight size={16} strokeWidth={1.5}/>
            </a>
          </div>
        </div>
      </section>

      <section id="drawer" className="home-scroll-reveal scroll-mt-16 overflow-hidden pb-14 pt-16 md:pb-24 md:pt-24" data-testid="section-drawer">
        <div className="home-drawer-heading mb-8 flex items-end justify-between gap-5 px-5 md:mb-10 md:pl-[10vw] md:pr-[8vw]">
          <div id="picks" className="scroll-mt-24">
            <p className="label text-[#6B6E4A]">A few things I reach for</p>
            <h2 className="mt-3 max-w-[12ch] text-4xl leading-[.97] tracking-[-.045em] md:text-6xl">Inside my <em className="serif-accent">drawer.</em></h2>
          </div>
        </div>
        <DrawerEdit imageSrc={image("drawer.jpg")} price={price} add={bag.add}/>

          <div className="home-picks mt-12 pl-5 md:mt-16 md:pl-[10vw]">
          <div className="mb-5 flex items-end justify-between gap-4 pr-5 md:pr-[8vw]">
            <h3 className="text-xl tracking-[-.025em] md:text-2xl">Lora's picks</h3>
            <Link href="/shop" className="inline-flex shrink-0 items-center gap-2 border-b border-[#4A4D32]/45 pb-1 text-sm hover:border-[#4A4D32]" data-testid="link-shop-all">Shop all <ArrowRight size={14}/></Link>
          </div>
          <div className="home-product-rail flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4 pr-5 md:gap-6 md:pr-[8vw]" aria-label="Lora's favourite pieces">
            {featured.map((product) => <Link key={product.id} href={`/products/${product.id}`} className="home-rail-product group w-[42vw] max-w-[250px] shrink-0 snap-start md:w-[22vw]" data-testid={`card-home-product-${product.id}`}>
              <img src={product.image} alt={product.name} className="aspect-[4/5] w-full object-cover transition-opacity duration-300 group-hover:opacity-90"/>
              <div className="mt-3 flex items-baseline justify-between gap-2"><span className="text-sm leading-snug">{product.name}</span><span className="shrink-0 text-xs text-[#2E2622]/65">{price(product)}</span></div>
            </Link>)}
          </div>
        </div>
      </section>

      <GoingOutChat/>

      <section id="campaign" className="home-campaign relative isolate flex h-[65svh] items-end overflow-hidden px-5 py-12 text-[#F8F1E6] md:h-[65vh] md:px-[8vw] md:py-16" aria-label="Everyday jewellery" data-testid="section-campaign">
        <img src={image("v2-hero.jpg")} alt="A fine gold pendant worn with an open ivory shirt in natural light" loading="lazy" className="absolute inset-0 -z-20 h-full w-full object-cover object-[center_45%] md:object-[center_42%]"/>
        <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(0deg,rgba(61,44,41,.66),transparent_65%)]"/>
        <h2 className="max-w-[20ch] text-4xl leading-tight tracking-[-.035em] md:text-6xl">Put it on in the morning. Forget it's there.</h2>
      </section>

      <section id="story" className="home-closing home-scroll-reveal scroll-mt-16 relative overflow-hidden px-5 py-16 md:px-[10vw] md:py-28" data-testid="section-closing">
        <div className="grid gap-9 md:grid-cols-[1.15fr_.85fr] md:items-end md:gap-16">
          <div>
            <p className="label text-[#6B6E4A]">A note from Lora</p>
            <blockquote className="serif-accent mt-4 max-w-4xl text-[clamp(2.7rem,7.6vw,7.4rem)] italic leading-[.9] tracking-[-.035em]">
              “Wear what feels like <span className="text-[#6B6E4A]">you.</span> The rest can wait.”
            </blockquote>
            <p className="mt-5 text-sm text-[#2E2622]/60">— Lora</p>
          </div>
          <div className="border-t border-[#4A4D32]/20 pt-5 md:justify-self-end md:w-full md:max-w-md">
            <p className="text-sm text-[#2E2622]/75">A small note from me, now and then.</p>
            {newsletterPreview ? <p role="status" aria-live="polite" className="mt-4 text-sm text-[#4A4D32]" data-testid="status-newsletter-preview">Preview only. Your email wasn’t saved or sent.</p> : <form onSubmit={(event) => { event.preventDefault(); setNewsletterPreview(true); }} className="mt-3 flex items-center gap-3 border-b border-[#4A4D32]/45">
              <label htmlFor="letters-email" className="sr-only">Email address</label>
              <input id="letters-email" type="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Your email address" className="min-w-0 flex-1 bg-transparent py-3 text-sm outline-none placeholder:text-[#2E2622]/45 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#B8976A]" data-testid="input-newsletter-email"/>
              <button className="inline-flex shrink-0 items-center gap-2 py-3 text-sm text-[#4A4D32] hover:text-[#2E2622]" data-testid="button-newsletter-preview">Join <ArrowRight size={14}/></button>
            </form>}
            <p className="mt-2 text-[10px] text-[#2E2622]/45">A preview for now — nothing is saved or sent.</p>
          </div>
        </div>
      </section>
    </main>
    <SiteFooter colourway={burgundyColourway}/><BagPanel/>
  </div>;
}
