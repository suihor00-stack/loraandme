import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { Link } from "wouter";
import type { Product } from "@/data/products";
import {
  createProductLinkState,
  saveProductNavContext,
} from "@/lib/product-navigation";
import "./loras-picks.css";

const LORAS_PICKS_NAV = {
  source: "loras-picks" as const,
  returnTo: "/#loras-picks",
};

export function LorasPicks({ products, price }: { products: Product[]; price: (product: Product) => string }) {
  const rail = useRef<HTMLDivElement>(null);
  const id = useId().replace(/:/g, "");
  const [edges, setEdges] = useState({ previous: false, next: false });

  useEffect(() => {
    const element = rail.current;
    if (!element) return;
    const update = () => {
      const previous = element.scrollLeft > 2;
      const next = element.scrollLeft < element.scrollWidth - element.clientWidth - 2;
      setEdges(current => current.previous === previous && current.next === next ? current : { previous, next });
    };
    const observer = new ResizeObserver(update);
    observer.observe(element);
    if (element.firstElementChild) observer.observe(element.firstElementChild);
    element.addEventListener("scroll", update, { passive: true });
    update();
    return () => {
      observer.disconnect();
      element.removeEventListener("scroll", update);
    };
  }, [products.length]);

  const behaviour = (): ScrollBehavior => window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth";
  const step = (direction: number) => {
    const element = rail.current;
    if (!element) return;
    const card = element.querySelector<HTMLElement>(".picks-card");
    const gap = parseFloat(getComputedStyle(element).columnGap) || 0;
    element.scrollBy({ left: direction * ((card?.offsetWidth ?? element.clientWidth) + gap), behavior: behaviour() });
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.altKey || event.ctrlKey || event.metaKey || !["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    const element = rail.current;
    if (!element) return;
    event.preventDefault();
    const links = [...element.querySelectorAll<HTMLAnchorElement>("[data-picks-link]")];
    const focused = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>("[data-picks-link]") : null;
    if (focused) {
      const current = links.indexOf(focused);
      const next = event.key === "Home" ? 0 : event.key === "End" ? links.length - 1 : Math.max(0, Math.min(links.length - 1, current + (event.key === "ArrowRight" ? 1 : -1)));
      links[next]?.focus({ preventScroll: true });
      links[next]?.scrollIntoView({ block: "nearest", inline: "nearest", behavior: behaviour() });
    } else if (event.key === "Home" || event.key === "End") {
      element.scrollTo({ left: event.key === "Home" ? 0 : element.scrollWidth, behavior: behaviour() });
    } else step(event.key === "ArrowRight" ? 1 : -1);
  };

  return <div id="loras-picks" className="home-picks picks-editorial scroll-mt-24" role="region" aria-labelledby={`picks-heading-${id}`} data-testid="section-loras-picks">
    <div className="picks-header">
      <h3 id={`picks-heading-${id}`} className="picks-title">Lora's <em>picks.</em></h3>
      <div className="picks-arrows" aria-label="Product carousel controls">
        <button type="button" aria-label="Previous pieces" aria-controls={`picks-rail-${id}`} disabled={!edges.previous} onClick={() => step(-1)} data-testid="button-picks-previous"><ArrowLeft size={16} strokeWidth={1.5}/></button>
        <button type="button" aria-label="Next pieces" aria-controls={`picks-rail-${id}`} disabled={!edges.next} onClick={() => step(1)} data-testid="button-picks-next"><ArrowRight size={16} strokeWidth={1.5}/></button>
      </div>
    </div>
    <p id={`picks-help-${id}`} className="sr-only">Swipe or scroll to explore. Use the left and right arrow keys to browse, or Home and End to reach the first and last pieces.</p>
    <div ref={rail} id={`picks-rail-${id}`} className="home-product-rail picks-rail" role="list" aria-label="Lora's favourite pieces" aria-describedby={`picks-help-${id}`} tabIndex={0} onKeyDown={onKeyDown} data-testid="carousel-loras-picks">
      {products.map(product => <article key={product.id} className="picks-card" role="listitem">
        <Link href={`/products/${product.id}`} state={createProductLinkState(LORAS_PICKS_NAV)} onClick={() => saveProductNavContext(product.id, LORAS_PICKS_NAV)} className="picks-piece lm-card-trigger" aria-label={`View ${product.name}, ${price(product)}`} data-picks-link data-testid={`card-home-product-${product.id}`}>
          <div className="picks-image lm-card-media">
            <img src={product.image} alt={product.name} loading="lazy" width="800" height="1000" className="lm-card-primary"/>
            <span className="lm-card-view" aria-hidden="true" data-testid={`overlay-view-piece-${product.id}`}>
              <span>View piece</span>
              <ArrowUpRight size={14} strokeWidth={1.6}/>
            </span>
          </div>
          <div className="picks-meta">
            <span className="picks-name">{product.name}</span>
            <span className="picks-price">{price(product)}</span>
          </div>
        </Link>
      </article>)}
    </div>
    <div className="picks-footer">
      <Link href="/shop" className="picks-shop-all" data-testid="link-shop-all">Shop all <ArrowUpRight size={14} strokeWidth={1.5}/></Link>
    </div>
  </div>;
}
