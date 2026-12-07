import { useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import { motion, useReducedMotion } from "framer-motion";
import { products, type Product } from "@/data/products";
import { useBag } from "@/hooks/use-bag";
import { LoraAvatar, usePrepareLoraPortraits, type LoraExpression } from "./lora-avatar";

const plans = ["Work", "Date", "Coffee with friends"] as const;
type Plan = typeof plans[number];
type Occasion = Plan | "Gift";
const occasionExpressions: Record<Occasion, LoraExpression> = {
  Work: "thinking",
  Date: "wink",
  "Coffee with friends": "laugh",
  Gift: "delighted",
};
const suggestions: Record<Plan, { line: string; products: { id: string; image: string }[] }> = {
  Work: { line: "Let’s keep it polished and easy. I have a few pieces in mind for you.", products: [
    { id: "dome-ring", image: "v2-p-rings.jpg" }, { id: "pearl-bracelet", image: "v2-p-bracelet.jpg" }, { id: "name-bar", image: "v2-p-necklace.jpg" },
  ] },
  Date: { line: "Ooh, a date! A little sparkle sounds right.", products: [
    { id: "pearl-ring", image: "v2-p-rings.jpg" }, { id: "charm-bundle", image: "p-bracelet.jpg" }, { id: "pearl-drop", image: "v2-p-earrings.jpg" },
  ] },
  "Coffee with friends": { line: "Cute and effortless? I’ve got you.", products: [
    { id: "huggie-hoops", image: "p-earrings.jpg" }, { id: "little-heart", image: "v2-p-necklace.jpg" }, { id: "stack-trio", image: "v2-p-rings.jpg" },
  ] },
};

export function GoingOutChat() {
  const bag = useBag();
  const [choice, setChoice] = useState<Occasion | null>(null);
  const reply = choice && choice !== "Gift" ? choice : null;
  usePrepareLoraPortraits();
  const reducedMotion = useReducedMotion();
  const section = useRef<HTMLElement>(null);
  const [openingStage, setOpeningStage] = useState(0);
  const conversation = useRef<HTMLDivElement>(null);
  const [panelHeight, setPanelHeight] = useState<number | null>(null);

  useEffect(() => {
    const target = section.current;
    if (!target) return;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const timers: ReturnType<typeof setTimeout>[] = [];
    let started = false;
    const finish = () => {
      timers.forEach(clearTimeout);
      setOpeningStage(3);
    };
    const start = () => {
      if (started) return;
      started = true;
      if (preference.matches) return finish();
      setOpeningStage(1);
      timers.push(setTimeout(() => setOpeningStage(2), 800));
      timers.push(setTimeout(finish, 1600));
    };
    const onPreferenceChange = () => {
      if (started && preference.matches) finish();
    };
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      start();
      observer.disconnect();
    }, { threshold: 0.15 });
    observer.observe(target);
    preference.addEventListener("change", onPreferenceChange);
    return () => {
      observer.disconnect();
      timers.forEach(clearTimeout);
      preference.removeEventListener("change", onPreferenceChange);
    };
  }, []);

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

  // Recommendations are local and synchronous: no artificial loading state.
  const choose = (plan: Occasion) => setChoice(plan);

  return <section ref={section} id="today" className="home-chat home-scroll-reveal scroll-mt-12 overflow-hidden bg-[#4A4D32] py-14 text-[#F7F3EE] md:py-24" data-testid="section-going-out-chat">
      <div className="mx-auto grid max-w-[1440px] gap-10 px-5 md:grid-cols-[.65fr_1.35fr] md:gap-12 md:px-[8vw]">
      <div className="home-chat-intro md:pt-8">
        <h2 className="home-chat-heading text-4xl tracking-[-.04em] md:text-6xl"><span>Where are you</span><span>going <em>today?</em></span></h2>
        <p className="mt-5 max-w-xs text-sm leading-relaxed text-[#F7F3EE]/65">Pick a plan. I'll find three pieces for it.</p>
      </div>
      <motion.div initial={false} animate={{ height: panelHeight ?? "auto" }} transition={{ duration: reducedMotion ? 0 : .35, ease: "easeInOut" }} className="home-chat-window min-w-0 self-start overflow-hidden p-4 sm:p-7 md:p-8" aria-label="Chat with Lora" data-state={choice ? "expanded" : "compact"}>
        <div ref={conversation} className="flex flex-col items-start gap-4">
          {openingStage > 0 && <div className="flex max-w-[92%] items-start gap-3 sm:max-w-[80%]">
            <LoraAvatar expression="welcome" testId="img-chat-lora-avatar"/>
            <div className="flex min-w-0 flex-col items-start gap-3" aria-live="polite" aria-relevant="additions text">
              {openingStage >= 2 && <p className="home-chat-bubble max-w-full bg-[#F8F1E6] px-5 py-3.5 text-[17px] leading-relaxed text-[#2E2622] sm:text-[18px]" data-testid="text-chat-lora-greeting">Hi, I'm Lora — your jewellery bestie.</p>}
              {openingStage < 3 ? <TypingIndicator/> : <p className="home-chat-bubble max-w-full bg-[#F8F1E6] px-5 py-3.5 text-[17px] leading-relaxed text-[#2E2622] sm:text-[18px]" data-testid="text-chat-lora-opening">Where are you going today?</p>}
            </div>
          </div>}
          {openingStage === 3 && <div className="home-chat-choices flex max-w-full flex-wrap justify-end gap-2 self-end" role="group" aria-label="Choose your plans">
            {plans.map((plan) => <button key={plan} type="button" onClick={() => choose(plan)} aria-pressed={choice === plan} className={`home-chat-choice inline-flex min-h-12 items-center rounded-full border border-[#F8F1E6] bg-[#F8F1E6] px-5 text-[17px] text-[#2E2622] transition-colors hover:bg-[#E6E4D6] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F8F1E6] ${choice === plan ? "ring-2 ring-[#B8976A] ring-offset-2 ring-offset-[#4A4D32]" : ""}`} data-testid={`button-chat-choice-${plan.toLowerCase().replaceAll(" ", "-")}`}>{plan}</button>)}
            <button type="button" onClick={() => choose("Gift")} aria-pressed={choice === "Gift"} className={`home-chat-choice inline-flex min-h-12 items-center rounded-full border border-[#F8F1E6] bg-[#F8F1E6] px-5 text-[17px] text-[#2E2622] transition-colors hover:bg-[#E6E4D6] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F8F1E6] ${choice === "Gift" ? "ring-2 ring-[#B8976A] ring-offset-2 ring-offset-[#4A4D32]" : ""}`} data-testid="link-chat-gift">Gift</button>
          </div>}
          {choice && <p className={`home-chat-user-bubble ml-auto max-w-[85%] px-5 py-3.5 text-[17px] leading-relaxed text-[#2E2622] sm:text-[18px] ${choice === "Date" ? "bg-[#D9B1B3]" : "bg-[#70451F] text-[#F8F1E6]"}`} data-testid="text-chat-user-choice">{choice}</p>}
          <div className={`w-full ${choice ? "min-h-8" : "home-chat-status-empty"}`} aria-live="polite" aria-atomic="true" data-testid="status-chat-reply">
            {choice === "Gift" && <div className="flex max-w-[92%] items-start gap-3 sm:max-w-[80%]">
              <LoraAvatar expression={occasionExpressions.Gift} testId="img-chat-lora-result"/>
              <p className="home-chat-bubble max-w-full bg-[#F8F1E6] px-5 py-3.5 text-[17px] leading-relaxed text-[#2E2622] sm:text-[18px]" data-testid="text-chat-lora-reply">
                A little something thoughtful. <Link href="/gift-guide" className="underline underline-offset-4" data-testid="link-chat-gift-guide">Let’s find it.</Link>
              </p>
            </div>}
            {reply && <div className="home-chat-reply">
              <div className="flex max-w-[92%] items-start gap-3 sm:max-w-[80%]">
                <LoraAvatar expression={occasionExpressions[reply]} testId="img-chat-lora-result"/>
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

function TypingIndicator() {
  return <div className="home-chat-bubble home-chat-typing bg-[#F8F1E6] px-5 py-3.5 text-[#3D2C29]" role="status" data-testid="status-chat-opening-typing">
    <span className="sr-only">Lora is typing</span>
    <span aria-hidden="true" className="flex h-7 items-center gap-1.5">
      <span className="home-chat-dot"/><span className="home-chat-dot"/><span className="home-chat-dot"/>
    </span>
  </div>;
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
