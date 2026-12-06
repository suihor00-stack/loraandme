import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { products, type Product } from "@/data/products";

type Spot = { id: string; x: number; y: number };
const spots: Spot[] = [
  { id: "little-heart", x: 40, y: 36 },
  { id: "layer-set", x: 47, y: 51 },
  { id: "huggie-hoops", x: 62, y: 45 },
  { id: "pearl-drop", x: 77, y: 54 },
  { id: "pearl-ring", x: 62, y: 61 },
  { id: "stack-trio", x: 62, y: 75 },
];

export function DrawerEdit({ imageSrc, price, add }: { imageSrc: string; price: (product: Product) => string; add: (id: string) => void }) {
  const [active, setActive] = useState<string | null>(null);
  const [highlighted, setHighlighted] = useState<string | null>(null);
  const [added, setAdded] = useState<string | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const activeProduct = active ? products.find((product) => product.id === active) : undefined;
  const orderedProducts = spots.map((spot) => products.find((product) => product.id === spot.id)!);
  const openProduct = (id: string) => {
    setActive(id);
    // A list item can be below the photo on a phone. Bring the shared card
    // into view even when that same item was already selected.
    if (window.matchMedia("(max-width: 767px)").matches) {
      window.requestAnimationFrame(() => {
        document.getElementById("drawer-product-detail")?.scrollIntoView({
          block: "nearest",
          behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
        });
      });
    }
  };

  useEffect(() => {
    const onPointerDown = (event: PointerEvent) => {
      if (root.current && event.target instanceof Node && !root.current.contains(event.target)) setActive(null);
    };
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === "Escape") setActive(null); };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => { document.removeEventListener("pointerdown", onPointerDown); document.removeEventListener("keydown", onKeyDown); };
  }, []);

  return <div ref={root} className="home-drawer-image relative mx-auto grid w-full max-w-[1320px] gap-7 px-0 md:ml-[7vw] md:mr-0 md:w-[86vw] md:grid-cols-[minmax(0,1fr)_minmax(230px,310px)] md:items-start md:gap-9" data-testid="drawer-interactive">
    <div className="home-drawer-photo relative min-w-0">
    <figure className="relative m-0 aspect-square w-full overflow-hidden bg-[#E6E4D6]">
      <img src={imageSrc} alt="An open wooden jewellery drawer with chains, hoops, pearls and rings; sample image pending Lora's own photo" className="absolute inset-0 h-full w-full object-cover" data-testid="img-jewellery-drawer"/>
      {spots.map((spot, index) => {
        const product = products.find((item) => item.id === spot.id)!;
        const isHighlighted = highlighted === spot.id || (!highlighted && active === spot.id);
        return <button
          key={spot.id}
          type="button"
          aria-label={`Explore ${product.name}, item ${String(index + 1).padStart(2, "0")}`}
          aria-expanded={active === spot.id}
          aria-pressed={active === spot.id}
          aria-controls="drawer-product-detail"
          onClick={() => openProduct(spot.id)}
          onMouseEnter={() => setHighlighted(spot.id)}
          onMouseLeave={() => setHighlighted(null)}
          onFocus={() => setHighlighted(spot.id)}
          onBlur={() => setHighlighted(null)}
          className={`home-hotspot absolute z-10 grid h-11 w-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-transparent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#F8F1E6] ${isHighlighted ? "is-highlighted" : ""}`}
          style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
          data-testid={`button-drawer-hotspot-${index + 1}`}
        ><span className="home-hotspot-marker"><span className="home-hotspot-dot"/><span className="home-hotspot-number">{String(index + 1).padStart(2, "0")}</span></span></button>;
      })}
      <figcaption className="sr-only">Sample drawer image; placeholder pending Lora's own photo.</figcaption>
    </figure>
    {activeProduct && <ProductDetail product={activeProduct} price={price} onClose={() => setActive(null)} added={added === activeProduct.id} onAdded={() => {
      add(activeProduct.id);
      setAdded(activeProduct.id);
      window.setTimeout(() => setAdded((current) => current === activeProduct.id ? null : current), 1800);
    }}/>}
    </div>
    <aside className="home-drawer-list px-5 md:px-0" aria-label="Pieces in Lora's drawer">
      <p className="mb-3 text-sm leading-relaxed text-[#3D2C29]">The pieces I keep close, and the ones I’d lend you.</p>
      <p className="text-sm leading-relaxed text-[#2E2622]/60">Choose a piece here, or find its number in the photo.</p>
      <ol className="mt-4 divide-y divide-[#4A4D32]/15">
        {orderedProducts.map((product, index) => <li key={product.id}>
          <button type="button" onClick={() => openProduct(product.id)} onMouseEnter={() => setHighlighted(product.id)} onMouseLeave={() => setHighlighted(null)} onFocus={() => setHighlighted(product.id)} onBlur={() => setHighlighted(null)} className={`home-drawer-list-item flex min-h-[58px] w-full items-center gap-3 border-b border-transparent py-2 text-left transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#6B6E4A] ${highlighted === product.id || (!highlighted && active === product.id) ? "is-highlighted" : ""}`} aria-expanded={active === product.id} aria-controls="drawer-product-detail" data-testid={`button-drawer-product-${product.id}`}>
            <span className="font-mono text-[11px] tabular-nums text-[#6B6E4A]">{String(index + 1).padStart(2, "0")}</span>
            <span className="min-w-0 flex-1">
              <span className="text-[15px] leading-relaxed">{product.name}</span>
              <span className="whitespace-nowrap text-sm text-[#2E2622]/70"> — {price(product).replace(/\.00$/, "")}</span>
            </span>
          </button>
        </li>)}
      </ol>
    </aside>
    <p className="mt-2 px-5 text-[10px] text-[#2E2622]/50 md:px-0 md:col-start-1">Sample image · placeholder until my own drawer photo arrives</p>
  </div>;
}

function ProductDetail({ product, price, onClose, added, onAdded }: { product: Product; price: (product: Product) => string; onClose: () => void; added: boolean; onAdded: () => void }) {
  return <aside id="drawer-product-detail" className="home-hotspot-card absolute bottom-4 left-4 z-20 flex w-[min(290px,calc(100%_-_2rem))] items-center gap-3 border border-[#2E2622]/10 bg-[#F8F1E6] p-3 text-[#2E2622] shadow-[0_10px_36px_rgba(30,30,20,.2)]" aria-label={`${product.name} details`} data-testid={`card-drawer-detail-${product.id}`}>
    <div className="min-w-0 flex-1">
      <p className="text-[10px] uppercase tracking-[.12em] text-[#6B6E4A]">From my drawer</p>
      <p className="mt-1 text-sm leading-tight">{product.name}</p>
      <p className="mt-1 text-xs text-[#2E2622]/65">{price(product)}</p>
      <button type="button" onClick={(event) => { event.stopPropagation(); if (!added) onAdded(); }} className="mt-2 min-h-11 border-b border-[#4A4D32]/50 px-1 text-xs text-[#4A4D32] hover:border-[#4A4D32]" data-testid={`button-drawer-add-${product.id}`}>{added ? "Added to bag" : "Add to bag"}</button>
    </div>
    <button type="button" onClick={(event) => { event.stopPropagation(); onClose(); }} className="grid h-10 w-10 shrink-0 place-items-center" aria-label={`Close ${product.name} details`} data-testid="button-close-drawer-detail"><X size={16}/></button>
  </aside>;
}
