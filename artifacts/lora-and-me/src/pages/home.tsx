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

  useEffect(() => {
    document.title = "Lora & Me — Jewellery for being you";
    const meta = document.querySelector('meta[name="description"]') || document.head.appendChild(Object.assign(document.createElement("meta"), { name: "description" }));
    meta.setAttribute("content", "A personal edit of everyday jewellery, chosen with care for Malaysia and Singapore.");
    const scrollToHash = () => document.getElementById(window.location.hash.slice(1))?.scrollIntoView({ behavior: "instant" as ScrollBehavior, block: "start" });
    const frame = requestAnimationFrame(scrollToHash);
    window.addEventListener("hashchange", scrollToHash);
    return () => { cancelAnimationFrame(frame); window.removeEventListener("hashchange", scrollToHash); };
  }, []);

  const featured = featuredIds.map((id) => products.find((product) => product.id === id)).filter((product): product is Product => !!product);
  const price = (product: Product) => bag.fmt(bag.priceOf(product));

  return <div className="min-h-[100dvh] overflow-x-clip bg-[#F8F1E6] text-[#3D2C29]">
    <SiteHeader overlay/>
    <main id="top">
      <section className="home-hero relative isolate flex min-h-[100svh] items-end overflow-hidden text-[#F8F1E6]" aria-label="Lora & Me">
        <img src={image("v2-wide.jpg")} alt="A close, sunlit view of everyday gold jewellery being worn" className="absolute inset-0 -z-20 h-full w-full object-cover object-center"/>
        <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(61,44,41,.68),rgba(61,44,41,.18)_74%),linear-gradient(0deg,rgba(61,44,41,.46),transparent_70%)]"/>
        <div className="home-hero-content w-full px-5 pb-[10svh] pt-36 sm:px-9 md:px-[8vw]">
          <HeroWordmark/>
          <div className="home-hero-copy mt-5 max-w-3xl sm:mt-7">
            <h1 className="text-[clamp(1.4rem,3.1vw,2.8rem)] font-medium leading-tight tracking-[-.035em]">Jewellery for being you.</h1>
            <a href="#drawer" className="mt-6 inline-flex min-h-12 items-center gap-8 border border-[#F8F1E6] bg-[#66364D]/80 px-5 text-sm text-[#F8F1E6] transition-colors hover:bg-[#F8F1E6] hover:text-[#3D2C29] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F5E5A8]" data-testid="link-open-drawer">
              Open my drawer <ArrowDownRight size={16} strokeWidth={1.5}/>
            </a>
          </div>
        </div>
      </section>

      <section id="drawer" className="home-scroll-reveal scroll-mt-16 overflow-hidden pb-14 pt-16 md:pb-24 md:pt-24" data-testid="section-drawer">
        <div className="home-drawer-heading mb-8 flex items-end justify-between gap-5 px-5 md:mb-10 md:pl-[10vw] md:pr-[8vw]">
          <div id="picks" className="scroll-mt-24">
            <p className="label text-[#66364D]">A few things I reach for</p>
            <h2 className="mt-3 max-w-[12ch] text-4xl leading-[.97] tracking-[-.045em] md:text-6xl">Inside my <em className="serif-accent">drawer.</em></h2>
          </div>
          <p className="hidden max-w-[210px] pb-1 text-sm leading-relaxed text-[#3D2C29] sm:block">The pieces I keep close, and the ones I’d lend you.</p>
        </div>
        <DrawerEdit imageSrc={image("drawer.jpg")} price={price} add={bag.add}/>

        <div className="mt-12 pl-5 md:mt-16 md:pl-[10vw]">
          <div className="mb-5 flex items-end justify-between gap-4 pr-5 md:pr-[8vw]">
            <h3 className="text-xl tracking-[-.025em] md:text-2xl">Lora's picks</h3>
            <Link href="/shop" className="inline-flex shrink-0 items-center gap-2 border-b border-[#66364D]/60 pb-1 text-sm hover:border-[#66364D]" data-testid="link-shop-all">Shop all <ArrowRight size={14}/></Link>
          </div>
          <div className="home-product-rail flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4 pr-5 md:gap-6 md:pr-[8vw]" aria-label="Lora's favourite pieces">
            {featured.map((product) => <Link key={product.id} href={`/products/${product.id}`} className="home-rail-product group w-[42vw] max-w-[250px] shrink-0 snap-start md:w-[22vw]" data-testid={`card-home-product-${product.id}`}>
              <img src={product.image} alt={product.name} className="aspect-[4/5] w-full object-cover transition-opacity duration-300 group-hover:opacity-90"/>
              <div className="mt-3 flex items-baseline justify-between gap-2"><span className="text-sm leading-snug">{product.name}</span><span className="shrink-0 text-xs text-[#3D2C29]">{price(product)}</span></div>
            </Link>)}
          </div>
        </div>
      </section>

      <GoingOutChat/>

      <section id="story" className="home-closing home-scroll-reveal scroll-mt-16 relative overflow-hidden px-5 py-16 md:px-[10vw] md:py-28" data-testid="section-closing">
        <div className="grid gap-9 md:grid-cols-[1.15fr_.85fr] md:items-end md:gap-16">
          <div className="bg-[#F5E5A8] p-6 md:p-8">
            <p className="label text-[#66364D]">A note from Lora</p>
            <blockquote className="serif-accent mt-4 max-w-4xl text-[clamp(2.7rem,7.6vw,7.4rem)] italic leading-[.9] tracking-[-.035em] text-[#3D2C29]">
              “Wear what feels like <span className="text-[#66364D]">you.</span> The rest can wait.”
            </blockquote>
            <p className="mt-5 text-sm text-[#3D2C29]">— Lora</p>
          </div>
          <div className="border-t border-[#F8F1E6]/35 bg-[#66364D] p-6 text-[#F8F1E6] md:justify-self-end md:w-full md:max-w-md md:p-8">
            <p className="text-sm text-[#F8F1E6]">A small note from me, now and then.</p>
            {newsletterPreview ? <p role="status" aria-live="polite" className="mt-4 text-sm text-[#F8F1E6]" data-testid="status-newsletter-preview">Preview only. Your email wasn’t saved or sent.</p> : <form onSubmit={(event) => { event.preventDefault(); setNewsletterPreview(true); }} className="mt-3 flex items-center gap-3 border-b border-[#F8F1E6]/75">
              <label htmlFor="letters-email" className="sr-only">Email address</label>
              <input id="letters-email" type="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Your email address" className="min-w-0 flex-1 bg-transparent py-3 text-sm text-[#F8F1E6] outline-none placeholder:text-[#F8F1E6] focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#F5E5A8]" data-testid="input-newsletter-email"/>
              <button className="inline-flex shrink-0 items-center gap-2 py-3 text-sm text-[#F8F1E6] hover:text-[#F5E5A8]" data-testid="button-newsletter-preview">Join <ArrowRight size={14}/></button>
            </form>}
            <p className="mt-2 text-[10px] text-[#F8F1E6]">A preview for now — nothing is saved or sent.</p>
          </div>
        </div>
      </section>
    </main>
    <SiteFooter/><BagPanel/>
  </div>;
}
