import { forwardRef, type CSSProperties } from "react";
import { Link } from "wouter";
import { ArrowUpRight, X } from "lucide-react";
import type { Product } from "@/data/products";
import { createProductLinkState, saveProductNavContext } from "@/lib/product-navigation";
import type { DrawerSpot, PopoverPlacement } from "./drawer-geometry";

export type DrawerDetailMode = "popover" | "beside" | "sheet" | "inline";

type Props = {
  product: Product;
  spot: DrawerSpot;
  imageSrc: string;
  price: string;
  mode: DrawerDetailMode;
  placement: PopoverPlacement | null;
  measuring?: boolean;
  added: boolean;
  onClose: () => void;
  onAdded: () => void;
  onNavigate?: () => void;
};

export const DrawerProductDetail = forwardRef<HTMLElement, Props>(function DrawerProductDetail(
  { product, spot, imageSrc, price, mode, placement, measuring, added, onClose, onAdded, onNavigate }, ref,
) {
  const style = {
    ...(mode === "popover" && placement ? { left: placement.x, top: placement.y, width: placement.width } : {}),
    "--drawer-pointer-x": `${placement?.pointer.x ?? 0}px`,
    "--drawer-pointer-y": `${placement?.pointer.y ?? 0}px`,
  } as CSSProperties;
  const note = product.note.includes(";") ? product.note.split(";").slice(1).join(";").trim() : product.note;
  const stylingNote = note.charAt(0).toUpperCase() + note.slice(1);
  const drawerNav = { source: "drawer" as const, returnTo: "/#drawer" };
  return <aside
    ref={ref}
    id="drawer-product-detail"
    tabIndex={-1}
    aria-labelledby="drawer-detail-name"
    aria-describedby="drawer-detail-note"
    className="drawer-product-detail"
    data-mode={mode}
    data-side={placement?.side}
    data-measuring={measuring || undefined}
    data-product={product.id}
    data-testid={`card-drawer-detail-${product.id}`}
    style={style}
  >
    {mode === "popover" && placement && <span className="drawer-detail-pointer" aria-hidden="true"/>}
    <button type="button" onClick={onClose} className="drawer-detail-close" aria-label={`Close ${product.name} details`} data-testid="button-close-drawer-detail"><X size={17} strokeWidth={1.5}/></button>
    <div className="drawer-detail-heading">
      <svg className="drawer-detail-thumbnail" viewBox={spot.crop.join(" ")} role="img" aria-label={`Close-up of ${product.name} in the sample drawer`}>
        <image href={imageSrc} width="100" height="100" preserveAspectRatio="xMidYMid slice"/>
      </svg>
      <div className="drawer-detail-title">
        <p id="drawer-detail-name">{product.name}</p>
        <p className="drawer-detail-price">{price}</p>
      </div>
    </div>
    <p id="drawer-detail-note" className="drawer-detail-note">{stylingNote}</p>
    {mode === "inline" ? (
      <Link
        href={`/products/${product.id}`}
        state={createProductLinkState(drawerNav)}
        onClick={() => {
          saveProductNavContext(product.id, drawerNav);
          onNavigate?.();
        }}
        className="drawer-detail-view"
        data-testid={`link-drawer-view-${product.id}`}
      >
        <span>View piece</span>
        <ArrowUpRight size={15} strokeWidth={1.6} aria-hidden="true" />
      </Link>
    ) : (
      <button type="button" onClick={() => { if (!added) onAdded(); }} className="drawer-detail-add" data-testid={`button-drawer-add-${product.id}`}>{product.specs.options?.length ? "Choose options" : added ? "Added to bag" : "Add to bag"}<span aria-hidden="true">{added ? "✓" : "+"}</span></button>
    )}
  </aside>;
});
