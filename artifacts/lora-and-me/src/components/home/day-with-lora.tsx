import { useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { products, type Product } from "@/data/products";
import "./day-with-lora.css";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const base = import.meta.env.BASE_URL;
const image = (file: string) => `${base}images/${file}`;
const looks = [
  { time: "8:00 am — coffee", photo: "m1.jpg", alt: "A café moment in soft morning light" },
  { time: "1:00 pm — work", photo: "m4.jpg", alt: "A warm indoor mirror moment" },
  { time: "7:30 pm — dinner", photo: "v2-hero.jpg", alt: "A fine pendant over an ivory shirt" },
  { time: "11:00 pm — still on", photo: "v2-wrist.jpg", alt: "A close view of a gold chain on a wrist" },
];
const sampleSet = ["little-heart", "huggie-hoops", "starry-bracelet"];

type DayWithLoraProps = {
  add: (id: string) => void;
  price: (product: Product) => string;
};

export function DayWithLora({ add, price }: DayWithLoraProps) {
  const [activeLook, setActiveLook] = useState<number | null>(null);
  const [addedProduct, setAddedProduct] = useState<string | null>(null);
  const opener = useRef<HTMLButtonElement | null>(null);
  const sampleProducts = sampleSet
    .map((id) => products.find((product) => product.id === id))
    .filter((product): product is Product => Boolean(product));

  const closePanel = (open: boolean) => {
    if (!open) {
      setActiveLook(null);
      setAddedProduct(null);
    }
  };

  return (
    <section id="campaign" className="home-day" aria-labelledby="home-day-heading" data-testid="section-campaign">
      <div className="home-day-heading">
        <div>
          <p className="home-day-eyebrow">A day with Lora</p>
          <h2 id="home-day-heading">One set, <em>all day.</em></h2>
        </div>
        <p className="home-day-note">A little styling daydream. Photos are placeholders, not exact product matches.</p>
      </div>

      <div className="home-day-rail" aria-label="Four moments in Lora's day">
        {looks.map((look, index) => (
          <button
            key={look.time}
            type="button"
            className="home-day-card"
            onClick={(event) => { opener.current = event.currentTarget; setActiveLook(index); }}
            aria-label={`Explore the sample jewellery set for ${look.time}`}
            data-testid={`button-day-look-${index + 1}`}
          >
            <img src={image(look.photo)} alt={look.alt} loading="lazy"/>
            <span className="home-day-caption">{look.time}<ArrowUpRight aria-hidden size={17} strokeWidth={1.5}/></span>
          </button>
        ))}
      </div>

      <Dialog open={activeLook !== null} onOpenChange={closePanel}>
        <DialogContent className="home-day-dialog" onCloseAutoFocus={(event) => { event.preventDefault(); opener.current?.focus(); }}>
          <DialogHeader className="home-day-dialog-heading">
            <p className="home-day-eyebrow">The same little set</p>
            <DialogTitle>Pieces for every hour.</DialogTitle>
            <DialogDescription>Sample styling — placeholder photos do not show exact product matches.</DialogDescription>
          </DialogHeader>
          <div className="home-day-products">
            {sampleProducts.map((product) => (
              <article key={product.id} className="home-day-product" data-testid={`card-day-product-${product.id}`}>
                <img src={product.image} alt={product.name} loading="lazy"/>
                <div className="home-day-product-info">
                  <h3>{product.name}</h3>
                  <p>{price(product)}</p>
                  <button
                    type="button"
                    onClick={() => { add(product.id); setAddedProduct(product.id); }}
                    className="home-day-add"
                    aria-live="polite"
                    data-testid={`button-day-add-${product.id}`}
                  >
                    {addedProduct === product.id ? "Added to bag" : "Add to bag"}
                  </button>
                </div>
              </article>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </section>
  );
}
