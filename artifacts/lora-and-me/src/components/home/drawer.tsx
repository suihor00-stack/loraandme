import { useEffect, useRef, useState } from "react";
import { ArrowRight, X } from "lucide-react";
import { Link } from "wouter";
import { products, type Product } from "@/data/products";
import { useBag } from "@/hooks/use-bag";

const photo = `${import.meta.env.BASE_URL}images/drawer.jpg`;
const rowIds = ["little-heart", "pearl-drop", "stack-trio", "starry-bracelet"];
const hotspots = [
  { id: "little-heart", label: "Fine pendant necklace", x: 39, y: 42 },
  { id: "name-bar", label: "Slim bar necklace", x: 33, y: 54 },
  { id: "pearl-drop", label: "Pearl drop earrings", x: 38, y: 60 },
  { id: "huggie-hoops", label: "Mini huggie hoops", x: 62, y: 48 },
  { id: "sparkle-studs", label: "Crystal studs", x: 74, y: 53 },
  { id: "stack-trio", label: "Stacking ring trio", x: 60, y: 69 },
];

export function DrawerSection() {
  const bag = useBag();
  const [active, setActive] = useState<string | null>(null);
  const [added, setAdded] = useState<string | null>(null);
  const root = useRef<HTMLElement>(null);
  const selected = products.find((item) => item.id === active);
  const row = rowIds.map((id) => products.find((item) => item.id === id)).filter((item): item is Product => !!item);

  useEffect(() => {
    if (!active) return;
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") setActive(null); };
    const onOutside = (event: PointerEvent) => {
      if (root.current && !root.current.contains(event.target as Node)) setActive(null);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onOutside);
    return () => { window.removeEventListener("keydown", onKey); window.removeEventListener("pointerdown", onOutside); };
  }, [active]);

  return <section id="drawer" ref={root} className="home-drawer scroll-mt-0 overflow-hidden bg-[#F2EEE6] pb-16 pt-20 md:pb-24 md:pt-28">
    <header className="mb-8 flex items-end justify-between gap-5 px-6 md:mb-12 md:px-[8vw]">
      <div><h2 className="text-4xl leading-none md:text-6xl">Inside my drawer</h2></div>
      <p className="hidden max-w-xs pb-1 text-sm leading-relaxed text-[#35402C]/65 md:block">The pieces I reach for without thinking. Tap a small gold dot to take a closer look.</p>
    </header>
    <div className="drawer-image-shell relative mx-auto w-[calc(100%-2rem)] max-w-[1440px] md:w-[88%]" onClick={(event) => {
      const target = event.target as HTMLElement;
      if (!target.closest(".drawer-hotspot, .drawer-popover")) setActive(null);
    }}>
      <img src={photo} alt="Illustrative top-down sample of jewelry arranged in an open drawer; pictured pieces have not been verified against actual products" className="block aspect-square w-full object-cover"/>
      <div className="absolute left-3 top-3 max-w-[calc(100%-1.5rem)] bg-[#F7F3EE]/90 px-3 py-2 text-[10px] leading-snug text-[#35402C]/75 backdrop-blur-sm sm:left-5 sm:top-5 sm:text-xs">Illustrative drawer photo · product matches not verified</div>
      {hotspots.map((spot) => <button key={spot.id} className="drawer-hotspot absolute z-10 grid h-11 w-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full" style={{ left: `${spot.x}%`, top: `${spot.y}%` }} aria-label={`Show ${spot.label}`} aria-expanded={active === spot.id} aria-controls="drawer-product-card" data-testid={`hotspot-${spot.id}`} onFocus={() => setActive(spot.id)} onMouseEnter={() => setActive(spot.id)} onClick={() => setActive(spot.id)}>
        <span className="block h-3 w-3 rounded-full border border-[#F7F3EE] bg-[#B8976A] shadow-[0_1px_8px_rgba(30,35,23,.42)]"/>
      </button>)}
      {selected && <article id="drawer-product-card" className="drawer-popover absolute z-20 w-[min(250px,calc(100%-1.5rem))] border border-[#D1BE9D]/70 bg-[#F7F3EE] p-4 text-[#35402C] shadow-[0_10px_36px_rgba(37,42,29,.16)]" style={{
        left: `${hotspots.find((item) => item.id === active)?.x ?? 50}%`,
        top: `${hotspots.find((item) => item.id === active)?.y ?? 50}%`,
        transform: `translate(${(hotspots.find((item) => item.id === active)?.x ?? 50) > 45 ? "-100%" : "0"}, ${(hotspots.find((item) => item.id === active)?.y ?? 50) > 50 ? "-100%" : "0"})`,
      }} data-testid="card-drawer-product">
        <button onClick={() => setActive(null)} aria-label="Close product card" className="absolute right-1 top-1 grid h-11 w-11 place-items-center focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#4A4D32]"><X size={15}/></button>
        <p className="pr-7 text-[10px] uppercase tracking-[.13em] text-[#6B6E4A]">From the drawer</p>
        <Link href={`/products/${selected.id}`} onClick={() => setActive(null)} className="mt-1 block pr-5 font-medium leading-snug hover:underline">{selected.name}</Link>
        <p className="mt-1 text-sm">{bag.fmt(bag.priceOf(selected))}</p>
        <button onClick={() => { bag.add(selected.id); setAdded(selected.id); }} className="mt-3 min-h-11 w-full bg-[#4A4D32] px-3 text-xs text-[#F7F3EE] transition-colors hover:bg-[#6B6E4A] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B8976A]" data-testid={`button-drawer-add-${selected.id}`}>{added === selected.id ? "Added to bag" : "Add to bag"}</button>
      </article>}
    </div>
    <div className="mt-12 flex items-end justify-between gap-4 px-6 md:mt-16 md:px-[8vw]">
      <div><h3 className="font-sans text-2xl md:text-3xl">The everyday four</h3></div>
      <Link href="/shop" className="inline-flex min-h-11 shrink-0 items-center gap-2 border-b border-[#35402C]/40 pb-1 text-xs hover:border-[#35402C] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4A4D32]" data-testid="link-shop-all">Shop all <ArrowRight size={14}/></Link>
    </div>
    <div className="drawer-product-row mt-6 flex gap-4 overflow-x-auto px-6 pb-3 md:gap-6 md:px-[8vw]" aria-label="Lora's everyday pieces">
      {row.map((product) => <Link key={product.id} href={`/products/${product.id}`} className="w-[42vw] min-w-[42vw] max-w-[270px] shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4A4D32] sm:w-[30vw] sm:min-w-[220px]" data-testid={`drawer-product-${product.id}`}>
        <img src={product.image} alt={product.name} className="aspect-[4/5] w-full object-cover"/>
        <div className="mt-3 flex justify-between gap-2 text-sm"><span>{product.name}</span><span className="shrink-0 text-[#35402C]/70">{bag.fmt(bag.priceOf(product))}</span></div>
      </Link>)}
    </div>
  </section>;
}
