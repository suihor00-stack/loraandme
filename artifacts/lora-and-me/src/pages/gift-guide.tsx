import { useEffect, useMemo, useState } from "react";
import { products, type Mood, type Product } from "@/data/products";
import { useBag } from "@/hooks/use-bag";
import { ProductCard } from "@/components/product-card";
import { SiteHeader, BagPanel } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { loraPortraits, type LoraExpression } from "@/components/home/lora-avatar";
import "./gift-guide.css";

const RECIPIENTS = ["Myself", "My bestie", "My partner", "My family", "Someone else"] as const;
type Recipient = (typeof RECIPIENTS)[number];

const OCCASIONS = [
  "Birthday",
  "Anniversary",
  "A little celebration",
  "A thank you",
  "No occasion. Just because.",
] as const;
type Occasion = (typeof OCCASIONS)[number];

type BudgetId = "under-100" | "100-200" | "above-200" | "no-preference";
type InteractionKind = "recipient" | "occasion" | "budget";

interface BudgetOption {
  id: BudgetId;
  label: string;
  min: number | null;
  max: number | null;
}

const MALAYSIA_BUDGETS: readonly BudgetOption[] = [
  { id: "under-100", label: "Under RM100", min: null, max: 100 },
  { id: "100-200", label: "RM100–200", min: 100, max: 200 },
  { id: "above-200", label: "Above RM200", min: 200.01, max: null },
  { id: "no-preference", label: "No preference", min: null, max: null },
];

const FALLBACK_BUDGETS: readonly BudgetOption[] = [
  { id: "no-preference", label: "No preference", min: null, max: null },
];

const RECIPIENT_CATEGORIES: Record<Recipient, string[]> = {
  Myself: ["rings", "earrings"],
  "My bestie": ["earrings", "bracelets"],
  "My partner": ["necklaces", "earrings"],
  "My family": ["bracelets", "necklaces"],
  "Someone else": ["necklaces", "bracelets"],
};

const OCCASION_MOOD: Record<Occasion, Mood> = {
  Birthday: "gift",
  Anniversary: "date-night",
  "A little celebration": "everyday",
  "A thank you": "everyday",
  "No occasion. Just because.": "everyday",
};

const RECIPIENT_REACTIONS: Record<Recipient, { expression: LoraExpression; message: string }> = {
  Myself: { expression: "wink", message: "Something just for you? I love that." },
  "My bestie": { expression: "laugh", message: "The best gifts are the ones that say ‘this is so you’." },
  "My partner": { expression: "welcome", message: "Something to remind them of you." },
  "My family": { expression: "welcome", message: "Sometimes a small gesture says so much." },
  "Someone else": { expression: "idea", message: "Let's find something that feels just right." },
};

const OCCASION_REACTIONS: Record<Occasion, { expression: LoraExpression; message: string }> = {
  Birthday: { expression: "delighted", message: "Let's make their day a little more special." },
  Anniversary: { expression: "welcome", message: "Something to celebrate your story." },
  "A little celebration": { expression: "laugh", message: "Little wins deserve celebrating too!" },
  "A thank you": { expression: "welcome", message: "A thoughtful little way to say it." },
  "No occasion. Just because.": {
    expression: "delighted",
    message: "My favourite kind of gift. No reason needed. ♡",
  },
};

const BUDGET_REACTIONS: Record<BudgetId, { expression: LoraExpression; message: string }> = {
  "under-100": { expression: "idea", message: "Thoughtful doesn't have to mean expensive." },
  "100-200": { expression: "thinking", message: "Let's see what lovely little things we can find." },
  "above-200": { expression: "thinking", message: "Let's find something that feels extra special." },
  "no-preference": { expression: "idea", message: "Let's find the right piece first." },
};

const PRODUCT_GIFT_NOTES: Record<string, string> = {
  "little-heart": "An easy everyday favourite at the collarbone.",
  "pearl-drop": "Soft contrast that moves easily from desk to dinner.",
  "stack-trio": "Wear all three together or split across your hands.",
  "starry-bracelet": "Barely-there and easy to layer beside a watch.",
  "huggie-hoops": "Something simple enough to wear again and again.",
  "layer-set": "Two lengths already paired for a finished neckline.",
  "pearl-ring": "Classic, with a quiet little pearl detail.",
  "name-bar": "Clean, unfussy lines for busy weekday mornings.",
  "sparkle-studs": "Lovely for someone who enjoys the little details.",
  "pearl-bracelet": "Warm and soft — lovely on its own or stacked.",
  "dome-ring": "A little more shape without ever feeling loud.",
  "charm-bundle": "Classic, with a playful twist.",
};

const ALL_EXPRESSIONS = Object.keys(loraPortraits) as LoraExpression[];

function loraAssetUrl(expression: LoraExpression, format: "png" | "webp"): string {
  const filename = loraPortraits[expression];
  const resolved = format === "png" ? filename.replace(/\.webp$/, ".png") : filename;
  return `${import.meta.env.BASE_URL}images/lora/${resolved}`;
}

function usePrepareGiftGuideLoraPortraits() {
  useEffect(() => {
    let cancelled = false;
    const preload = () => {
      if (cancelled) return;
      for (const expression of ALL_EXPRESSIONS) {
        if (expression === "welcome") continue;
        for (const format of ["png", "webp"] as const) {
          const img = new Image();
          img.decoding = "async";
          img.src = loraAssetUrl(expression, format);
        }
      }
    };
    if (typeof window.requestIdleCallback === "function") {
      const id = window.requestIdleCallback(preload);
      return () => {
        cancelled = true;
        window.cancelIdleCallback(id);
      };
    }
    const frame = window.requestAnimationFrame(preload);
    return () => {
      cancelled = true;
      window.cancelAnimationFrame(frame);
    };
  }, []);
}

function CrossfadeLoraPortrait({
  expression,
  format,
  sizeClass,
  sizePx,
  testId,
  priority = false,
}: {
  expression: LoraExpression;
  format: "png" | "webp";
  sizeClass: string;
  sizePx: number;
  testId: string;
  priority?: boolean;
}) {
  return (
    <span
      className={`gift-guide-portrait-frame ${sizeClass}`}
      data-expression={expression}
      data-testid={testId}
    >
      {ALL_EXPRESSIONS.map((item) => {
        const isActive = item === expression;
        return (
          <img
            key={item}
            src={loraAssetUrl(item, format)}
            alt={isActive ? `Lora, virtual jewellery guide — ${item} expression` : ""}
            aria-hidden={!isActive}
            width={sizePx}
            height={sizePx}
            loading={priority && item === "welcome" ? "eager" : "lazy"}
            fetchPriority={priority && item === "welcome" ? "high" : "auto"}
            decoding="async"
            className={`gift-guide-portrait-img${isActive ? " is-active" : ""}`}
          />
        );
      })}
    </span>
  );
}

function getDevPreviewState(): {
  recipient: Recipient | null;
  occasion: Occasion | null;
  budget: BudgetId | null;
  lastInteraction: InteractionKind | null;
} {
  if (!import.meta.env.DEV || typeof window === "undefined") {
    return { recipient: null, occasion: null, budget: null, lastInteraction: null };
  }
  const mode = new URLSearchParams(window.location.search).get("__giftPreview");
  if (mode === "recipient") {
    return {
      recipient: "Myself",
      occasion: null,
      budget: null,
      lastInteraction: "recipient",
    };
  }
  if (mode === "occasion" || mode === "selected") {
    return {
      recipient: "My bestie",
      occasion: "No occasion. Just because.",
      budget: "under-100",
      lastInteraction: "occasion",
    };
  }
  if (mode === "empty") {
    return {
      recipient: "My partner",
      occasion: "Anniversary",
      budget: "above-200",
      lastInteraction: "budget",
    };
  }
  return { recipient: null, occasion: null, budget: null, lastInteraction: null };
}

function HandwrittenArrow() {
  return (
    <svg
      className="gift-guide-annotation-arrow"
      viewBox="0 0 28 16"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M26 5.5 C 19 3.5, 11 5.5, 3 10.5"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
      />
      <path
        d="M7.5 11.8 L 2.6 10.7 L 5.2 6.5"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function GiftGuide() {
  usePrepareGiftGuideLoraPortraits();
  const bag = useBag();
  const devPreview = useMemo(getDevPreviewState, []);

  const [recipient, setRecipient] = useState<Recipient | null>(devPreview.recipient);
  const [occasion, setOccasion] = useState<Occasion | null>(devPreview.occasion);
  const [budget, setBudget] = useState<BudgetId | null>(devPreview.budget);
  const [lastInteraction, setLastInteraction] = useState<InteractionKind | null>(
    devPreview.lastInteraction,
  );

  useEffect(() => {
    document.title = "Gift Guide | Lora & Me";
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute(
        "content",
        "Thoughtful everyday jewellery gift recommendations curated with Lora. Choose who you're shopping for, the occasion and your budget.",
      );
    window.scrollTo({ top: 0, behavior: "auto" });
  }, []);

  const budgetOptions = bag.region === "MY" ? MALAYSIA_BUDGETS : FALLBACK_BUDGETS;

  useEffect(() => {
    if (budget && !budgetOptions.some((option) => option.id === budget)) {
      setBudget(null);
      setLastInteraction((prev) => (prev === "budget" ? null : prev));
    }
  }, [budget, budgetOptions]);

  const activeBudget = budgetOptions.find((option) => option.id === budget) ?? null;

  const giftIdeas = useMemo(() => {
    const filtered = products.filter((product) => {
      if (!activeBudget || activeBudget.id === "no-preference") return true;
      const amount = bag.priceOf(product);
      if (amount === null) return false;
      if (activeBudget.min !== null && amount < activeBudget.min) return false;
      if (activeBudget.max !== null && amount > activeBudget.max) return false;
      return true;
    });

    const scored = [...filtered].sort((a, b) => {
      const score = (product: Product) => {
        let points = 0;
        if (occasion && product.moods.includes(OCCASION_MOOD[occasion])) points += 3;
        if (recipient && RECIPIENT_CATEGORIES[recipient].includes(product.category)) points += 2;
        if (product.moods.includes("gift")) points += 1;
        if (product.featured) points += 1;
        return points;
      };
      return score(b) - score(a) || a.id.localeCompare(b.id);
    });

    return scored.slice(0, 6);
  }, [bag.region, activeBudget, occasion, recipient]);

  const hasSelection = recipient !== null || occasion !== null || budget !== null;

  const introReaction = useMemo<{
    expression: LoraExpression;
    lines: string[];
  }>(() => {
    const resolveFor = (kind: InteractionKind | null) => {
      if (kind === "recipient" && recipient) return RECIPIENT_REACTIONS[recipient];
      if (kind === "occasion" && occasion) return OCCASION_REACTIONS[occasion];
      if (kind === "budget" && budget) return BUDGET_REACTIONS[budget];
      return null;
    };

    const active =
      resolveFor(lastInteraction) ??
      (occasion ? OCCASION_REACTIONS[occasion] : null) ??
      (recipient ? RECIPIENT_REACTIONS[recipient] : null) ??
      (budget ? BUDGET_REACTIONS[budget] : null);

    if (!active) {
      return {
        expression: "welcome",
        lines: ["You bring the thought.", "I'll help you find the piece."],
      };
    }
    return {
      expression: active.expression,
      lines: [active.message],
    };
  }, [lastInteraction, recipient, occasion, budget]);

  const recommendationResponse = useMemo<{
    expression: LoraExpression;
    message: string;
  }>(() => {
    if (!hasSelection) {
      return {
        expression: "welcome",
        message: "Here are a few of my favourites to get you started.",
      };
    }
    if (giftIdeas.length === 0) {
      return {
        expression: "thinking",
        message:
          "Nothing in our current edit sits in that range just yet — try No preference to see everything available.",
      };
    }
    if (occasion === "No occasion. Just because.") {
      return {
        expression: "idea",
        message: "A few effortless pieces that feel lovely on any ordinary day.",
      };
    }
    return {
      expression: "idea",
      message: "Here are a few pieces that fit what you have in mind.",
    };
  }, [hasSelection, giftIdeas.length, occasion]);

  const selectRecipient = (option: Recipient) => {
    const next = recipient === option ? null : option;
    setRecipient(next);
    setLastInteraction(next ? "recipient" : null);
  };

  const selectOccasion = (option: Occasion) => {
    const next = occasion === option ? null : option;
    setOccasion(next);
    setLastInteraction(next ? "occasion" : null);
  };

  const selectBudget = (optionId: BudgetId) => {
    const next = budget === optionId ? null : optionId;
    setBudget(next);
    setLastInteraction(next ? "budget" : null);
  };

  const startOver = () => {
    setRecipient(null);
    setOccasion(null);
    setBudget(null);
    setLastInteraction(null);
  };

  const signatureSrc = `${import.meta.env.BASE_URL}brand/signature-lora-with-heart-wine.svg`;

  return (
    <div className="gift-guide-page">
      <SiteHeader />

      <main>
        {/* 1. Editorial Opening */}
        <section className="gift-guide-opening" aria-labelledby="gift-guide-heading">
          <div className="gift-guide-narrow">
            <h1 id="gift-guide-heading" className="gift-guide-title">
              <span className="gift-guide-title-sans">For someone</span>
              <span className="gift-guide-title-serif">special.</span>
            </h1>
            <p className="gift-guide-subtitle">Even if that someone is you.</p>
          </div>
        </section>

        {/* 2. Introduce Lora */}
        <section className="gift-guide-intro" aria-labelledby="gift-guide-lora-heading">
          <div className="gift-guide-narrow">
            <div className="gift-guide-intro-row">
              <CrossfadeLoraPortrait
                expression={introReaction.expression}
                format="png"
                sizeClass="gift-guide-portrait-intro"
                sizePx={144}
                testId="gift-lora-intro-portrait"
                priority
              />
              <div>
                <h2 id="gift-guide-lora-heading" className="gift-guide-intro-heading">
                  <span className="gift-guide-intro-heading-sans">Gifting with</span>
                  <span className="gift-guide-intro-heading-serif">Lora.</span>
                </h2>
                <p
                  className="gift-guide-intro-copy"
                  aria-live="polite"
                  data-testid="gift-lora-intro-message"
                >
                  {introReaction.lines.map((line) => (
                    <span key={line}>{line}</span>
                  ))}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 3. Open Vertically Flowing Selection Experience */}
        <section className="gift-guide-selection" aria-label="Gift preferences">
          <div className="gift-guide-narrow">
            <div className="gift-guide-questions">
              {/* Question 1 */}
              <div className="gift-guide-question-group" role="group" aria-labelledby="gg-q1">
                <p id="gg-q1" className="gift-guide-question-label">
                  Who are we shopping for?
                </p>
                <div className="gift-guide-options">
                  {RECIPIENTS.map((option) => {
                    const selected = recipient === option;
                    return (
                      <button
                        key={option}
                        type="button"
                        aria-pressed={selected}
                        data-testid={`gift-recipient-${option.toLowerCase().replace(/\s+/g, "-")}`}
                        onClick={() => selectRecipient(option)}
                        className="gift-guide-option"
                      >
                        <span className="gift-guide-option-ghost" aria-hidden="true">
                          {option}
                        </span>
                        <span className="gift-guide-option-text">{option}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Question 2 */}
              <div className="gift-guide-question-group" role="group" aria-labelledby="gg-q2">
                <p id="gg-q2" className="gift-guide-question-label">
                  What&apos;s the occasion?
                </p>
                <div className="gift-guide-options">
                  {OCCASIONS.map((option) => {
                    const selected = occasion === option;
                    const button = (
                      <button
                        key={option}
                        type="button"
                        aria-pressed={selected}
                        data-testid={`gift-occasion-${option.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
                        onClick={() => selectOccasion(option)}
                        className="gift-guide-option"
                      >
                        <span className="gift-guide-option-ghost" aria-hidden="true">
                          {option}
                        </span>
                        <span className="gift-guide-option-text">{option}</span>
                      </button>
                    );

                    if (option === "No occasion. Just because.") {
                      return (
                        <span key={option} className="gift-guide-just-because-wrap">
                          {button}
                          <span className="gift-guide-annotation" aria-hidden="true">
                            <HandwrittenArrow />
                            <span className="gift-guide-annotation-text">my favourite!</span>
                          </span>
                        </span>
                      );
                    }

                    return button;
                  })}
                </div>
              </div>

              {/* Question 3 */}
              <div className="gift-guide-question-group" role="group" aria-labelledby="gg-q3">
                <p id="gg-q3" className="gift-guide-question-label">
                  What&apos;s your budget?
                </p>
                <div className="gift-guide-options">
                  {budgetOptions.map((option) => {
                    const selected = budget === option.id;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        aria-pressed={selected}
                        data-testid={`gift-budget-${option.id}`}
                        onClick={() => selectBudget(option.id)}
                        className="gift-guide-option"
                      >
                        <span className="gift-guide-option-ghost" aria-hidden="true">
                          {option.label}
                        </span>
                        <span className="gift-guide-option-text">{option.label}</span>
                      </button>
                    );
                  })}
                </div>
                {bag.region !== "MY" && (
                  <p className="gift-guide-budget-note">
                    {bag.market.displayName} ({bag.market.currency}) budget tiers are being finalised.
                  </p>
                )}
              </div>
            </div>

            <div className="gift-guide-start-over-row">
              <button
                type="button"
                onClick={startOver}
                disabled={!hasSelection}
                data-testid="button-reset-gift"
                className="gift-guide-start-over disabled:cursor-default disabled:opacity-45"
              >
                Start over
              </button>
            </div>
          </div>
        </section>

        {/* 4. Recommendation Section */}
        <section className="gift-guide-recs" aria-labelledby="gift-guide-recs-heading">
          <div className="gift-guide-wide">
            <h2 id="gift-guide-recs-heading" className="gift-guide-recs-heading">
              <span className="gift-guide-recs-heading-sans">Picked with</span>
              <span className="gift-guide-recs-heading-serif">love.</span>
            </h2>

            <div className="gift-guide-response-row" aria-live="polite">
              <CrossfadeLoraPortrait
                expression={recommendationResponse.expression}
                format="webp"
                sizeClass="gift-guide-portrait-response"
                sizePx={76}
                testId="gift-lora-response-portrait"
              />
              <p className="gift-guide-response-text" data-testid="gift-lora-response-message">
                {recommendationResponse.message}
              </p>
            </div>

            {giftIdeas.length > 0 ? (
              <div className="gift-guide-grid">
                {giftIdeas.map((product) => (
                  <div key={product.id} className="gift-guide-card-cell">
                    <ProductCard
                      p={product}
                      price={bag.formatPrice(product)}
                      onAdd={() => bag.add(product.id)}
                    />
                    <p className="gift-guide-card-note">
                      {PRODUCT_GIFT_NOTES[product.id] ?? product.note}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="gift-guide-empty">
                <p className="gift-guide-empty-title">Nothing in that tier just yet.</p>
                <p className="gift-guide-empty-copy">
                  Our current edit sits under RM100 — higher-tier pieces and gift sets are still on the way.
                </p>
                <button
                  type="button"
                  onClick={() => selectBudget("no-preference")}
                  className="gift-guide-start-over mt-3"
                >
                  Show all gift ideas
                </button>
              </div>
            )}
          </div>
        </section>

        {/* 5. Emotional Closing */}
        <section className="gift-guide-closing" aria-label="A note from Lora">
          <div className="gift-guide-narrow">
            <p className="gift-guide-closing-statement">
              You don&apos;t always need a reason to make someone&apos;s day.
            </p>
            <div className="gift-guide-closing-signoff">
              <span className="gift-guide-closing-love">Love,</span>
              <img
                src={signatureSrc}
                alt="Lora. ♡"
                width={108}
                height={38}
                className="gift-guide-closing-signature"
              />
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
      <BagPanel />
    </div>
  );
}
