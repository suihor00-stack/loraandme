import { useEffect, useState } from "react";
import { ArrowDownRight, ArrowRight } from "lucide-react";
import { products, type Product } from "@/data/products";
import { useBag } from "@/hooks/use-bag";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader, BagPanel } from "@/components/site-header";
import { DrawerEdit } from "@/components/home/drawer-edit";
import { GoingOutChat } from "@/components/home/going-out-chat";
import { HeroWordmark } from "@/components/home/hero-wordmark";
import { LorasPicks } from "@/components/home/loras-picks";
import { CampaignBanner } from "@/components/home/campaign-banner";
import "@/components/home/editorial-closing.css";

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

        <LorasPicks products={featured} price={price}/>
      </section>

      <GoingOutChat/>

      <CampaignBanner/>

      <section id="story" className="home-closing home-scroll-reveal scroll-mt-16 relative overflow-hidden px-5 py-16 md:px-[10vw] md:py-28" data-testid="section-closing">
        <div className="closing-grid">
          <div>
            <blockquote className="closing-quote">
              <span className="closing-opening">Wear what feels like</span>
              <em className="closing-you">you.</em>
              <span className="closing-last-line">The rest can wait.</span>
            </blockquote>
            <div className="closing-signoff">
              <span className="closing-love">Love,</span>
              <img src={`${base}brand/signature-lora-wine.svg`} alt="Lora" width="83" height="36" className="closing-signature"/>
            </div>
          </div>
          <div className="closing-newsletter">
            <h3 className="closing-newsletter-title">Let's stay close.</h3>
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
