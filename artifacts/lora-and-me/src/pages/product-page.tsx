import { useEffect, useState } from "react";
import { Link, useParams } from "wouter";
import { ArrowLeft, ArrowRight, Instagram, Menu, Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { SiWhatsapp } from "react-icons/si";
import { INSTAGRAM_URL, products } from "@/data/products";
import { useBag } from "@/hooks/use-bag";
import { ProductCard } from "@/components/product-card";
import { GiftCardEditor } from "@/components/gift-card-editor";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { SiteFooter } from "@/components/site-footer";
import { BrandLogo } from "@/components/brand-logo";

const base = import.meta.env.BASE_URL;
const asset = (name: string) => `${base}images/${name}`;
const gallerySrc = (src: string) => src.startsWith("/") || /^https?:\/\//.test(src) ? src : asset(src);

function MiniHeader() {
  const bag = useBag();
  const [menuOpen, setMenuOpen] = useState(false);
  return <header className="sticky top-0 z-40 border-b border-[#2E2622]/10 bg-[#F7F3EE]/95 backdrop-blur">
    <div className="mx-auto flex min-h-20 md:min-h-[104px] max-w-7xl items-center justify-between gap-2 px-3 sm:px-5 md:px-10">
      <Link href="/" className="inline-flex shrink-0" data-testid="link-logo-product"><BrandLogo /></Link>
      <nav className="hidden items-center gap-8 text-sm font-medium md:flex">
        <Link href="/#picks" className="hover:text-[#6B6E4A]">Lora’s picks</Link>
        <Link href="/#moods" className="hover:text-[#6B6E4A]">Find your piece</Link>
        <Link href="/#story" className="hover:text-[#6B6E4A]">Our story</Link>
      </nav>
      <div className="flex items-center gap-2">
        <div className="flex overflow-hidden rounded border border-[#2E2622]/20 text-xs" aria-label="Currency">
          {(["RM", "SGD"] as const).map((currency) => <button key={currency} onClick={() => bag.setCurrency(currency)} aria-pressed={bag.currency === currency} className={`px-2.5 py-1.5 ${bag.currency === currency ? "bg-[#4A4D32] text-[#F7F3EE]" : ""}`}>{currency}</button>)}
        </div>
        <button onClick={() => bag.setOpen(true)} aria-label={`Open bag, ${bag.count} items`} className="relative p-2" data-testid="button-open-bag-product"><ShoppingBag size={19}/>{bag.count > 0 && <span className="absolute -right-1 -top-1 grid h-4 min-w-4 place-items-center rounded-full bg-[#4A4D32] px-1 text-[10px] text-white">{bag.count}</span>}</button>
        <button onClick={() => setMenuOpen((open) => !open)} className="p-2 md:hidden" aria-label={menuOpen ? "Close menu" : "Open menu"} aria-expanded={menuOpen}>{menuOpen ? <X size={19}/> : <Menu size={19}/>}</button>
      </div>
    </div>
    {menuOpen && <nav className="grid gap-1 border-t border-[#2E2622]/10 bg-[#F7F3EE] px-5 py-4 md:hidden">
      {[["Lora’s picks", "/#picks"], ["Find your piece", "/#today"], ["Gift finder", "/#gift-helper"], ["Our story", "/#story"]].map(([label, href]) => <Link key={href} href={href} onClick={() => setMenuOpen(false)} className="py-2 text-sm font-medium">{label}</Link>)}
    </nav>}
  </header>;
}

function BagPanel() {
  const bag = useBag();
  return <Sheet open={bag.open} onOpenChange={bag.setOpen}>
    <SheetContent side="right" className="flex w-[92vw] max-w-md flex-col border-[#2E2622]/10 bg-[#F7F3EE]">
      <div className="flex items-center justify-between pr-8"><SheetTitle className="text-2xl font-semibold">Your bag</SheetTitle></div>
      <SheetDescription className="text-sm text-[#2E2622]/60">Saved in this browser only. No order is placed.</SheetDescription>
      {bag.lines.length ? <>
        <ul className="mt-4 flex-1 divide-y divide-[#2E2622]/10 overflow-y-auto">{bag.lines.map((line) => <li key={line.id} className="flex gap-3 py-4">
          <img src={line.product.image} alt="" className="h-20 w-20 object-cover"/>
          <div className="min-w-0 flex-1"><p className="font-medium">{line.product.name}</p><p className="mt-1 text-xs text-[#2E2622]/60">{bag.fmt(bag.priceOf(line.product))}</p>
            <div className="mt-3 flex items-center gap-3"><button aria-label={`Decrease ${line.product.name} quantity`} onClick={() => bag.setQty(line.id, line.qty - 1)}><Minus size={14}/></button><span>{line.qty}</span><button aria-label={`Increase ${line.product.name} quantity`} onClick={() => bag.setQty(line.id, line.qty + 1)}><Plus size={14}/></button><button aria-label={`Remove ${line.product.name}`} className="ml-auto" onClick={() => bag.setQty(line.id, 0)}><Trash2 size={14}/></button></div>
          </div><span className="text-sm">{bag.fmt(bag.priceOf(line.product) * line.qty)}</span>
        </li>)}</ul>
        <GiftCardEditor idPrefix="product-bag"/>
        <div className="border-t border-[#2E2622]/15 pt-4"><div className="flex justify-between font-medium"><span>Subtotal</span><span>{bag.fmt(bag.total)}</span></div><p className="mt-3 text-xs text-[#2E2622]/55">Checkout is not available in this preview.</p></div>
      </> : <div className="flex-1 overflow-y-auto pt-6"><div className="text-center"><p className="text-xl font-medium">Your bag is having a quiet moment.</p><Link href="/#picks" onClick={() => bag.setOpen(false)} className="mt-4 inline-block underline">Browse Lora’s picks</Link></div><GiftCardEditor idPrefix="product-empty-bag"/></div>}
    </SheetContent>
  </Sheet>;
}

function ContactCard() {
  const [open, setOpen] = useState(false);
  return <div className="fixed bottom-5 right-5 z-30 w-[min(340px,calc(100vw-40px))]">
    {open && <div className="mb-3 border border-[#2E2622]/15 bg-[#F7F3EE] p-5 shadow-lg">
      <div className="flex gap-3"><img src={asset("lora-portrait-sample.jpg")} alt="Illustrative sample portrait, pending real founder photo" className="h-12 w-12 rounded-full object-cover"/><div><p className="font-semibold">A note from Lora</p><p className="text-xs text-[#2E2622]/60">Sample portrait · founder photo pending</p></div></div>
      <p className="mt-4 text-sm leading-relaxed">I’m happy to help you choose. WhatsApp isn’t set up yet, so Instagram is the best place to find me.</p>
      <a href={INSTAGRAM_URL} target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold underline underline-offset-4"><Instagram size={15}/> Message on Instagram</a>
      <p className="mt-2 text-xs text-[#2E2622]/55">No live chat or WhatsApp number is available yet.</p>
    </div>}
    <button onClick={() => setOpen((v) => !v)} aria-expanded={open} className="ml-auto flex items-center gap-2 rounded-sm bg-[#4A4D32] px-3 py-2.5 text-sm text-[#F7F3EE] shadow-md hover:bg-[#6B6E4A]">
      <img src={asset("lora-portrait-sample.jpg")} alt="" className="h-7 w-7 rounded-full object-cover"/> {open ? "Close note" : "Ask me anything"} {!open && <SiWhatsapp aria-label="WhatsApp, not set up yet" className="text-[#B7C3A5]"/>}
    </button>
  </div>;
}

export default function ProductPage() {
  const { id = "" } = useParams<{ id: string }>();
  const bag = useBag();
  const product = products.find((item) => item.id === id);
  const [selectedImage, setSelectedImage] = useState(0);
  const [status, setStatus] = useState("");
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    setSelectedImage(0);
    setStatus("");
    if (product) {
      document.title = `${product.name} | Lora & Me`;
      let meta = document.querySelector('meta[name="description"]');
      if (!meta) { meta = document.createElement("meta"); meta.setAttribute("name", "description"); document.head.appendChild(meta); }
      meta.setAttribute("content", `${product.name} — ${product.note} Explore sample details from Lora & Me.`);
    } else document.title = "Piece not found | Lora & Me";
  }, [id, product]);
  const price = product ? bag.fmt(bag.priceOf(product)) : "";
  const detailSpecs = product ? [
    ["Material", product.specs.material],
    ["Hypoallergenic", product.specs.hypoallergenic ? "Yes" : "No"],
    ["Water-resistant", product.specs.waterResistant ? "Yes" : "No"],
    ["Tarnish-resistant", product.specs.tarnishResistant ? "Yes" : "No"],
    ["Size", product.specs.size],
  ] : [];
  const images = product ? [product.image, "illustrative-model-warm.jpg", "illustrative-model-deep.jpg"] : [];
  const pairs = product ? products.filter((p) => p.id !== product.id && p.category !== product.category).slice(0, 3) : [];
  const add = () => {
    if (!product) return;
    bag.add(product.id);
    setStatus("Good choice. I wear this one too.");
    window.setTimeout(() => setStatus(""), 3000);
  };
  if (!product) return <div className="min-h-[100dvh] bg-[#F7F3EE] text-[#2E2622]"><MiniHeader/><main className="mx-auto max-w-4xl px-5 py-28 text-center"><p className="text-sm text-[#6B6E4A]">That piece isn’t in the collection</p><h1 className="mt-4 text-5xl font-bold">Let’s find another.</h1><p className="mx-auto mt-5 max-w-md text-[#2E2622]/65">The link may be old, or the piece may have moved on. Browse the collection instead.</p><Link href="/#picks" className="mt-8 inline-flex items-center gap-2 bg-[#4A4D32] px-6 py-3 text-[#F7F3EE]">Browse Lora’s picks <ArrowRight size={16}/></Link></main><SiteFooter/><ContactCard/><BagPanel/></div>;
  return <div className="min-h-[100dvh] bg-[#F7F3EE] text-[#2E2622]">
    <MiniHeader/>
    <main>
      <div className="mx-auto max-w-7xl px-5 pt-7 md:px-10"><Link href="/#picks" className="inline-flex items-center gap-2 text-sm text-[#2E2622]/65 hover:text-[#6B6E4A]"><ArrowLeft size={15}/> Back to the collection</Link></div>
      <section className="mx-auto grid max-w-7xl gap-9 px-5 pb-20 pt-7 md:grid-cols-[1.1fr_.9fr] md:gap-16 md:px-10 md:pb-28 md:pt-10">
        <div className="grid self-start gap-3 sm:grid-cols-[92px_1fr] md:grid-cols-[100px_1fr]">
          <div className="order-1 overflow-hidden bg-[#E6E4D6] sm:order-2"><img src={gallerySrc(images[selectedImage])} alt={`${product.name}${selectedImage ? " illustrative on-model styling" : ""}`} className="aspect-[4/5] w-full object-cover"/></div>
          <div className="order-2 flex gap-3 overflow-x-auto sm:order-1 sm:flex-col">
            {images.map((image, index) => <button key={image} onClick={() => setSelectedImage(index)} aria-label={`Show product photo ${index + 1}`} aria-pressed={selectedImage === index} className={`shrink-0 overflow-hidden border-2 ${selectedImage === index ? "border-[#4A4D32]" : "border-transparent"}`}><img src={gallerySrc(image)} alt="" className="h-[78px] w-[78px] object-cover"/></button>)}
          </div>
          <p className="order-3 text-xs text-[#2E2622]/55 sm:col-start-2">On-model images are illustrative styling, shown on different skin tones. Not measured fit.</p>
        </div>
        <div className="self-center md:py-10">
          <p className="text-sm capitalize text-[#6B6E4A]">{product.category}</p>
          <h1 className="mt-3 text-4xl font-bold leading-tight md:text-6xl">{product.name}</h1>
          <p className="mt-4 text-xl">{price}</p>
          <div className="mt-8 border-y border-[#2E2622]/15 py-6">
            <p className="text-sm font-semibold">Lora’s note</p><p className="mt-2 text-base leading-relaxed text-[#2E2622]/80">{product.note} {product.wearNote || "I’d wear it with an open neckline and let the piece do its quiet thing."}</p>
          </div>
          <div className="mt-6">
            <h2 className="text-lg font-semibold">The details</h2>
            <dl className="mt-3 divide-y divide-[#2E2622]/10 text-sm">
              {detailSpecs.map(([label, value]) => <div key={label} className="flex justify-between gap-5 py-2"><dt className="shrink-0 text-[#2E2622]/60">{label}</dt><dd className="text-right">{value}</dd></div>)}
              <div className="flex justify-between gap-5 py-2"><dt className="text-[#2E2622]/60">Verification</dt><dd className="text-right">Sample specs · pending supplier verification</dd></div>
              <div className="flex justify-between gap-5 py-2"><dt className="text-[#2E2622]/60">Care</dt><dd className="text-right">Keep dry where possible; wipe gently and store separately.</dd></div>
            </dl>
          </div>
          <div className="mt-5 border-l border-[#B8976A] pl-4">
            <p className="text-sm font-semibold">Fit, honestly</p>
            <p className="mt-1 text-sm leading-relaxed text-[#2E2622]/70">{product.fitNote || (product.category === "necklaces" ? "Sample note: “I’m 160cm, the 40cm chain sits right on my collarbone.” Illustrative only; real founder measurements are pending, so this is not certified fit guidance." : product.category === "bracelets" ? "Bracelet sizing shown above is sample specification only. Founder wrist measurements are pending." : product.category === "rings" ? "Ring size is sample specification only. Please check your own ring sizing before choosing; founder measurements are pending." : "Earring dimensions are sample specification only. Founder fit notes are pending." )}</p>
          </div>
          <button onClick={add} className="mt-8 w-full bg-[#4A4D32] px-6 py-4 font-medium text-[#F7F3EE] transition-colors hover:bg-[#6B6E4A]" data-testid={`button-add-product-${product.id}`}>Add to bag · {price}</button>
          <p role="status" aria-live="polite" className="mt-3 min-h-6 text-sm text-[#4A4D32]">{status}</p>
          <p className="mt-2 text-xs text-[#2E2622]/55">Design preview only — this piece can’t be ordered yet.</p>
        </div>
      </section>
      <section className="bg-[#E6E4D6] py-16 md:py-20">
        <div className="mx-auto max-w-7xl px-5 md:px-10"><div className="flex items-end justify-between gap-5"><div><p className="text-sm text-[#6B6E4A]">A little company</p><h2 className="mt-2 text-4xl font-bold md:text-5xl">Wear it with <em>these</em></h2></div><Link href="/#picks" className="hidden items-center gap-2 text-sm md:flex">See all pieces <ArrowRight size={15}/></Link></div>
          <div className="mt-9 grid grid-cols-2 gap-5 md:grid-cols-3 md:gap-8">{pairs.map((piece) => <ProductCard key={piece.id} p={piece} price={bag.fmt(bag.priceOf(piece))} onAdd={() => bag.add(piece.id)}/>)}</div>
        </div>
      </section>
    </main>
    <SiteFooter/><ContactCard/><BagPanel/>
  </div>;
}

