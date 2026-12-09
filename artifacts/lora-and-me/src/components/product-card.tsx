import { useId, useState } from "react";
import { Link } from "wouter";
import { ArrowUpRight } from "lucide-react";
import type { Product } from "@/data/products";
import {
  createProductLinkState,
  saveProductNavContext,
  type ProductNavContextInput,
} from "@/lib/product-navigation";

export function SpecList({
  p,
  compact = false,
  palette = "default",
}: {
  p: Product;
  compact?: boolean;
  palette?: "default" | "brand";
}) {
  const s = p.specs;
  const flags = [
    s.hypoallergenic && "Hypoallergenic",
    s.waterResistant && "Water-resistant",
    s.tarnishResistant && "Tarnish-resistant",
  ].filter(Boolean) as string[];
  const brand = palette === "brand";
  return (
    <div
      className={
        compact
          ? `text-[12px] leading-relaxed ${brand ? "text-[#3D2C29]/75" : "text-[#2E2622]/65"}`
          : `text-sm leading-relaxed ${brand ? "text-[#3D2C29]/80" : "text-[#2E2622]/75"}`
      }
      data-testid={`specs-${p.id}`}
    >
      <div>{s.material}</div>
      <div>{flags.join(" · ")}</div>
      <div>Size: {s.size}</div>
      <div className={`mt-1 text-[11px] ${brand ? "text-[#582D40]/70" : "text-[#B8976A]"}`}>
        Sample specs · pending verification
      </div>
    </div>
  );
}

export function ProductCard({
  p,
  price,
  onAdd,
  variant = "detail",
  secondaryImage,
  palette = "default",
  navContext,
  onNavigate,
}: {
  p: Product;
  price: string;
  onAdd?: () => void;
  variant?: "detail" | "home" | "collection";
  secondaryImage?: string;
  palette?: "default" | "brand";
  navContext?: ProductNavContextInput;
  onNavigate?: () => void;
}) {
  const [added, setAdded] = useState(false);
  const [noteExpanded, setNoteExpanded] = useState(false);
  const [secondaryLoaded, setSecondaryLoaded] = useState(false);
  const noteId = useId();
  const brand = palette === "brand" || variant === "collection";
  const linkState = navContext ? createProductLinkState(navContext) : undefined;
  const handleProductClick = () => {
    if (navContext) saveProductNavContext(p.id, navContext);
    onNavigate?.();
  };

  if (variant === "collection") {
    return (
      <article
        className={`product-card shop-product-card group flex h-full flex-col text-[#3D2C29]${
          secondaryImage ? " has-secondary-image" : ""
        }`}
        data-testid={`card-product-${p.id}`}
        onPointerEnter={() => {
          if (secondaryImage && !secondaryLoaded) setSecondaryLoaded(true);
        }}
      >
        <div className="shop-card-media-wrap relative overflow-hidden bg-[#582D40]/[0.04]">
          <Link
            href={`/products/${p.id}`}
            state={linkState}
            onClick={handleProductClick}
            className="shop-card-media relative block cursor-pointer overflow-hidden focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#582D40]"
            data-testid={`link-product-${p.id}`}
            aria-label={`View ${p.name}`}
          >
            <img
              src={p.image}
              alt={p.name}
              loading="lazy"
              className="shop-card-primary aspect-[4/5] w-full object-cover"
            />
            {secondaryImage && secondaryLoaded && (
              <img
                src={secondaryImage}
                alt={`${p.name} worn view`}
                loading="lazy"
                className="shop-card-secondary absolute inset-0 aspect-[4/5] h-full w-full object-cover"
              />
            )}
            <span
              className="shop-card-view"
              aria-hidden="true"
              data-testid={`overlay-view-piece-${p.id}`}
            >
              <span>View piece</span>
              <ArrowUpRight size={14} strokeWidth={1.6} />
            </span>
          </Link>
        </div>
        <div className="pt-3.5">
          <h3 className="text-[15px] font-medium leading-snug text-[#582D40] md:text-base">
            <Link
              href={`/products/${p.id}`}
              state={linkState}
              onClick={handleProductClick}
              className="cursor-pointer transition-colors duration-200 hover:text-[#582D40]/75 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#582D40]"
            >
              {p.name}
            </Link>
          </h3>
          <p
            className="mt-1 text-sm text-[#3D2C29]"
            data-testid={`text-price-${p.id}`}
          >
            {price}
          </p>
        </div>
      </article>
    );
  }

  return (
    <article
      className={`product-card group flex h-full flex-col ${brand ? "text-[#3D2C29]" : "text-[#2E2622]"}`}
      data-testid={`card-product-${p.id}`}
    >
      <div className={`relative overflow-hidden ${brand ? "bg-[#F8F1E6]" : "bg-[#E6E4D6]"}`}>
        <Link
          href={`/products/${p.id}`}
          state={linkState}
          onClick={handleProductClick}
          className={`relative block overflow-hidden focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 ${
            brand ? "focus-visible:outline-[#582D40]" : "focus-visible:outline-[#4A4D32]"
          }`}
          data-testid={`link-product-${p.id}`}
          aria-label={`View ${p.name}`}
        >
          <img
            src={p.image}
            alt={p.name}
            className={`aspect-[4/5] w-full object-cover transition-opacity duration-500 ease-out ${
              variant === "home" && secondaryImage
                ? "group-hover:opacity-0 group-focus-within:opacity-0"
                : ""
            }`}
          />
          {variant === "home" && secondaryImage && (
            <img
              src={secondaryImage}
              alt={`Illustrative on-model styling for ${p.name}`}
              className="absolute inset-0 aspect-[4/5] h-full w-full object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-focus-within:opacity-100"
            />
          )}
          {variant === "detail" && (
            <span
              className={`absolute inset-x-0 bottom-0 hidden translate-y-full py-3 text-center text-sm transition-transform duration-500 group-hover:translate-y-0 md:block ${
                brand ? "bg-[#F8F1E6]/95 text-[#582D40]" : "bg-[#F7F3EE]/90"
              }`}
            >
              View piece
            </span>
          )}
        </Link>
        {variant === "home" && onAdd && (
          <button
            onClick={() => {
              onAdd();
              setAdded(true);
              window.setTimeout(() => setAdded(false), 2400);
            }}
            aria-label={`Add ${p.name} to bag`}
            className={`product-home-add absolute bottom-3 left-3 border px-4 py-2 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8976A] ${
              added
                ? "border-[#4A4D32] bg-[#4A4D32] text-[#F7F3EE]"
                : "border-[#F7F3EE] bg-[#F7F3EE] text-[#2E2622]"
            }`}
            data-testid={`button-add-${p.id}`}
          >
            {added ? "Added" : "Add to bag"}
          </button>
        )}
      </div>
      <div className={`flex flex-1 flex-col ${variant === "home" ? "pt-3" : "pt-4"}`}>
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-base font-medium leading-tight md:text-lg">
            <Link
              href={`/products/${p.id}`}
              state={linkState}
              onClick={handleProductClick}
              className={
                brand
                  ? "text-[#582D40] transition-colors hover:text-[#582D40]/75 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#582D40]"
                  : "hover:text-[#6B6E4A]"
              }
            >
              {p.name}
            </Link>
          </h3>
          <span
            className={`whitespace-nowrap text-sm ${brand ? "text-[#3D2C29]" : ""}`}
            data-testid={`text-price-${p.id}`}
          >
            {price}
          </span>
        </div>
        {variant !== "home" && onAdd && (
          <>
            <button
              onClick={() => setNoteExpanded((open) => !open)}
              aria-expanded={noteExpanded}
              aria-controls={noteId}
              className={`mt-2 w-fit text-left text-sm underline underline-offset-4 ${
                brand
                  ? "text-[#582D40] transition-colors hover:text-[#582D40]/75 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#582D40]"
                  : "text-[#6B6E4A]"
              }`}
              aria-label={`${noteExpanded ? "Hide" : "Read"} Lora's note about ${p.name}`}
              data-testid={`button-lora-note-${p.id}`}
            >
              Lora’s note
            </button>
            <p
              id={noteId}
              className={`lora-note mt-2 text-sm leading-relaxed ${
                brand ? "text-[#3D2C29]/80" : "text-[#2E2622]/70"
              } ${noteExpanded ? "opacity-100 translate-y-0" : ""}`}
              aria-label={`Lora's note: ${p.note}`}
            >
              {p.note}
            </p>
            <div className="mt-3">
              <SpecList p={p} compact palette={palette} />
            </div>
            <button
              onClick={() => {
                onAdd();
                setAdded(true);
                window.setTimeout(() => setAdded(false), 2400);
              }}
              aria-label={`Add ${p.name} to ${brand ? "cart" : "bag"}`}
              className={
                brand
                  ? `mt-5 w-full rounded-[4px] border px-3 py-3 text-sm font-medium transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#582D40] ${
                      added
                        ? "border-[#582D40] bg-[#582D40] text-[#F8F1E6]"
                        : "border-[#582D40]/35 bg-[#F8F1E6]/70 text-[#582D40] hover:border-[#582D40] hover:bg-[#582D40] hover:text-[#F8F1E6]"
                    }`
                  : `mt-5 w-full rounded-[4px] border px-3 py-3 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8976A] ${
                      added
                        ? "border-[#4A4D32] bg-[#4A4D32] text-[#F7F3EE]"
                        : "border-[#2E2622]/25 hover:border-[#4A4D32] hover:bg-[#E6E4D6]"
                    }`
              }
              data-testid={`button-add-${p.id}`}
            >
              {added ? "Added" : brand ? "Add to cart" : "Add to bag"}
            </button>
            <p
              role="status"
              aria-live="polite"
              className={`mt-2 min-h-5 text-xs ${brand ? "text-[#582D40]" : "text-[#4A4D32]"} ${
                added ? "opacity-100" : "opacity-0"
              }`}
            >
              {added ? "Good choice. I wear this one too." : ""}
            </p>
          </>
        )}
      </div>
    </article>
  );
}
