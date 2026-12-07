import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { products, type Product } from "@/data/products";

type Spot = { id: string; x: number; y: number };
type CardPosition = { left: number; top: number; pointer: "left" | "right" | "top" | "bottom"; pointerOffset: number };
const spots: Spot[] = [
  { id: "little-heart", x: 40, y: 36 },
  { id: "layer-set", x: 47, y: 51 },
  { id: "huggie-hoops", x: 62, y: 45 },
  { id: "pearl-drop", x: 77, y: 54 },
  { id: "pearl-ring", x: 62, y: 61 },
  { id: "stack-trio", x: 62, y: 75 },
];
const notes: Record<string, string> = {
  "little-heart": "An easy first layer.",
  "layer-set": "Two lengths. One easy finish.",
  "huggie-hoops": "A clean little everyday finish.",
  "pearl-drop": "A little pearl, from desk to dinner.",
  "pearl-ring": "One pearl. Nothing else needed.",
  "stack-trio": "Together, or across your hand.",
};
const packshot = (product: Product) => `${import.meta.env.BASE_URL}images/${product.id === "huggie-hoops" ? "p-earrings.jpg" : product.category === "necklaces" ? "v2-p-necklace.jpg" : product.category === "earrings" ? "v2-p-earrings.jpg" : "v2-p-rings.jpg"}`;
const orderedProducts = spots.map((spot) => products.find((product) => product.id === spot.id)!);

export function DrawerEdit({ imageSrc, price, add }: { imageSrc: string; price: (product: Product) => string; add: (id: string) => void }) {
  const [active, setActive] = useState<string | null>(null);
  const [highlighted, setHighlighted] = useState<string | null>(null);
  const [added, setAdded] = useState<string | null>(null);
  const [position, setPosition] = useState<CardPosition | null>(null);
  const [entered, setEntered] = useState(false);
  const [spotlight, setSpotlight] = useState(spots[0]);
  const [openRequest, setOpenRequest] = useState(0);
  const [isMobile, setIsMobile] = useState(() => window.matchMedia("(max-width: 1099px)").matches);
  const root = useRef<HTMLDivElement>(null);
  const photoRef = useRef<HTMLDivElement>(null);
  const figureRef = useRef<HTMLElement>(null);
  const cardRef = useRef<HTMLElement>(null);
  const sheetRef = useRef<HTMLElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);
  const addedTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const activeProduct = orderedProducts.find(product => product.id === active);
  const activeSpot = spots.find(spot => spot.id === active);

  useEffect(() => {
    const media = window.matchMedia("(max-width: 1099px)");
    const update = () => setIsMobile(media.matches);
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const node = root.current;
    if (!node || entered) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setEntered(true);
      observer.disconnect();
    }, { threshold: .18 });
    observer.observe(node);
    return () => observer.disconnect();
  }, [entered]);

  useEffect(() => () => {
    if (addedTimer.current) clearTimeout(addedTimer.current);
  }, []);

  const dismiss = useCallback((restoreFocus = true) => {
    setActive(null);
    setPosition(null);
    if (restoreFocus) requestAnimationFrame(() => returnFocusRef.current?.focus({ preventScroll: true }));
  }, []);

  const openProduct = (id: string, trigger: HTMLElement) => {
    returnFocusRef.current = trigger;
    setSpotlight(spots.find(spot => spot.id === id)!);
    setActive(id);
    setOpenRequest(current => current + 1);
    setAdded(null);
    if (addedTimer.current) clearTimeout(addedTimer.current);
  };

  useEffect(() => {
    if (!active) return;
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target;
      if (!(target instanceof Node)) return;
      if (photoRef.current?.contains(target) || sheetRef.current?.contains(target)) return;
      if (target instanceof Element && target.closest(".refined-list-item")) return;
      dismiss(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") { event.preventDefault(); dismiss(); }
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => { document.removeEventListener("pointerdown", onPointerDown); document.removeEventListener("keydown", onKeyDown); };
  }, [active, dismiss]);

  useLayoutEffect(() => {
    if (!activeSpot || isMobile) { setPosition(null); return; }
    const photo = photoRef.current;
    const card = cardRef.current;
    if (!photo || !card) return;
    const measure = () => {
      const bounds = photo.getBoundingClientRect();
      const size = card.getBoundingClientRect();
      const x = bounds.width * activeSpot.x / 100;
      const y = bounds.height * activeSpot.y / 100;
      const gap = 48, pad = 12;
      const candidates = [
        { left: x + gap, top: y - size.height / 2, pointer: "left" as const },
        { left: x - size.width - gap, top: y - size.height / 2, pointer: "right" as const },
        { left: x - size.width / 2, top: y - size.height - gap, pointer: "bottom" as const },
        { left: x - size.width / 2, top: y + gap, pointer: "top" as const },
      ];
      const safe = candidates.map(candidate => {
        const left = Math.max(pad, Math.min(candidate.left, bounds.width - size.width - pad));
        const top = Math.max(pad, Math.min(candidate.top, bounds.height - size.height - pad));
        const clearance = Math.hypot(Math.max(left - x, 0, x - left - size.width), Math.max(top - y, 0, y - top - size.height));
        return { ...candidate, left, top, clearance };
      }).find(candidate => candidate.clearance >= 40);
      if (!safe) { setPosition(null); return; }
      const side = safe.pointer === "left" || safe.pointer === "right";
      const pointerOffset = side ? Math.max(14, Math.min(y - safe.top, size.height - 14)) : Math.max(14, Math.min(x - safe.left, size.width - 14));
      const next = { left: safe.left, top: safe.top, pointer: safe.pointer, pointerOffset };
      setPosition(current => current && current.left === next.left && current.top === next.top && current.pointer === next.pointer && current.pointerOffset === next.pointerOffset ? current : next);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(photo);
    observer.observe(card);
    return () => observer.disconnect();
  }, [activeSpot, isMobile]);

  useLayoutEffect(() => {
    if (!activeProduct) return;
    if (isMobile) {
      const sheet = sheetRef.current;
      const marker = figureRef.current?.querySelector<HTMLElement>(`[data-spot-id="${activeProduct.id}"]`);
      if (!sheet || !marker) return;
      const viewport = window.visualViewport;
      const ensureVisible = () => {
        const viewportTop = viewport?.offsetTop ?? 0;
        const viewportBottom = viewportTop + (viewport?.height ?? innerHeight);
        const markerRect = marker.getBoundingClientRect();
        const headerBottom = document.querySelector(".site-header-home")?.getBoundingClientRect().bottom ?? 0;
        const neededTop = Math.max(viewportTop + 72, headerBottom + 24);
        const neededBottom = viewportBottom - sheet.getBoundingClientRect().height - 28;
        const amount = markerRect.top < neededTop ? markerRect.top - neededTop : Math.max(0, markerRect.bottom - neededBottom);
        if (amount) window.scrollBy({ top: amount, behavior: "instant" });
      };
      ensureVisible();
      closeRef.current?.focus({ preventScroll: true });
      window.addEventListener("resize", ensureVisible);
      viewport?.addEventListener("resize", ensureVisible);
      return () => {
        window.removeEventListener("resize", ensureVisible);
        viewport?.removeEventListener("resize", ensureVisible);
      };
    }
    if (position) closeRef.current?.focus({ preventScroll: true });
    return undefined;
  }, [activeProduct, isMobile, openRequest, position]);

  const renderDetail = (inSheet: boolean) => activeProduct && <aside
    id="drawer-product-detail"
    ref={inSheet ? sheetRef : cardRef}
    className={`refined-detail ${inSheet ? "refined-detail--sheet" : "refined-detail--card"} ${position ? `pointer-${position.pointer}` : ""}`}
    aria-label={`${activeProduct.name} details`}
    role="region"
    data-testid={`card-drawer-detail-${activeProduct.id}`}
    style={!inSheet ? (position ? { left: position.left, top: position.top, "--pointer-offset": `${position.pointerOffset}px` } as CSSProperties : { left: 0, top: 0, visibility: "hidden" }) : undefined}
  >
    <img className="refined-detail-image" src={packshot(activeProduct)} alt={`${activeProduct.name} product`}/>
    <div className="refined-detail-copy">
      <p className="refined-detail-kicker">A little note from Lora</p>
      <h3>{activeProduct.name}</h3>
      <p className="refined-detail-price">{price(activeProduct)}</p>
    </div>
    <p className="refined-detail-note"><span className="sr-only">Lora's note: </span>{notes[activeProduct.id]}</p>
    <button type="button" className="refined-add" aria-live="polite" aria-disabled={added === activeProduct.id} onClick={() => {
      if (added === activeProduct.id) return;
      const id = activeProduct.id;
      add(id);
      setAdded(id);
      if (addedTimer.current) clearTimeout(addedTimer.current);
      addedTimer.current = setTimeout(() => setAdded(current => current === id ? null : current), 1800);
    }} data-testid={`button-drawer-add-${activeProduct.id}`}>{added === activeProduct.id ? "Added to bag" : "Add to bag"}</button>
    <button ref={closeRef} type="button" className="refined-close" onClick={() => dismiss()} aria-label={`Close ${activeProduct.name} details`} data-testid="button-close-drawer-detail"><X size={17} strokeWidth={1.6}/></button>
  </aside>;

  return <><div ref={root} className="refined-shell home-drawer-image relative mx-auto grid w-full max-w-[1320px] gap-7 px-0 md:ml-[7vw] md:mr-0 md:w-[86vw] md:grid-cols-[minmax(0,1fr)_minmax(230px,310px)] md:items-start md:gap-9" data-testid="drawer-interactive">
    <div ref={photoRef} className="home-drawer-photo refined-photo relative min-w-0">
    <figure ref={figureRef} className="refined-figure relative m-0 aspect-square w-full overflow-hidden bg-[#E6E4D6]" onClick={event => {
      if (event.target instanceof Element && !event.target.closest(".refined-hotspot")) dismiss(false);
    }}>
      <img src={imageSrc} alt="An open wooden jewellery drawer with chains, hoops, pearls and rings; sample image pending Lora's own photo" className="refined-drawer-image absolute inset-0 h-full w-full object-cover" data-testid="img-jewellery-drawer"/>
      <div className="refined-spotlight" aria-hidden="true" style={{ "--spot-x": `${spotlight.x}%`, "--spot-y": `${spotlight.y}%`, opacity: active ? 1 : 0 } as CSSProperties}/>
      {spots.map((spot, index) => {
        const product = products.find((item) => item.id === spot.id)!;
        const isHighlighted = highlighted === spot.id || (!highlighted && active === spot.id);
        return <button
          key={spot.id}
          data-spot-id={spot.id}
          type="button"
          aria-label={`Explore ${product.name}, item ${String(index + 1).padStart(2, "0")}`}
          aria-expanded={active === spot.id}
          aria-pressed={active === spot.id}
          aria-controls="drawer-product-detail"
          onClick={event => { event.stopPropagation(); openProduct(spot.id, event.currentTarget); }}
          onMouseEnter={() => setHighlighted(spot.id)}
          onMouseLeave={() => setHighlighted(null)}
          onFocus={() => setHighlighted(spot.id)}
          onBlur={() => setHighlighted(null)}
          className={`home-hotspot refined-hotspot absolute z-10 grid h-11 w-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-transparent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#F8F1E6] ${isHighlighted ? "is-highlighted" : ""} ${entered ? "is-entered" : ""}`}
          style={{ left: `${spot.x}%`, top: `${spot.y}%`, "--pulse-delay": `${index * 260}ms` } as CSSProperties}
          data-testid={`button-drawer-hotspot-${index + 1}`}
        ><span className="home-hotspot-marker"><span className="home-hotspot-dot"/><span className="home-hotspot-number">{String(index + 1).padStart(2, "0")}</span></span></button>;
      })}
      <figcaption className="sr-only">Sample drawer image; placeholder pending Lora's own photo.</figcaption>
    </figure>
    {activeProduct && !isMobile && renderDetail(false)}
    </div>
    <aside className="home-drawer-list refined-list px-5 md:px-0" aria-label="Pieces in Lora's drawer">
      <p className="refined-supporting">The pieces I keep close, and the ones I’d lend you.</p>
      <ol className="refined-list-items mt-4">
        {orderedProducts.map((product, index) => <li key={product.id}>
          <button type="button" onClick={event => openProduct(product.id, event.currentTarget)} onMouseEnter={() => setHighlighted(product.id)} onMouseLeave={() => setHighlighted(null)} onFocus={() => setHighlighted(product.id)} onBlur={() => setHighlighted(null)} className={`home-drawer-list-item refined-list-item ${active === product.id ? "is-selected" : ""} ${highlighted === product.id || (!highlighted && active === product.id) ? "is-highlighted" : ""}`} aria-expanded={active === product.id} aria-controls="drawer-product-detail" data-testid={`button-drawer-product-${product.id}`}>
            <span className="refined-list-number">{String(index + 1).padStart(2, "0")}</span>
            <span className="refined-list-text">
              <span className="refined-list-line"><span className="refined-list-name">{product.name}</span><span className="refined-list-price">{price(product).replace(/\.00$/, "")}</span></span>
              {active === product.id && <span className="refined-row-expanded"><img src={packshot(product)} alt=""/><span>{notes[product.id]}</span></span>}
            </span>
          </button>
        </li>)}
      </ol>
    </aside>
    <p className="refined-caption mt-2 px-5 text-[10px] md:px-0 md:col-start-1">Sample image · placeholder until my own drawer photo arrives</p>
  </div>{activeProduct && isMobile && createPortal(renderDetail(true), document.body)}</>;
}
