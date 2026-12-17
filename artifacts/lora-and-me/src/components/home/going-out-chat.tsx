import { useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import { ArrowUpRight } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { products, type Product } from "@/data/products";
import { useBag } from "@/hooks/use-bag";
import {
  clearHomeChatSnapshot,
  createProductLinkState,
  readHomeChatSnapshot,
  saveHomeChatSnapshot,
  saveProductNavContext,
} from "@/lib/product-navigation";
import "./going-out-chat.css";

const plans = ["Work", "Date", "Coffee with friends"] as const;
type Plan = typeof plans[number];
type Occasion = Plan | "Gift";

const allOptions: readonly Occasion[] = [...plans, "Gift"];
const TAP_GLOW_CONFIRM_MS = 180;
const SCROLL_CANCEL_PX = 10;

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
  const [choice, setChoice] = useState<Occasion | null>(() => {
    if (import.meta.env.DEV && typeof window !== "undefined") {
      const previewPlan = new URLSearchParams(window.location.search).get("chatPreview");
      if (previewPlan && allOptions.includes(previewPlan as Occasion)) {
        return previewPlan as Occasion;
      }
    }
    const snap = readHomeChatSnapshot();
    if (snap?.shouldRestore && snap.choice && allOptions.includes(snap.choice as Occasion)) {
      return snap.choice as Occasion;
    }
    return null;
  });
  const [pressedOption, setPressedOption] = useState<Occasion | null>(null);
  const [confirmingOption, setConfirmingOption] = useState<Occasion | null>(null);
  const reply = choice && choice !== "Gift" ? choice : null;
  const reducedMotion = useReducedMotion();
  const conversation = useRef<HTMLDivElement>(null);
  const recRailRef = useRef<HTMLDivElement>(null);
  const [panelHeight, setPanelHeight] = useState<number | null>(null);

  const confirmTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pointerStartRef = useRef<{ option: Occasion; x: number; y: number } | null>(null);
  const lastPointerTypeRef = useRef<string>("mouse");

  // Restore scroll position when returning from a chat recommendation PDP
  useEffect(() => {
    const snap = readHomeChatSnapshot();
    if (!snap?.shouldRestore) return;
    clearHomeChatSnapshot();
    const frame = requestAnimationFrame(() => {
      window.scrollTo({ top: snap.scrollY, behavior: "instant" as ScrollBehavior });
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  // Reset mobile horizontal recommendation carousel to start when plan changes
  useEffect(() => {
    if (recRailRef.current) {
      recRailRef.current.scrollLeft = 0;
    }
  }, [reply]);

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

  useEffect(() => {
    return () => {
      if (confirmTimerRef.current !== null) {
        clearTimeout(confirmTimerRef.current);
      }
    };
  }, []);

  const clearPressed = () => {
    pointerStartRef.current = null;
    setPressedOption(null);
  };

  const handlePointerDown = (option: Occasion, event: React.PointerEvent<HTMLButtonElement>) => {
    if (confirmingOption !== null || choice !== null) return;
    lastPointerTypeRef.current = event.pointerType;
    pointerStartRef.current = { option, x: event.clientX, y: event.clientY };
    setPressedOption(option);
  };

  const handlePointerMove = (option: Occasion, event: React.PointerEvent<HTMLButtonElement>) => {
    const start = pointerStartRef.current;
    if (!start || start.option !== option) return;
    const dx = Math.abs(event.clientX - start.x);
    const dy = Math.abs(event.clientY - start.y);
    if (dx > SCROLL_CANCEL_PX || dy > SCROLL_CANCEL_PX) {
      clearPressed();
    }
  };

  const choose = (plan: Occasion) => {
    if (confirmingOption !== null || choice !== null) return;
    clearPressed();

    const shouldHoldGlow =
      !reducedMotion &&
      (lastPointerTypeRef.current === "touch" || lastPointerTypeRef.current === "pen");
    if (!shouldHoldGlow) {
      setChoice(plan);
      return;
    }

    setConfirmingOption(plan);
    confirmTimerRef.current = setTimeout(() => {
      confirmTimerRef.current = null;
      setConfirmingOption(null);
      setChoice(plan);
    }, TAP_GLOW_CONFIRM_MS);
  };

  const resetPlan = () => {
    if (confirmTimerRef.current !== null) {
      clearTimeout(confirmTimerRef.current);
      confirmTimerRef.current = null;
    }
    clearPressed();
    setConfirmingOption(null);
    setChoice(null);
  };

  return (
    <section
      id="today"
      className="home-chat home-scroll-reveal scroll-mt-12 overflow-x-clip bg-[#4A4D32] py-11 text-[#F7F3EE] md:py-24"
      data-testid="section-going-out-chat"
    >
      <div className="mx-auto grid max-w-[1440px] gap-6 px-[18px] md:grid-cols-[.65fr_1.35fr] md:gap-12 md:px-[8vw]">
        <div className="home-chat-intro md:pt-8">
          <h2 className="home-chat-heading text-[30px] tracking-[-.04em] md:text-6xl">
            <span>Where are you</span>
            <span>
              going <em>today?</em>
            </span>
          </h2>
          <p className="mt-2.5 max-w-xs text-[14.5px] leading-relaxed text-[#F7F3EE]/65 md:mt-5 md:text-sm">
            Pick a plan. I&apos;ll find three pieces for it.
          </p>
        </div>

        <motion.div
          initial={false}
          animate={{ height: panelHeight ?? "auto" }}
          transition={{ duration: reducedMotion ? 0 : 0.28, ease: "easeOut" }}
          className={`home-chat-window min-w-0 self-start p-0 sm:p-6 md:p-8 ${
            choice ? "overflow-hidden" : "overflow-visible"
          }`}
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
                {allOptions.map((option) => {
                  const isPressed = pressedOption === option;
                  const isConfirming = confirmingOption === option;
                  const testId =
                    option === "Gift"
                      ? "link-chat-gift"
                      : `button-chat-choice-${option.toLowerCase().replaceAll(" ", "-")}`;

                  return (
                    <button
                      key={option}
                      type="button"
                      onPointerDown={(e) => handlePointerDown(option, e)}
                      onPointerMove={(e) => handlePointerMove(option, e)}
                      onPointerUp={clearPressed}
                      onPointerCancel={clearPressed}
                      onPointerLeave={clearPressed}
                      onBlur={clearPressed}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          lastPointerTypeRef.current = "keyboard";
                        }
                      }}
                      onClick={() => choose(option)}
                      className={`home-chat-quick-reply${isPressed ? " is-pressed" : ""}${
                        isConfirming ? " is-confirming" : ""
                      }`}
                      data-testid={testId}
                      data-pressed={isPressed || isConfirming ? "true" : undefined}
                    >
                      {option}
                    </button>
                  );
                })}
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
                      </p>
                    </div>
                  </div>

                  <div
                    ref={recRailRef}
                    className="home-chat-recs md:grid md:grid-cols-3 md:gap-3"
                    data-testid="list-chat-recommendations"
                  >
                    {suggestions[reply].products.map(({ id, image }) => {
                      const product = products.find((item) => item.id === id);
                      if (!product) return null;
                      return (
                        <Recommendation
                          key={id}
                          product={product}
                          image={`${import.meta.env.BASE_URL}images/${image}`}
                          price={bag.formatPrice(product)}
                          add={() => bag.add(product.id)}
                          activePlan={reply}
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
  activePlan,
}: {
  product: Product;
  image: string;
  price: string;
  add: () => void;
  activePlan: Plan;
}) {
  const [added, setAdded] = useState(false);
  const navContext = { source: "loras-picks" as const, returnTo: "/#today" };
  const linkState = createProductLinkState(navContext);
  const handleProductClick = () => {
    saveProductNavContext(product.id, navContext);
    saveHomeChatSnapshot({
      choice: activePlan,
      scrollY: window.scrollY,
      shouldRestore: true,
    });
  };
  return (
    <article className="home-chat-product min-w-0 border border-[#F7F3EE]/15 bg-[#F7F3EE]/5">
      <Link
        href={`/products/${product.id}`}
        state={linkState}
        onClick={handleProductClick}
        className="lm-card-media"
        data-testid={`link-chat-product-${product.id}`}
      >
        <img
          src={image}
          alt={product.name}
          loading="lazy"
          className="lm-card-primary aspect-square w-full object-cover md:aspect-[4/3]"
        />
        <span
          className="lm-card-view"
          aria-hidden="true"
          data-testid={`overlay-view-piece-${product.id}`}
        >
          <span>View piece</span>
          <ArrowUpRight size={14} strokeWidth={1.6} />
        </span>
        <span className="sr-only">View {product.name}</span>
      </Link>
      <div className="home-chat-product-body p-3">
        <Link
          href={`/products/${product.id}`}
          state={linkState}
          onClick={handleProductClick}
          className="home-chat-product-name block text-sm leading-snug hover:text-[#D1BE9D]"
        >
          {product.name}
        </Link>
        <div className="home-chat-product-meta mt-2 flex items-center justify-between gap-2">
          <span className="home-chat-product-price text-xs text-[#F7F3EE]/65">{price}</span>
          <button
            type="button"
            onClick={() => {
              if (!added) add();
              setAdded(true);
            }}
            className="hidden min-h-10 px-1 text-xs text-[#D1BE9D] underline underline-offset-4 md:inline-flex md:items-center"
            data-testid={`button-chat-add-${product.id}`}
          >
            {product.specs.options?.length ? "Choose options" : added ? "Added" : "Add to bag"}
          </button>
        </div>
        <Link
          href={`/products/${product.id}`}
          state={linkState}
          onClick={handleProductClick}
          className="home-chat-mobile-view md:hidden"
          data-testid={`link-chat-view-${product.id}`}
        >
          <span>View piece</span>
          <ArrowUpRight size={13} strokeWidth={1.6} aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}
