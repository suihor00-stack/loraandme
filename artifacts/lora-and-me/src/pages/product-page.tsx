import { useEffect, useState } from "react";
import { Link, useParams } from "wouter";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { products } from "@/data/products";
import { useBag } from "@/hooks/use-bag";
import { ProductCard } from "@/components/product-card";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader, BagPanel } from "@/components/site-header";
import {
  readProductNavContext,
  type ResolvedProductBackNav,
} from "@/lib/product-navigation";

const base = import.meta.env.BASE_URL;
const asset = (name: string) => `${base}images/${name}`;
const gallerySrc = (src: string) =>
  src.startsWith("/") || /^https?:\/\//.test(src) ? src : asset(src);

export default function ProductPage() {
  const { id = "" } = useParams<{ id: string }>();
  const bag = useBag();
  const product = products.find((item) => item.id === id);
  const [selectedImage, setSelectedImage] = useState(0);
  const [optionId, selectOption] = useState("");
  const [status, setStatus] = useState("");
  const [backNav, setBackNav] = useState<ResolvedProductBackNav>(() =>
    readProductNavContext(id),
  );

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    setSelectedImage(0);
    selectOption("");
    setStatus("");
    setBackNav(readProductNavContext(id));
    if (product) {
      document.title = `${product.name} | Lora & Me`;
      let meta = document.querySelector('meta[name="description"]');
      if (!meta) {
        meta = document.createElement("meta");
        meta.setAttribute("name", "description");
        document.head.appendChild(meta);
      }
      meta.setAttribute(
        "content",
        `${product.name} — ${product.note} Explore sample details from Lora & Me.`,
      );
    } else {
      document.title = "Piece not found | Lora & Me";
    }
  }, [id, product]);

  const options = product?.specs.options ?? [];
  const selected = options.find((v) => v.id === optionId && v.available);
  const needsSelection = options.length > 0 && !selected;
  const lineId = selected ? id + ":" + selected.id : id;
  const price = product ? bag.formatPrice(lineId) : "";
  const detailSpecs = product
    ? [
        ["Material", product.specs.material],
        ["Hypoallergenic", product.specs.hypoallergenic ? "Yes" : "No"],
        ["Water-resistant", product.specs.waterResistant ? "Yes" : "No"],
        ["Tarnish-resistant", product.specs.tarnishResistant ? "Yes" : "No"],
        ["Size", product.specs.size],
      ]
    : [];
  const gallery = product?.specs.gallery;
  const images = product
    ? [product.image, ...(gallery ?? ["illustrative-model-warm.jpg", "illustrative-model-deep.jpg"])]
    : [];
  const pairs = product
    ? products
        .filter((p) => p.id !== product.id && p.category !== product.category)
        .slice(0, 3)
    : [];

  const add = () => {
    if (!product || needsSelection) return;
    bag.add(lineId);
    setStatus("Good choice. I wear this one too.");
    window.setTimeout(() => setStatus(""), 3000);
  };

  if (!product) {
    return (
      <div className="min-h-[100dvh] bg-[#F8F1E6] text-[#3D2C29]">
        <SiteHeader />
        <main className="mx-auto max-w-4xl px-5 py-28 text-center">
          <p className="text-sm text-[#582D40]/75">
            That piece isn’t in the collection
          </p>
          <h1 className="mt-4 text-5xl font-bold text-[#582D40]">
            Let’s find another.
          </h1>
          <p className="mx-auto mt-5 max-w-md text-[#3D2C29]/75">
            The link may be old, or the piece may have moved on. Browse the
            collection instead.
          </p>
          <Link
            href="/shop"
            className="mt-8 inline-flex items-center gap-2 bg-[#582D40] px-6 py-3 text-[#F8F1E6] transition-colors duration-200 hover:bg-[#F7EBC0] hover:text-[#582D40] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#582D40]"
          >
            Browse the collection <ArrowRight size={16} />
          </Link>
        </main>
        <SiteFooter />
        <BagPanel />
      </div>
    );
  }

  return (
    <div className="min-h-[100dvh] bg-[#F8F1E6] text-[#3D2C29]">
      <SiteHeader />
      <main>
        <div className="mx-auto max-w-7xl px-5 pt-7 md:px-10">
          <Link
            href={backNav.returnTo}
            className="inline-flex items-center gap-2 text-sm text-[#3D2C29]/75 transition-colors duration-200 hover:text-[#582D40] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#582D40]"
            data-testid="link-product-back"
            data-nav-source={backNav.source}
          >
            <ArrowLeft size={15} /> {backNav.label}
          </Link>
        </div>

        <section className="mx-auto grid max-w-7xl gap-9 px-5 pb-20 pt-7 md:grid-cols-[1.1fr_.9fr] md:gap-16 md:px-10 md:pb-28 md:pt-10">
          <div className="grid self-start gap-3 sm:grid-cols-[92px_1fr] md:grid-cols-[100px_1fr]">
            <div className="order-1 overflow-hidden bg-[#582D40]/[0.04] sm:order-2">
              <img
                src={gallerySrc(images[selectedImage] ?? product.image)}
                alt={`${product.name}${selectedImage ? gallery ? " · " + (selectedImage+1) : " illustrative on-model styling" : ""}`}
                className="aspect-[4/5] w-full object-cover"
              />
            </div>
            <div className="order-2 flex gap-3 overflow-x-auto sm:order-1 sm:flex-col">
              {images.map((image, index) => (
                <button
                  key={image}
                  type="button"
                  onClick={() => setSelectedImage(index)}
                  aria-label={`Show product photo ${index + 1}`}
                  aria-pressed={selectedImage === index}
                  className={`shrink-0 overflow-hidden border-2 transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#582D40] ${
                    selectedImage === index
                      ? "border-[#582D40]"
                      : "border-transparent hover:border-[#582D40]/40"
                  }`}
                >
                  <img
                    src={gallerySrc(image)}
                    alt=""
                    className="h-[78px] w-[78px] object-cover"
                  />
                </button>
              ))}
            </div>
            {!gallery && <p className="order-3 text-xs text-[#3D2C29]/65 sm:col-start-2">
              On-model images are illustrative styling, shown on different skin
              tones. Not measured fit.
            </p>}
          </div>

          <div className="self-center md:py-10">
            <p className="text-sm capitalize text-[#582D40]/75">
              {product.category}
            </p>
            <h1 className="mt-3 text-4xl font-bold leading-tight text-[#582D40] md:text-6xl">
              {product.name}
            </h1>
            <p aria-live="polite" className="mt-4 text-xl text-[#3D2C29]">{price}</p>
            {options.length > 0 && (
              <fieldset className="mt-6">
                <legend className="mb-3 text-sm font-semibold text-[#582D40]">
                  {[options.some(v => v.color) && "Color", options.some(v => v.size) && "Size"].filter(Boolean).join(" / ")}
                </legend>
                <div className="flex flex-wrap gap-2">
                  {options.map((v) => (
                    <button
                      key={v.id}
                      type="button"
                      disabled={!v.available}
                      aria-pressed={selected?.id === v.id}
                      onClick={() => {
                        selectOption(v.id);
                        setSelectedImage(v.photo);
                        setStatus("");
                      }}
                      className="min-h-11 max-w-full break-words rounded-sm border border-[#582D40]/30 px-4 py-2 text-sm text-[#582D40] hover:border-[#582D40] aria-pressed:bg-[#582D40] aria-pressed:text-[#F8F1E6] disabled:cursor-not-allowed disabled:opacity-55"
                    >
                      {[v.color, v.size].filter(Boolean).join(" / ")}
                      {!v.available && " · Sold out"}
                    </button>
                  ))}
                </div>
              </fieldset>
            )}

            <div className="mt-8 border-y border-[#582D40]/15 py-6">
              <p className="text-sm font-semibold text-[#582D40]">
                Lora’s note
              </p>
              <p className="mt-2 text-base leading-relaxed text-[#3D2C29]/85">
                {product.note}{" "}
                {product.wearNote ||
                  "I’d wear it with an open neckline and let the piece do its quiet thing."}
              </p>
            </div>

            <div className="mt-6">
              <h2 className="text-lg font-semibold text-[#582D40]">
                The details
              </h2>
              <dl className="mt-3 divide-y divide-[#582D40]/12 text-sm">
                {detailSpecs.map(([label, value]) => (
                  <div key={label} className="flex justify-between gap-5 py-2">
                    <dt className="shrink-0 text-[#3D2C29]/70">{label}</dt>
                    <dd className="text-right text-[#3D2C29]">{value}</dd>
                  </div>
                ))}
                <div className="flex justify-between gap-5 py-2">
                  <dt className="text-[#3D2C29]/70">Verification</dt>
                  <dd className="text-right text-[#3D2C29]">
                    Sample specs · pending supplier verification
                  </dd>
                </div>
                <div className="flex justify-between gap-5 py-2">
                  <dt className="text-[#3D2C29]/70">Care</dt>
                  <dd className="text-right text-[#3D2C29]">
                    Keep dry where possible; wipe gently and store separately.
                  </dd>
                </div>
              </dl>
            </div>

            <div className="mt-5 border-l-2 border-[#582D40]/35 pl-4">
              <p className="text-sm font-semibold text-[#582D40]">
                Fit, honestly
              </p>
              <p className="mt-1 text-sm leading-relaxed text-[#3D2C29]/80">
                {product.fitNote ||
                  (product.category === "necklaces"
                    ? "Sample note: “I’m 160cm, the 40cm chain sits right on my collarbone.” Illustrative only; real founder measurements are pending, so this is not certified fit guidance."
                    : product.category === "bracelets"
                      ? "Bracelet sizing shown above is sample specification only. Founder wrist measurements are pending."
                      : product.category === "rings"
                        ? "Ring size is sample specification only. Please check your own ring sizing before choosing; founder measurements are pending."
                        : "Earring dimensions are sample specification only. Founder fit notes are pending.")}
              </p>
            </div>

            <button
              type="button"
              onClick={add}
              disabled={needsSelection}
              className="mt-8 w-full bg-[#582D40] px-6 py-4 font-medium text-[#F8F1E6] transition-colors duration-200 hover:bg-[#F7EBC0] hover:text-[#582D40] active:bg-[#EFE0A8] active:text-[#582D40] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#582D40] disabled:cursor-not-allowed disabled:bg-[#582D40]/40 disabled:text-[#F8F1E6]/80"
              data-testid={`button-add-product-${product.id}`}
            >
              {needsSelection ? "Choose an option" : "Add to cart · " + price}
            </button>
            <p
              role="status"
              aria-live="polite"
              className="mt-3 min-h-6 text-sm text-[#582D40]"
            >
              {status}
            </p>
            <p className="mt-2 text-xs text-[#3D2C29]/65">
              {bag.market.checkout.reason === "international_launch_restricted"
                ? bag.market.checkout.customerMessage
                : "Design preview only — this piece can’t be ordered yet."}
            </p>
          </div>
        </section>

        <section
          className="bg-[#F7EBC0] py-16 md:py-20"
          data-testid="section-wear-it-with"
        >
          <div className="mx-auto max-w-7xl px-5 md:px-10">
            <div className="flex items-end justify-between gap-5">
              <div>
                <p className="text-sm text-[#582D40]/80">A little company</p>
                <h2 className="mt-2 text-4xl font-bold text-[#582D40] md:text-5xl">
                  Wear it with <em>these</em>
                </h2>
              </div>
              <Link
                href="/shop"
                className="hidden items-center gap-2 text-sm text-[#582D40] transition-colors duration-200 hover:text-[#582D40]/75 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#582D40] md:flex"
              >
                See all pieces <ArrowRight size={15} />
              </Link>
            </div>
            <div className="mt-9 grid grid-cols-2 gap-5 md:grid-cols-3 md:gap-8">
              {pairs.map((piece) => (
                <ProductCard
                  key={piece.id}
                  p={piece}
                  price={bag.formatPrice(piece)}
                  onAdd={() => bag.add(piece.id)}
                  palette="brand"
                  navContext={{
                    source: backNav.source,
                    returnTo: backNav.returnTo,
                  }}
                />
              ))}
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
      <BagPanel />
    </div>
  );
}
