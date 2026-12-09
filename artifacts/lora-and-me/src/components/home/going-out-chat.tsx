import { useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import { motion, useReducedMotion } from "framer-motion";
import { products, type Product } from "@/data/products";
import { useBag } from "@/hooks/use-bag";
import "./going-out-chat.css";

const plans = ["Work", "Date", "Coffee with friends"] as const;
type Plan = typeof plans[number];
type Occasion = Plan | "Gift";

const suggestions: Record<Plan, { line: string; products: { id: string; image: string }[] }> = {
  Work: {
    line: "Let's keep it polished, but still a little you.",
    products: [
      { id: "dome-ring", image: "v2-p-rings.jpg" },
      { id: "pearl-bracelet", image: "v2-p-bracelet.jpg" },
      { id: "name-bar", image: "v2-p-necklace.jpg" },
    ],
  },
  Date: {
    line: "Ooh, a date! A little sparkle never hurts.",
    products: [
      { id: "pearl-ring", image: "v2-p-rings.jpg" },
      { id: "charm-bundle", image: "p-bracelet.jpg" },
      { id: "pearl-drop", image: "v2-p-earrings.jpg" },
    ],
  },
  "Coffee with friends": {
    line: "Something effortless and lovely. I've got you.",
    products: [
      { id: "huggie-hoops", image: "p-earrings.jpg" },
      { id: "little-heart", image: "v2-p-necklace.jpg" },
      { id: "stack-trio", image: "v2-p-rings.jpg" },
    ],
  },
};

function IncomingTail() {
  return (
    <svg
      className="home-chat-tail home-chat-tail-in"
      viewBox="0 0 14 18"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M14 0 C14 9 9.5 14.8 0.5 17.2 C6.2 17.8 11.4 16 14 12 Z"
        fill="currentColor"
      />
    </svg>
  );
}

function OutgoingTail() {
  return (
    <svg
      className="home-chat-tail home-chat-tail-out"
      viewBox="0 0 14 18"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M0 0 C0 9 4.5 14.8 13.5 17.2 C7.8 17.8 2.6 16 0 12 Z"
        fill="currentColor"
      />
    </svg>
  );
}

function ChatLoraAvatar({ testId }: { testId: string }) {
  return (
    <span className="home-chat-avatar-wrap" data-testid={testId}>
      <img
        src={`${import.meta.env.BASE_URL}images/lora/lora-chat-cameo-avatar.webp`}
        alt="Lora, your jewellery bestie"
        width={58}
        height={58}
        decoding="async"
        className="home-chat-avatar-img"
      />
    </span>
  );
}

export function GoingOutChat() {
  const bag = useBag();
  const [choice, setChoice] = useState<Occasion | null>(null);
  const reply = choice && choice !== "Gift" ? choice : null;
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
      setPanelHeight(
        content.getBoundingClientRect().height +
          parseFloat(style.paddingTop) +
          parseFloat(style.paddingBottom),
      );
    };
    const observer = new ResizeObserver(measure);
    observer.observe(content);
    window.addEventListener("resize", measure);
    measure();
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  const choose = (plan: Occasion) => setChoice(plan);
  const resetPlan = () => setChoice(null);

  return (
    <section
      id="today"
      className="home-chat home-scroll-reveal scroll-mt-12 overflow-hidden bg-[#4A4D32] py-14 text-[#F7F3EE] md:py-24"
      data-testid="section-going-out-chat"
    >
      <div className="mx-auto grid max-w-[1440px] gap-10 px-5 md:grid-cols-[.65fr_1.35fr] md:gap-12 md:px-[8vw]">
        <div className="home-chat-intro md:pt-8">
          <h2 className="home-chat-heading text-4xl tracking-[-.04em] md:text-6xl">
            <span>Where are you</span>
            <span>
              going <em>today?</em>
            </span>
          </h2>
          <p className="mt-5 max-w-xs text-sm leading-relaxed text-[#F7F3EE]/65">
            Pick a plan. I&apos;ll find three pieces for it.
          </p>
        </div>

        <motion.div
          initial={false}
          animate={{ height: panelHeight ?? "auto" }}
          transition={{ duration: reducedMotion ? 0 : 0.28, ease: "easeOut" }}
          className="home-chat-window min-w-0 self-start overflow-hidden p-2 sm:p-6 md:p-8"
          aria-label="Chat with Lora"
          data-state={choice ? "expanded" : "compact"}
        >
          <div ref={conversation} className="home-chat-thread">
            {/* Grouped incoming opening messages with single avatar and tail on final bubble */}
            <div className="home-chat-incoming-row">
              <ChatLoraAvatar testId="img-chat-lora-avatar" />
              <div className="home-chat-group">
                <p
                  className="home-chat-msg home-chat-msg-in"
                  data-testid="text-chat-lora-greeting"
                >
                  Hi, I&apos;m Lora — your jewellery bestie.
                </p>
                <p
                  className="home-chat-msg home-chat-msg-in has-tail"
                  data-testid="text-chat-lora-opening"
                >
                  Where are you going today?
                  <IncomingTail />
                </p>
              </div>
            </div>

            {/* Quick-reply options (removed once customer selects an option) */}
            {!choice && (
              <div
                className="home-chat-quick-replies"
                role="group"
                aria-label="Choose your plans"
              >
                {plans.map((plan) => (
                  <button
                    key={plan}
                    type="button"
                    onClick={() => choose(plan)}
                    className="home-chat-quick-reply"
                    data-testid={`button-chat-choice-${plan.toLowerCase().replaceAll(" ", "-")}`}
                  >
                    {plan}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => choose("Gift")}
                  className="home-chat-quick-reply"
                  data-testid="link-chat-gift"
                >
                  Gift
                </button>
              </div>
            )}

            {/* Customer's outgoing bubble */}
            {choice && (
              <p
                key={`user-${choice}`}
                className="home-chat-msg home-chat-msg-out has-tail"
                data-testid="text-chat-user-choice"
              >
                {choice}
                <OutgoingTail />
              </p>
            )}

            {/* Lora's contextual reply + recommendations + reset action */}
            <div
              className={`w-full ${choice ? "min-h-8" : "home-chat-status-empty"}`}
              aria-live="polite"
              aria-atomic="true"
              data-testid="status-chat-reply"
            >
              {choice === "Gift" && (
                <div key="reply-gift" className="home-chat-reply-block">
                  <div className="home-chat-incoming-row">
                    <ChatLoraAvatar testId="img-chat-lora-result" />
                    <div className="home-chat-group">
                      <p
                        className="home-chat-msg home-chat-msg-in has-tail"
                        data-testid="text-chat-lora-reply"
                      >
                        A little something for someone special?{" "}
                        <Link
                          href="/gift-guide"
                          className="home-chat-gift-link"
                          data-testid="link-chat-gift-guide"
                        >
                          Let&apos;s find it.
                        </Link>
                        <IncomingTail />
                      </p>
                    </div>
                  </div>

                  <div className="home-chat-reset-row">
                    <button
                      type="button"
                      onClick={resetPlan}
                      className="home-chat-reset-btn"
                      data-testid="button-chat-reset"
                    >
                      Choose another plan
                    </button>
                  </div>
                </div>
              )}

              {reply && (
                <div key={`reply-${reply}`} className="home-chat-reply-block">
                  <div className="home-chat-incoming-row">
                    <ChatLoraAvatar testId="img-chat-lora-result" />
                    <div className="home-chat-group">
                      <p
                        className="home-chat-msg home-chat-msg-in has-tail"
                        data-testid="text-chat-lora-reply"
                      >
                        {suggestions[reply].line}
                        <IncomingTail />
                      </p>
                    </div>
                  </div>

                  <div
                    className="grid grid-cols-1 gap-3 sm:grid-cols-3"
                    data-testid="list-chat-recommendations"
                  >
                    {suggestions[reply].products.map(({ id, image }) => {
                      const product = products.find((item) => item.id === id)!;
                      return (
                        <Recommendation
                          key={id}
                          product={product}
                          image={`${import.meta.env.BASE_URL}images/${image}`}
                          price={bag.formatPrice(product)}
                          add={() => bag.add(product.id)}
                        />
                      );
                    })}
                  </div>

                  <div className="home-chat-reset-row">
                    <button
                      type="button"
                      onClick={resetPlan}
                      className="home-chat-reset-btn"
                      data-testid="button-chat-reset"
                    >
                      Choose another plan
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

function Recommendation({
  product,
  image,
  price,
  add,
}: {
  product: Product;
  image: string;
  price: string;
  add: () => void;
}) {
  const [added, setAdded] = useState(false);
  return (
    <article className="home-chat-product min-w-0 border border-[#F7F3EE]/15 bg-[#F7F3EE]/5">
      <Link
        href={`/products/${product.id}`}
        className="block"
        data-testid={`link-chat-product-${product.id}`}
      >
        <img
          src={image}
          alt={product.name}
          loading="lazy"
          className="aspect-[4/3] w-full object-cover"
        />
        <span className="sr-only">View {product.name}</span>
      </Link>
      <div className="p-3">
        <Link
          href={`/products/${product.id}`}
          className="block text-sm leading-snug hover:text-[#D1BE9D]"
        >
          {product.name}
        </Link>
        <div className="mt-2 flex items-center justify-between gap-2">
          <span className="text-xs text-[#F7F3EE]/65">{price}</span>
          <button
            type="button"
            onClick={() => {
              if (!added) add();
              setAdded(true);
            }}
            className="min-h-10 px-1 text-xs text-[#D1BE9D] underline underline-offset-4"
            data-testid={`button-chat-add-${product.id}`}
          >
            {added ? "Added" : "Add to bag"}
          </button>
        </div>
      </div>
    </article>
  );
}
