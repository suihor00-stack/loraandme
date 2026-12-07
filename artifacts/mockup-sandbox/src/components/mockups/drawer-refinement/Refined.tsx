import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { products, type Product } from "./_products";
import "./_group.css";
import "./_refined.css";

type Spot = { id: string; x: number; y: number };
type CardPosition = { left: number; top: number; pointer: "left" | "right" | "top" | "bottom"; pointerOffset?: number };
const spots: Spot[] = [
  { id: "little-heart", x: 40, y: 36 },
  { id: "layer-set", x: 47, y: 51 },
  { id: "huggie-hoops", x: 62, y: 45 },
  { id: "pearl-drop", x: 77, y: 54 },
  { id: "pearl-ring", x: 62, y: 61 },
  { id: "stack-trio", x: 62, y: 75 },
];
const orderedProducts = spots.map((spot) => products.find((product) => product.id === spot.id)!);
const price = (product: Product) => `RM${product.price.toFixed(2)}`;
const notes: Record<string, string> = {
  "little-heart": "An easy first layer.",
  "layer-set": "Two lengths. One easy finish.",
  "huggie-hoops": "A clean little everyday finish.",
  "pearl-drop": "A little pearl, from desk to dinner.",
  "pearl-ring": "One pearl. Nothing else needed.",
  "stack-trio": "Together, or across your hand.",
};
const shortNote = (product: Product) => notes[product.id];
const packshot = (product: Product) => `/__mockup/images/${product.id === "huggie-hoops" ? "p-earrings.jpg" : product.category === "necklaces" ? "v2-p-necklace.jpg" : product.category === "earrings" ? "v2-p-earrings.jpg" : "v2-p-rings.jpg"}`;

export function Refined() {
  const [active, setActive] = useState<string | null>(null);
  const [highlighted, setHighlighted] = useState<string | null>(null);
  const [added, setAdded] = useState<string | null>(null);
  const [position, setPosition] = useState<CardPosition | null>(null);
  const [entered, setEntered] = useState(false);
  const [spotlight, setSpotlight] = useState(spots[0]);
  const [isMobile, setIsMobile] = useState(() => typeof window !== "undefined" && window.matchMedia("(max-width: 1099px)").matches);
  const sectionRef = useRef<HTMLElement>(null);
  const photoRef = useRef<HTMLDivElement>(null);
  const figureRef = useRef<HTMLElement>(null);
  const cardRef = useRef<HTMLElement>(null);
  const sheetRef = useRef<HTMLElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);
  const activeProduct = active ? orderedProducts.find((product) => product.id === active) : undefined;
  const activeSpot = spots.find((spot) => spot.id === active);
  useEffect(() => {
    const media = window.matchMedia("(max-width: 1099px)");
    const update = () => setIsMobile(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const node = sectionRef.current;
    if (!node || entered) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setEntered(true);
        observer.disconnect();
      }
    }, { threshold: 0.18 });
    observer.observe(node);
    return () => observer.disconnect();
  }, [entered]);

  const dismiss = useCallback((restoreFocus = true) => {
    setActive(null);
    setPosition(null);
    if (restoreFocus) window.requestAnimationFrame(() => returnFocusRef.current?.focus());
  }, []);

  const openProduct = (id: string, trigger: HTMLElement) => {
    returnFocusRef.current = trigger;
    setSpotlight(spots.find(spot => spot.id === id)!);
    setActive(id);
    setAdded(null);
  };

  useEffect(() => {
    if (!active) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        dismiss();
      }
    };
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target;
      if (!(target instanceof Node)) return;
      if (photoRef.current?.contains(target) || sheetRef.current?.contains(target)) return;
      if (target instanceof Element && target.closest(".refined-list-item")) return;
      dismiss(false);
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [active, dismiss]);

  useLayoutEffect(() => {
    if (!activeProduct || !activeSpot || isMobile) {
      setPosition(null);
      return;
    }
    const photo = photoRef.current;
    const card = cardRef.current;
    if (!photo || !card) return;
    const measure = () => {
      const photoRect = photo.getBoundingClientRect();
      const cardRect = card.getBoundingClientRect();
      const px = photoRect.width * activeSpot.x / 100;
      const py = photoRect.width * activeSpot.y / 100;
      const pad = 12;
      const gap = 48;
      const radius = 40;
      const candidates: CardPosition[] = [
        { left: px + gap, top: py - cardRect.height / 2, pointer: "left" },
        { left: px - cardRect.width - gap, top: py - cardRect.height / 2, pointer: "right" },
        { left: px - cardRect.width / 2, top: py - cardRect.height - gap, pointer: "bottom" },
        { left: px - cardRect.width / 2, top: py + gap, pointer: "top" },
      ];
      const safe = candidates.map((candidate) => {
        const left = Math.max(pad, Math.min(candidate.left, photoRect.width - cardRect.width - pad));
        const top = Math.max(pad, Math.min(candidate.top, photoRect.height - cardRect.height - pad));
        const closestX = Math.max(left, Math.min(px, left + cardRect.width));
        const closestY = Math.max(top, Math.min(py, top + cardRect.height));
        const clearance = Math.hypot(closestX - px, closestY - py);
        return { ...candidate, left, top, clearance };
      }).find((candidate) => candidate.clearance >= radius);
      if (safe) {
        const horizontalSide = safe.pointer === "left" || safe.pointer === "right";
        const pointerOffset = horizontalSide
          ? Math.max(14, Math.min(py - safe.top, cardRect.height - 14))
          : Math.max(14, Math.min(px - safe.left, cardRect.width - 14));
        const next = { left: safe.left, top: safe.top, pointer: safe.pointer, pointerOffset };
        setPosition((current) => current && current.left === next.left && current.top === next.top && current.pointer === next.pointer && current.pointerOffset === next.pointerOffset ? current : next);
      } else setPosition(null);
    };
    measure();
    const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(measure) : null;
    observer?.observe(photo);
    observer?.observe(card);
    window.addEventListener("resize", measure);
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [activeProduct, activeSpot, isMobile]);

  useLayoutEffect(() => {
    if (!activeProduct || !isMobile) return;
    const sheet = sheetRef.current;
    const marker = figureRef.current?.querySelector<HTMLElement>(`[data-spot-id="${activeProduct.id}"]`);
    if (!sheet || !marker) return;
    const viewport = window.visualViewport;
    const viewportBottom = (viewport?.offsetTop ?? 0) + (viewport?.height ?? window.innerHeight);
    const sheetHeight = sheet.getBoundingClientRect().height;
    const markerRect = marker.getBoundingClientRect();
    const breathingRoom = 28;
    const neededBottom = viewportBottom - sheetHeight - breathingRoom;
    const neededTop = (viewport?.offsetTop ?? 0) + 72;
    const scrollAmount = markerRect.top < neededTop
      ? markerRect.top - neededTop
      : Math.max(0, markerRect.bottom - neededBottom);
    if (scrollAmount !== 0) {
      window.scrollBy({
        top: scrollAmount,
        // Position the piece before the sheet paints, so its slide never hides it.
        behavior: "instant",
      });
    }
    closeRef.current?.focus({ preventScroll: true });
  }, [activeProduct, isMobile]);

  useLayoutEffect(() => {
    if (activeProduct && !isMobile) closeRef.current?.focus({ preventScroll: true });
  }, [activeProduct, isMobile, position]);

  const handlePhotoPointer = (event: React.SyntheticEvent<HTMLElement>) => {
    if (event.target instanceof Element && !event.target.closest(".refined-hotspot")) dismiss(false);
  };

  const renderDetail = (inSheet: boolean) => activeProduct && (
    <aside
      id="drawer-product-detail"
      ref={inSheet ? sheetRef : cardRef}
      className={`refined-detail ${inSheet ? "refined-detail--sheet" : "refined-detail--card"} ${position ? `pointer-${position.pointer}` : ""}`}
      aria-label={`${activeProduct.name} details`}
      role="region"
      data-testid={`card-drawer-detail-${activeProduct.id}`}
      style={!inSheet ? (position ? { left: position.left, top: position.top, "--pointer-offset": `${position.pointerOffset}px` } as React.CSSProperties : { left: 0, top: 0, visibility: "hidden" }) : undefined}
    >
      <img className="refined-detail-image" src={packshot(activeProduct)} alt={`${activeProduct.name} product`} />
      <div className="refined-detail-copy">
        <p className="refined-detail-kicker">A little note from Lora</p>
        <h3>{activeProduct.name}</h3>
        <p className="refined-detail-price">{price(activeProduct)}</p>
      </div>
      <p className="refined-detail-note"><span className="sr-only">Lora's note: </span>{shortNote(activeProduct)}</p>
      <button
          type="button"
          className="refined-add"
          onClick={() => setAdded(activeProduct.id)}
          data-testid={`button-drawer-add-${activeProduct.id}`}
        >{added === activeProduct.id ? "Added in preview" : "Add to bag"}</button>
      <button ref={closeRef} type="button" className="refined-close" onClick={() => dismiss()} aria-label={`Close ${activeProduct.name} details`} data-testid="button-close-drawer-detail">
        <X size={17} strokeWidth={1.6} />
      </button>
    </aside>
  );

  return (
    <div className="refined-shell home-burgundy-colorway">
      <section ref={sectionRef} id="drawer" className="refined-section overflow-hidden pb-14 pt-16 md:pb-24 md:pt-24" data-testid="section-drawer">
        <div className="home-drawer-heading mb-8 flex items-end justify-between gap-5 px-5 md:mb-10 md:pl-[10vw] md:pr-[8vw]">
          <div>
            <p className="label text-[#6B6E4A]">A few things I reach for</p>
            <h2 className="mt-3 max-w-[12ch] text-4xl leading-[.97] tracking-[-.045em] md:text-6xl">Inside my <em className="serif-accent">drawer.</em></h2>
          </div>
        </div>
        <div className="home-drawer-image refined-layout relative mx-auto grid w-full max-w-[1320px] gap-7 px-0 md:ml-[7vw] md:mr-0 md:w-[86vw] md:grid-cols-[minmax(0,1fr)_minmax(230px,310px)] md:items-start md:gap-9" data-testid="drawer-interactive">
          <div ref={photoRef} className="home-drawer-photo refined-photo relative min-w-0">
            <figure ref={figureRef} className={`refined-figure relative m-0 aspect-square w-full overflow-hidden bg-[#E6E4D6] ${active ? "has-selection" : ""}`} onClick={handlePhotoPointer}>
              <img src="/__mockup/images/drawer.jpg" alt="An open wooden jewellery drawer with chains, hoops, pearls and rings; sample image pending Lora's own photo" className="refined-drawer-image absolute inset-0 h-full w-full object-cover" data-testid="img-jewellery-drawer" />
              <div className="refined-spotlight" aria-hidden="true" style={{ "--spot-x": `${spotlight.x}%`, "--spot-y": `${spotlight.y}%`, opacity: active ? 1 : 0 } as React.CSSProperties} />
              {spots.map((spot, index) => {
                const product = orderedProducts[index];
                const isSelected = active === spot.id;
                const isHighlighted = highlighted === spot.id || (!highlighted && isSelected);
                return <button
                  key={spot.id}
                  type="button"
                  data-spot-id={spot.id}
                  aria-label={`Explore ${product.name}, item ${String(index + 1).padStart(2, "0")}`}
                  aria-expanded={isSelected}
                  aria-pressed={isSelected}
                  aria-controls="drawer-product-detail"
                  onClick={(event) => { event.stopPropagation(); openProduct(spot.id, event.currentTarget); }}
                  onMouseEnter={() => setHighlighted(spot.id)}
                  onMouseLeave={() => setHighlighted(null)}
                  onFocus={() => setHighlighted(spot.id)}
                  onBlur={() => setHighlighted(null)}
                  className={`home-hotspot refined-hotspot absolute z-10 grid h-11 w-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-transparent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#F8F1E6] ${isHighlighted ? "is-highlighted" : ""} ${entered ? "is-entered" : ""}`}
                  style={{ left: `${spot.x}%`, top: `${spot.y}%`, "--pulse-delay": `${index * 260}ms` } as React.CSSProperties}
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
              {orderedProducts.map((product, index) => {
                const selected = active === product.id;
                const highlightedRow = highlighted === product.id || (!highlighted && selected);
                return <li key={product.id}>
                  <button
                    type="button"
                    onClick={(event) => openProduct(product.id, event.currentTarget)}
                    onMouseEnter={() => setHighlighted(product.id)}
                    onMouseLeave={() => setHighlighted(null)}
                    onFocus={() => setHighlighted(product.id)}
                    onBlur={() => setHighlighted(null)}
                    className={`home-drawer-list-item refined-list-item ${selected ? "is-selected" : ""} ${highlightedRow ? "is-highlighted" : ""}`}
                    aria-expanded={selected}
                    aria-controls="drawer-product-detail"
                    data-testid={`button-drawer-product-${product.id}`}
                  >
                    <span className="refined-list-number">{String(index + 1).padStart(2, "0")}</span>
                    <span className="refined-list-text">
                      <span className="refined-list-line"><span className="refined-list-name">{product.name}</span><span className="refined-list-price">{price(product).replace(/\.00$/, "")}</span></span>
                      {selected && <span className="refined-row-expanded"><img src={packshot(product)} alt="" /><span>{shortNote(product)}</span></span>}
                    </span>
                  </button>
                </li>;
              })}
            </ol>
          </aside>
          <p className="refined-caption mt-2 px-5 text-[10px] md:px-0 md:col-start-1">Sample image · placeholder until my own drawer photo arrives</p>
        </div>
      </section>
      {activeProduct && isMobile && renderDetail(true)}
    </div>
  );
}
