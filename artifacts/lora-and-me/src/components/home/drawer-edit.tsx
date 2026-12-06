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
  const [added, setAdded] = useState<string | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const activeProduct = active ? products.find((product) => product.id === active) : undefined;

  useEffect(() => {
    const onPointerDown = (event: PointerEvent) => {
      if (root.current && event.target instanceof Node && !root.current.contains(event.target)) setActive(null);
    };
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === "Escape") setActive(null); };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => { document.removeEventListener("pointerdown", onPointerDown); document.removeEventListener("keydown", onKeyDown); };
  }, []);

  return <div ref={root} className="home-drawer-image relative mx-auto w-full max-w-[1100px] md:ml-[10vw] md:mr-0 md:w-[min(74vw,1100px)]" data-testid="drawer-interactive">
    <figure className="relative m-0 aspect-square w-full overflow-hidden bg-[#E6E4D6]">
      <img src={imageSrc} alt="An open wooden jewellery drawer with chains, hoops, pearls and rings; sample image pending Lora's own photo" className="absolute inset-0 h-full w-full object-cover" data-testid="img-jewellery-drawer"/>
      {spots.map((spot, index) => {
        const product = products.find((item) => item.id === spot.id)!;
        const isActive = active === spot.id;
        return <button
          key={spot.id}
          type="button"
          aria-label={`${isActive ? "Close" : "Explore"} ${product.name}`}
          aria-expanded={isActive}
          aria-controls="drawer-product-detail"
          onClick={(event) => {
            // Hover and keyboard focus may already have opened this card.
            // A following activation must not immediately close it again.
            if (event.detail === 0 || window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
              setActive(spot.id);
            } else {
              setActive((current) => current === spot.id ? null : spot.id);
            }
          }}
          onMouseEnter={() => { if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) setActive(spot.id); }}
          onFocus={(event) => { if (window.matchMedia("(hover: hover) and (pointer: fine)").matches || event.currentTarget.matches(":focus-visible")) setActive(spot.id); }}
          className="home-hotspot absolute z-10 grid h-11 w-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-[#F7F3EE]/90 bg-[#4A4D32]/85 text-[#F7F3EE] shadow-[0_2px_10px_rgba(30,30,20,.18)] transition-colors hover:bg-[#2E3321] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F7F3EE]"
          style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
          data-testid={`button-drawer-hotspot-${index + 1}`}
        ><span className="text-xs tabular-nums">{String(index + 1).padStart(2, "0")}</span></button>;
      })}
      <figcaption className="sr-only">Sample drawer image; placeholder pending Lora's own photo.</figcaption>
    </figure>
    {activeProduct && <ProductDetail product={activeProduct} price={price} onClose={() => setActive(null)} added={added === activeProduct.id} onAdded={() => {
      add(activeProduct.id);
      setAdded(activeProduct.id);
      window.setTimeout(() => setAdded((current) => current === activeProduct.id ? null : current), 1800);
    }}/>}
    <p className="mt-2 px-5 text-[10px] text-[#2E2622]/50 md:px-0">Sample image · placeholder until my own drawer photo arrives</p>
  </div>;
}

function ProductDetail({ product, price, onClose, added, onAdded }: { product: Product; price: (product: Product) => string; onClose: () => void; added: boolean; onAdded: () => void }) {
  return <aside id="drawer-product-detail" className="home-hotspot-card absolute bottom-7 left-4 z-20 flex w-[min(290px,calc(100%-2rem))] items-center gap-3 border border-[#2E2622]/10 bg-[#F7F3EE] p-3 text-[#2E2622] shadow-[0_10px_36px_rgba(30,30,20,.2)]" aria-label={`${product.name} details`} data-testid={`card-drawer-detail-${product.id}`}>
    <div className="min-w-0 flex-1">
      <p className="text-[10px] uppercase tracking-[.12em] text-[#6B6E4A]">From my drawer</p>
      <p className="mt-1 text-sm leading-tight">{product.name}</p>
      <p className="mt-1 text-xs text-[#2E2622]/65">{price(product)}</p>
      <button type="button" onClick={(event) => { event.stopPropagation(); if (!added) onAdded(); }} className="mt-2 min-h-10 border-b border-[#4A4D32]/50 px-1 text-xs text-[#4A4D32] hover:border-[#4A4D32]" data-testid={`button-drawer-add-${product.id}`}>{added ? "Added to bag" : "Add to bag"}</button>
    </div>
    <button type="button" onClick={(event) => { event.stopPropagation(); onClose(); }} className="grid h-10 w-10 shrink-0 place-items-center" aria-label={`Close ${product.name} details`} data-testid="button-close-drawer-detail"><X size={16}/></button>
  </aside>;
}
