import { useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import { products, type Product } from "@/data/products";
import { useBag } from "@/hooks/use-bag";

const choices = ["Work", "Date", "Coffee with friends", "Gift"] as const;
type Choice = typeof choices[number];
const edits: Record<Exclude<Choice, "Gift">, { line: string; ids: string[] }> = {
  Work: { line: "Something easy to wear from first coffee to last call.", ids: ["dome-ring", "pearl-bracelet", "layer-set"] },
  Date: { line: "A little light, without trying too hard.", ids: ["huggie-hoops", "dome-ring", "pearl-bracelet"] },
  "Coffee with friends": { line: "Just enough shine for the long way home.", ids: ["layer-set", "huggie-hoops", "dome-ring"] },
};

export function OccasionChat() {
  const bag = useBag();
  const [choice, setChoice] = useState<Choice | null>(null);
  const [typing, setTyping] = useState(false);
  const [added, setAdded] = useState<string | null>(null);
  const timer = useRef<number | null>(null);
  const selectionId = useRef(0);
  const recommendations = choice && choice !== "Gift" && !typing
    ? edits[choice].ids.map((id) => products.find((product) => product.id === id)).filter((item): item is Product => !!item)
    : [];

  useEffect(() => () => { if (timer.current !== null) window.clearTimeout(timer.current); }, []);
  const select = (next: Choice) => {
    if (timer.current !== null) window.clearTimeout(timer.current);
    selectionId.current += 1;
    const thisSelection = selectionId.current;
    setChoice(next);
    if (next === "Gift") { setTyping(false); return; }
    setTyping(true);
    timer.current = window.setTimeout(() => {
      if (selectionId.current === thisSelection) setTyping(false);
      timer.current = null;
    }, 1000);
  };

  return <section id="today" className="home-chat scroll-mt-0 bg-[#4A4D32] px-5 py-16 text-[#F7F3EE] md:px-[10vw] md:py-24">
    <div className="mx-auto max-w-[1120px]">
      <div className="mb-10 flex flex-col justify-between gap-4 md:mb-14 md:flex-row md:items-end">
        <div><p className="home-kicker home-kicker--light">A tiny style check-in</p><h2 className="mt-3 max-w-2xl text-4xl leading-[1.02] md:text-6xl">Where are you going <em>today?</em></h2></div>
        <p className="max-w-[250px] text-sm leading-relaxed text-[#F7F3EE]/65">Tell me the plan. I’ll pull three pieces from my own edit.</p>
      </div>
      <div className="chat-thread" aria-label="Chat with Lora" data-testid="chat-thread">
        <div className="chat-message chat-message--lora"><span className="chat-sender">Lora</span><p>hey, where are you going today?</p></div>
        {choice && <div className="chat-message chat-message--you"><span className="chat-sender">You</span><p>{choice}</p></div>}
        {typing && <div className="chat-message chat-message--lora" role="status" aria-label="Lora is typing"><span className="chat-sender">Lora</span><div className="typing-dots" aria-hidden="true"><i/><i/><i/></div></div>}
        {choice && choice !== "Gift" && !typing && <>
          <div className="chat-message chat-message--lora" aria-live="polite"><span className="chat-sender">Lora</span><p>{edits[choice].line}</p></div>
          <div className="chat-recommendations" aria-label={`${choice} jewelry recommendations`}>
            {recommendations.map((product) => <article key={`${choice}-${product.id}`} className="chat-product" data-testid={`chat-product-${product.id}`}>
              <Link href={`/products/${product.id}`} className="block focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D1BE9D]">
                <img src={product.image} alt={product.name} className="aspect-[4/5] w-full object-cover"/>
                <span className="mt-2 block text-xs leading-snug">{product.name}</span>
              </Link>
              <div className="mt-1 flex items-center justify-between gap-1 text-xs text-[#F7F3EE]/75"><span>{bag.fmt(bag.priceOf(product))}</span><button className="min-h-11 px-2 text-[10px] underline underline-offset-4 hover:text-[#D1BE9D] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#D1BE9D]" onClick={() => { bag.add(product.id); setAdded(product.id); }} aria-label={`Add ${product.name} to bag`} data-testid={`button-chat-add-${product.id}`}>{added === product.id ? "Added" : "Add"}</button></div>
            </article>)}
          </div>
        </>}
        {choice === "Gift" && <div className="chat-message chat-message--lora"><span className="chat-sender">Lora</span><p>Ooh, let’s find something lovely for them. <Link href="/gift-guide" className="underline underline-offset-4 decoration-[#D1BE9D]">Come see my gift guide.</Link></p></div>}
        <div className="chat-replies" role="group" aria-label="Choose where you are going">
          {choices.map((item) => item === "Gift" ? <Link key={item} href="/gift-guide" className="inline-flex min-h-11 items-center border border-[#F7F3EE]/35 px-4 py-2 text-sm transition-colors hover:border-[#F7F3EE] hover:bg-[#F7F3EE]/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D1BE9D]" data-testid="chat-choice-gift">Gift</Link> : <button key={item} onClick={() => select(item)} aria-pressed={choice === item} className={`min-h-11 border px-4 py-2 text-sm transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D1BE9D] ${choice === item ? "border-[#D1BE9D] bg-[#E8DFD4] text-[#4A4D32]" : "border-[#F7F3EE]/35 hover:border-[#F7F3EE] hover:bg-[#F7F3EE]/10"}`} data-testid={`chat-choice-${item.toLowerCase().replaceAll(" ", "-")}`}>{item}</button>)}
        </div>
      </div>
    </div>
  </section>;
}
