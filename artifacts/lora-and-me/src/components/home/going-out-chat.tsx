import { useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import { motion, useReducedMotion } from "framer-motion";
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
  const requestId = useRef(0);
  const reducedMotion = useReducedMotion();
  const conversation = useRef<HTMLDivElement>(null);
  const [panelHeight, setPanelHeight] = useState<number | null>(null);

  useEffect(() => {
    const content = conversation.current;
    if (!content) return;
    const measure = () => {
      const panel = content.parentElement;
      if (!panel) return;
      const style = window.getComputedStyle(panel);
      setPanelHeight(content.getBoundingClientRect().height + parseFloat(style.paddingTop) + parseFloat(style.paddingBottom));
    };
    const observer = new ResizeObserver(measure);
    observer.observe(content);
    window.addEventListener("resize", measure);
    measure();
    return () => { observer.disconnect(); window.removeEventListener("resize", measure); };
  }, []);

  useEffect(() => () => { if (timer.current !== null) window.clearTimeout(timer.current); }, []);
  const choose = (plan: Plan) => {
    if (timer.current !== null) window.clearTimeout(timer.current);
    const request = ++requestId.current;
    setChoice(plan);
    setReply(null);
    setTyping(true);
    timer.current = window.setTimeout(() => {
      if (request !== requestId.current) return;
      setReply(plan);
      setTyping(false);
      timer.current = null;
    }, 1000);
  };

  return <section id="today" className="home-chat home-scroll-reveal scroll-mt-12 overflow-hidden bg-[#4A4D32] py-14 text-[#F7F3EE] md:py-24" data-testid="section-going-out-chat">
      <div className="mx-auto grid max-w-[1440px] gap-10 px-5 md:grid-cols-[.65fr_1.35fr] md:gap-12 md:px-[8vw]">
      <div className="home-chat-intro md:pt-8">
        <h2 className="max-w-[11ch] text-4xl leading-[.96] tracking-[-.04em] md:text-6xl">Where are you going <em>today?</em></h2>
        <p className="mt-5 max-w-xs text-sm leading-relaxed text-[#F7F3EE]/65">I’ll tell you what I’d reach for.</p>
      </div>
      <motion.div initial={false} animate={{ height: panelHeight ?? "auto" }} transition={{ duration: reducedMotion ? 0 : .35, ease: "easeInOut" }} className="home-chat-window min-w-0 self-start overflow-hidden p-4 sm:p-7 md:p-8" aria-label="Chat with Lora" data-state={choice ? "expanded" : "compact"}>
        <div ref={conversation} className="flex flex-col items-start gap-4">
          <div className="flex max-w-[92%] items-start gap-3 sm:max-w-[80%]">
            <img src={`${import.meta.env.BASE_URL}images/lora-portrait-sample.jpg`} alt="Illustrative portrait sample" className="mt-1 h-9 w-9 shrink-0 rounded-full object-cover ring-1 ring-[#F8F1E6]/60" data-testid="img-chat-lora-avatar"/>
            <p className="home-chat-bubble max-w-full bg-[#F8F1E6] px-5 py-3.5 text-[17px] leading-relaxed text-[#2E2622] sm:text-[18px]" data-testid="text-chat-lora-opening">hey, where are you going today?</p>
          </div>
          <div className="flex max-w-full flex-wrap justify-end gap-2 self-end" role="group" aria-label="Choose your plans">
            {plans.map((plan) => <button key={plan} type="button" onClick={() => choose(plan)} aria-pressed={choice === plan} className={`home-chat-choice inline-flex min-h-12 items-center rounded-full border border-[#F8F1E6] bg-[#F8F1E6] px-5 text-[17px] text-[#2E2622] transition-colors hover:bg-[#E6E4D6] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F8F1E6] ${choice === plan ? "ring-2 ring-[#B8976A] ring-offset-2 ring-offset-[#4A4D32]" : ""}`} data-testid={`button-chat-choice-${plan.toLowerCase().replaceAll(" ", "-")}`}>{plan}</button>)}
            <Link href="/gift-guide" className="home-chat-choice inline-flex min-h-12 items-center rounded-full border border-[#F8F1E6] bg-[#F8F1E6] px-5 text-[17px] text-[#2E2622] transition-colors hover:bg-[#E6E4D6] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F8F1E6]" data-testid="link-chat-gift">Gift</Link>
          </div>
          {choice && <p className={`home-chat-user-bubble ml-auto max-w-[85%] px-5 py-3.5 text-[17px] leading-relaxed text-[#2E2622] sm:text-[18px] ${choice === "Date" ? "bg-[#D9B1B3]" : "bg-[#70451F] text-[#F8F1E6]"}`} data-testid="text-chat-user-choice">{choice}</p>}
          <div className={`w-full ${choice ? "min-h-8" : "home-chat-status-empty"}`} aria-live="polite" aria-atomic="true" data-testid="status-chat-reply">
            {typing && <div className="flex items-start gap-3">
              <img src={`${import.meta.env.BASE_URL}images/lora-portrait-sample.jpg`} alt="" className="mt-1 h-9 w-9 shrink-0 rounded-full object-cover"/>
              <div role="status" className="home-chat-bubble flex min-h-12 w-fit items-center gap-1.5 bg-[#F8F1E6] px-5 py-3 text-[#2E2622]" aria-label="Lora is typing">
              <span className="home-chat-dot"/><span className="home-chat-dot"/><span className="home-chat-dot"/>
              <span className="sr-only">Lora is typing</span>
              </div>
            </div>}
            {reply && <div className="home-chat-reply">
              <div className="flex max-w-[92%] items-start gap-3 sm:max-w-[80%]">
                <img src={`${import.meta.env.BASE_URL}images/lora-portrait-sample.jpg`} alt="Illustrative portrait sample" className="mt-1 h-9 w-9 shrink-0 rounded-full object-cover ring-1 ring-[#F8F1E6]/60"/>
                <p className="home-chat-bubble max-w-full bg-[#F8F1E6] px-5 py-3.5 text-[17px] leading-relaxed text-[#2E2622] sm:text-[18px]" data-testid="text-chat-lora-reply">{suggestions[reply].line}</p>
              </div>
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3" data-testid="list-chat-recommendations">
                {suggestions[reply].products.map(({ id, image }) => {
                  const product = products.find((item) => item.id === id)!;
                  return <Recommendation key={id} product={product} image={`${import.meta.env.BASE_URL}images/${image}`} price={bag.fmt(bag.priceOf(product))} add={() => bag.add(product.id)}/>;
                })}
              </div>
            </div>}
          </div>
        </div>
      </motion.div>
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
