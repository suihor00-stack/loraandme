import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import { createPortal } from "react-dom";
import { products, type Product } from "@/data/products";
import { drawerSpots, lightBounds, placeDrawerPopover, type PopoverPlacement } from "./drawer-geometry";
import { DrawerProductDetail, type DrawerDetailMode } from "./drawer-product-detail";
import "./drawer-editorial.css";

export function DrawerEdit({ imageSrc, price, add }: { imageSrc: string; price: (product: Product) => string; add: (id: string) => void }) {
  const [active, setActive] = useState<string | null>(null);
  const activeRef = useRef<string | null>(null);
  activeRef.current = active;
  const [highlighted, setHighlighted] = useState<string | null>(null);
  const [added, setAdded] = useState<string | null>(null);
  const [discovered, setDiscovered] = useState(false);
  const [presentation, setPresentation] = useState<{ mode: DrawerDetailMode; placement: PopoverPlacement | null; ready: boolean }>({ mode: "beside", placement: null, ready: false });
  const root = useRef<HTMLDivElement>(null);
  const photo = useRef<HTMLElement>(null);
  const detail = useRef<HTMLElement>(null);
  const trigger = useRef<HTMLButtonElement | null>(null);
  const addTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const gradientId = useId().replace(/:/g, "");
  const selectedSpot = drawerSpots.find(spot => spot.id === active);
  const selectedProduct = products.find(product => product.id === active);
  const orderedProducts = drawerSpots.map(spot => products.find(product => product.id === spot.id)!);

  const close = useCallback((returnFocus = false) => {
    setActive(null);
    setHighlighted(null);
    if (returnFocus) trigger.current?.focus({ preventScroll: true });
  }, []);

  const openProduct = (id: string, event: MouseEvent<HTMLButtonElement>) => {
    trigger.current = event.currentTarget;
    setActive(id);
    if (event.detail === 0) {
      requestAnimationFrame(() => detail.current?.focus({ preventScroll: true }));
    }
  };

  useEffect(() => {
    const onPointerDown = (event: PointerEvent) => {
      if (!(event.target instanceof Node)) return;
      if (!root.current?.contains(event.target) && !detail.current?.contains(event.target)) close();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && activeRef.current && !document.querySelector('[role="dialog"]')) {
        event.preventDefault();
        close(true);
      }
    };
    const onFocusIn = (event: FocusEvent) => {
      if (event.target instanceof Element && event.target.closest('[role="dialog"]')) close();
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("focusin", onFocusIn);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("focusin", onFocusIn);
      if (addTimer.current) clearTimeout(addTimer.current);
    };
  }, [close]);

  useEffect(() => {
    const target = photo.current;
    if (!target) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setDiscovered(true);
      observer.disconnect();
    }, { threshold: .25 });
    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const target = root.current;
    if (!target) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) close();
    });
    observer.observe(target);
    return () => observer.disconnect();
  }, [close]);

  useLayoutEffect(() => {
    if (!selectedSpot || !photo.current || !detail.current) return;
    const update = () => {
      const image = photo.current!;
      const card = detail.current!;
      const width = image.clientWidth;
      const height = image.clientHeight;
      const mobile = window.matchMedia("(max-width: 767px)").matches;
      const viewportHeight = window.visualViewport?.height ?? window.innerHeight;
      let mode: DrawerDetailMode;
      let placement: PopoverPlacement | null = null;
      if (mobile) {
        const headerHeight = document.querySelector("header")?.getBoundingClientRect().height ?? 100;
        const zone = lightBounds(selectedSpot, width, height);
        mode = viewportHeight >= Math.max(600, headerHeight + card.offsetHeight + zone.height + 56) ? "sheet" : "inline";
      } else {
        placement = placeDrawerPopover(selectedSpot, width, height, 284, card.offsetHeight);
        mode = placement ? "popover" : "beside";
      }
      setPresentation(previous =>
        previous.ready && previous.mode === mode && JSON.stringify(previous.placement) === JSON.stringify(placement)
          ? previous : { mode, placement, ready: true },
      );
    };
    const observer = new ResizeObserver(update);
    observer.observe(photo.current);
    observer.observe(detail.current);
    window.addEventListener("resize", update);
    window.visualViewport?.addEventListener("resize", update);
    update();
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", update);
      window.visualViewport?.removeEventListener("resize", update);
    };
  }, [selectedSpot, presentation.mode]);

  // Move the page only after an explicit mobile selection, never while hovering.
  useEffect(() => {
    if (!selectedSpot || !presentation.ready || !photo.current || !detail.current) return;
    if (presentation.mode !== "sheet" && presentation.mode !== "inline") return;
    const frame = requestAnimationFrame(() => {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (presentation.mode === "inline") {
        detail.current?.scrollIntoView({ block: "nearest", behavior: reduce ? "instant" : "smooth" });
        return;
      }
      const rect = photo.current!.getBoundingClientRect();
      const zone = lightBounds(selectedSpot, rect.width, rect.height);
      const headerBottom = document.querySelector("header")?.getBoundingClientRect().bottom ?? 100;
      const sheetTop = detail.current!.getBoundingClientRect().top;
      const top = rect.top + zone.y;
      const bottom = top + zone.height;
      const delta = top < headerBottom + 20 ? top - headerBottom - 20 : bottom > sheetTop - 20 ? bottom - sheetTop + 20 : 0;
      if (Math.abs(delta) > 2) window.scrollBy({ top: delta, behavior: reduce ? "instant" : "smooth" });
    });
    return () => cancelAnimationFrame(frame);
  }, [selectedSpot, presentation.mode, presentation.ready]);

  const productDetail = selectedProduct && selectedSpot ? <DrawerProductDetail
    ref={detail}
    product={selectedProduct}
    spot={selectedSpot}
    imageSrc={imageSrc}
    price={price(selectedProduct)}
    mode={presentation.mode}
    placement={presentation.placement}
    measuring={!presentation.ready}
    added={added === selectedProduct.id}
    onClose={() => close(true)}
    onAdded={() => {
      add(selectedProduct.id);
      setAdded(selectedProduct.id);
      if (addTimer.current) clearTimeout(addTimer.current);
      addTimer.current = setTimeout(() => setAdded(null), 1800);
    }}
  /> : null;

  return <div ref={root} className="home-drawer-image relative mx-auto grid w-full max-w-[1320px] gap-7 px-0 md:ml-[7vw] md:mr-0 md:w-[86vw] md:grid-cols-[minmax(0,1fr)_minmax(230px,310px)] md:items-start md:gap-9" data-discovered={discovered} data-selected-product={active ?? undefined} data-testid="drawer-interactive">
    <div className="home-drawer-photo relative min-w-0">
      <figure ref={photo} className="drawer-photograph relative m-0 aspect-square w-full overflow-hidden bg-[#E6E4D6]" onClick={event => { if (event.target instanceof Element && !event.target.closest("button")) close(); }}>
        <img src={imageSrc} alt="An open wooden jewellery drawer with chains, hoops, pearls and rings; sample image pending Lora's own photo" className="absolute inset-0 h-full w-full object-cover" data-testid="img-jewellery-drawer"/>
        <svg className="drawer-spotlight" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" data-testid="drawer-spotlight" data-active={active ?? ""}>
          <defs>
            {drawerSpots.map(spot => <radialGradient key={spot.id} id={`${gradientId}-${spot.id}`} gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform={`translate(${spot.light.x} ${spot.light.y}) rotate(${spot.light.angle}) scale(${spot.light.rx} ${spot.light.ry})`}>
              <stop offset="0" stopColor="#000" stopOpacity="0"/>
              <stop offset=".5" stopColor="#000" stopOpacity="0"/>
              <stop offset="1" stopColor="#000" stopOpacity=".23"/>
            </radialGradient>)}
          </defs>
          {drawerSpots.map(spot => <rect key={spot.id} width="100" height="100" fill={`url(#${gradientId}-${spot.id})`} style={{ opacity: active === spot.id ? 1 : 0 }}/>)}
        </svg>
        {drawerSpots.map((spot, index) => {
          const product = orderedProducts[index];
          const isHighlighted = highlighted === spot.id || (!highlighted && active === spot.id);
          return <button key={spot.id} type="button"
            aria-label={`Explore ${product.name}, item ${String(index + 1).padStart(2, "0")}, ${price(product)}`}
            aria-expanded={active === spot.id} aria-pressed={active === spot.id} aria-controls="drawer-product-detail"
            onClick={event => openProduct(spot.id, event)}
            onMouseEnter={() => setHighlighted(spot.id)} onMouseLeave={() => setHighlighted(null)}
            onFocus={() => setHighlighted(spot.id)} onBlur={() => setHighlighted(null)}
            className={`home-hotspot absolute z-10 grid h-11 w-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-transparent ${isHighlighted ? "is-highlighted" : ""}`}
            style={{ left: `${spot.x}%`, top: `${spot.y}%`, "--spot-order": index } as CSSProperties}
            data-testid={`button-drawer-hotspot-${index + 1}`}
          ><span className="home-hotspot-marker"><span className="drawer-discovery-glint"/><span className="home-hotspot-dot"/><span className="home-hotspot-number">{String(index + 1).padStart(2, "0")}</span></span></button>;
        })}
        <figcaption className="sr-only">Sample drawer image; placeholder pending Lora's own photo.</figcaption>
      </figure>
      {selectedProduct && presentation.mode === "popover" && presentation.placement && <svg className="drawer-leader" width="100%" height="100%" aria-hidden="true"><line {...presentation.placement.leader}/></svg>}
      {(presentation.mode === "popover" || presentation.mode === "inline") && productDetail}
    </div>
    <aside className="home-drawer-list px-5 md:px-0" aria-label="Pieces in Lora's drawer">
      <p className="mb-3 text-sm leading-relaxed text-[#3D2C29]">The pieces I keep close, and the ones I’d lend you.</p>
      {presentation.mode === "beside" && productDetail}
      <ol className="mt-4 divide-y divide-[#4A4D32]/15">
        {orderedProducts.map((product, index) => <li key={product.id}>
          <button type="button" onClick={event => openProduct(product.id, event)}
            onMouseEnter={() => setHighlighted(product.id)} onMouseLeave={() => setHighlighted(null)}
            onFocus={() => setHighlighted(product.id)} onBlur={() => setHighlighted(null)}
            className={`home-drawer-list-item ${highlighted === product.id || (!highlighted && active === product.id) ? "is-highlighted" : ""}`}
            aria-expanded={active === product.id} aria-controls="drawer-product-detail"
            data-selected={active === product.id} data-testid={`button-drawer-product-${product.id}`}
          >
            <span className="drawer-index-number">{String(index + 1).padStart(2, "0")}</span>
            <span className="drawer-index-name">{product.name}</span>
            <span className="drawer-index-price">{price(product).replace(/\.00$/, "")}</span>
          </button>
        </li>)}
      </ol>
    </aside>
    <p className="mt-2 px-5 text-[10px] text-[#2E2622]/50 md:px-0 md:col-start-1">Sample image · placeholder until my own drawer photo arrives</p>
    <span className="sr-only" role="status" aria-live="polite">{selectedProduct ? `${selectedProduct.name}, ${price(selectedProduct)} selected. Product details and Add to bag are available.` : ""}</span>
    {presentation.mode === "sheet" && productDetail && createPortal(productDetail, document.body)}
  </div>;
}
