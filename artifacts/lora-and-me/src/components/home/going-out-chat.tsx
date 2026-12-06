import { useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import { products, type Product } from "@/data/products";
import { useBag } from "@/hooks/use-bag";

const plans = ["Work", "Date", "Coffee with friends"] as const;
type Plan = typeof plans[number];
const suggestions: Record<Plan, { line: string; products: { id: string; image: string }[] }> = {
  Work: { line: "A clean line, a little shine — then you’re out the door.", products: [
    { id: "dome-ring", image: "v2-hand.jpg" }, { id: "pearl-bracelet", image: "v2-wrist.jpg" }, { id: "name-bar", image: "p-necklace.jpg" },
  ] },
  Date: { line: "Keep it easy; let one small detail do the talking.", products: [
    { id: "pearl-ring", image: "p-rings.jpg" }, { id: "charm-bundle", image: "p-bracelet.jpg" }, { id: "pearl-drop", image: "p-earrings.jpg" },
  ] },
  "Coffee with friends": { line: "Something you can forget you’re wearing, in the best way.", products: [
    { id: "huggie-hoops", image: "p-earrings.jpg" }, { id: "little-heart", image: "p-necklace.jpg" }, { id: "stack-trio", image: "p-rings.jpg" },
  ] },
};

export function GoingOutChat() {
  const bag = useBag();
  const [choice, setChoice] = useState<Plan | null>(null);
  const [reply, setReply] = useState<Plan | null>(null);
  const [typing, setTyping] = useState(false);
  const timer = useRef<number | null>(null);

  useEffect(() => () => { if (timer.current !== null) window.clearTimeout(timer.current); }, []);
  const choose = (plan: Plan) => {
    if (timer.current !== null) window.clearTimeout(timer.current);
    setChoice(plan);
    setReply(null);
    setTyping(true);
    timer.current = window.setTimeout(() => {
      setReply(plan);
      setTyping(false);
      timer.current = null;
    }, 1000);
  };

  return <section id="today" className="home-chat home-scroll-reveal scroll-mt-12 overflow-hidden bg-[#4A4D32] py-14 text-[#F7F3EE] md:py-24" data-testid="section-going-out-chat">
    <div className="mx-auto grid max-w-[1440px] gap-10 px-5 md:grid-cols-[.75fr_1.25fr] md:gap-12 md:px-[8vw]">
      <div className="home-chat-intro md:pt-8">
        <h2 className="max-w-[11ch] text-4xl leading-[.96] tracking-[-.04em] md:text-6xl">Where are you going <em>today?</em></h2>
        <p className="mt-5 max-w-xs text-sm leading-relaxed text-[#F7F3EE]/65">I’ll tell you what I’d reach for.</p>
      </div>
      <div className="home-chat-window min-w-0 border border-[#F7F3EE]/15 p-4 sm:p-7 md:p-8" aria-label="Chat with Lora">
        <div className="flex flex-col items-start gap-4">
          <p className="home-chat-bubble max-w-[85%] bg-[#F7F3EE] px-4 py-3 text-sm text-[#2E2622] sm:max-w-[72%]" data-testid="text-chat-lora-opening">hey, where are you going today?</p>
          <div className="flex max-w-full flex-wrap justify-end gap-2 self-end" role="group" aria-label="Choose your plans">
            {plans.map((plan) => <button key={plan} type="button" onClick={() => choose(plan)} aria-pressed={choice === plan} className={`min-h-11 border px-4 text-sm transition-colors ${choice === plan ? "border-[#D1BE9D] bg-[#D1BE9D] text-[#2E3321]" : "border-[#F7F3EE]/40 text-[#F7F3EE] hover:border-[#D1BE9D]"}`} data-testid={`button-chat-choice-${plan.toLowerCase().replaceAll(" ", "-")}`}>{plan}</button>)}
            <Link href="/gift-guide" className="inline-flex min-h-11 items-center border border-[#F7F3EE]/40 px-4 text-sm text-[#F7F3EE] transition-colors hover:border-[#D1BE9D]" data-testid="link-chat-gift">Gift</Link>
          </div>
          {choice && <p className="home-chat-user-bubble ml-auto max-w-[85%] bg-[#697051] px-4 py-3 text-sm text-[#F7F3EE]" data-testid="text-chat-user-choice">{choice}</p>}
          <div className="min-h-8 w-full" aria-live="polite" aria-atomic="true" data-testid="status-chat-reply">
            {typing && <div role="status" className="home-chat-bubble flex w-fit items-center gap-1.5 bg-[#F7F3EE]/15 px-4 py-3" aria-label="Lora is typing">
              <span className="home-chat-dot"/><span className="home-chat-dot"/><span className="home-chat-dot"/>
              <span className="sr-only">Lora is typing</span>
            </div>}
            {reply && <div className="home-chat-reply">
              <p className="home-chat-bubble max-w-[90%] bg-[#F7F3EE]/15 px-4 py-3 text-sm leading-relaxed text-[#F7F3EE]" data-testid="text-chat-lora-reply">{suggestions[reply].line}</p>
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3" data-testid="list-chat-recommendations">
                {suggestions[reply].products.map(({ id, image }) => {
                  const product = products.find((item) => item.id === id)!;
                  return <Recommendation key={id} product={product} image={`${import.meta.env.BASE_URL}images/${image}`} price={bag.fmt(bag.priceOf(product))} add={() => bag.add(product.id)}/>;
                })}
              </div>
            </div>}
          </div>
        </div>
      </div>
    </div>
  </section>;
}

function Recommendation({ product, image, price, add }: { product: Product; image: string; price: string; add: () => void }) {
  const [added, setAdded] = useState(false);
  return <article className="home-chat-product min-w-0 border border-[#F7F3EE]/15 bg-[#F7F3EE]/5">
    <Link href={`/products/${product.id}`} className="block" data-testid={`link-chat-product-${product.id}`}>
      <img src={image} alt={product.name} loading="lazy" className="aspect-[4/3] w-full object-cover"/>
      <span className="sr-only">View {product.name}</span>
    </Link>
    <div className="p-3">
      <Link href={`/products/${product.id}`} className="block text-sm leading-snug hover:text-[#D1BE9D]">{product.name}</Link>
      <div className="mt-2 flex items-center justify-between gap-2"><span className="text-xs text-[#F7F3EE]/65">{price}</span><button type="button" onClick={() => { if (!added) add(); setAdded(true); }} className="min-h-10 px-1 text-xs text-[#D1BE9D] underline underline-offset-4" data-testid={`button-chat-add-${product.id}`}>{added ? "Added" : "Add to bag"}</button></div>
    </div>
  </article>;
}
