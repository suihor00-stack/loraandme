import { useEffect, useMemo, useRef, useState } from "react";
import { products } from "@/data/products";
import { useBag } from "@/hooks/use-bag";
import type { GiftBudgetId, MarketCode } from "@/config/markets";
import {
  GIFT_OCCASIONS,
  GIFT_RECIPIENTS,
  type GiftOccasion,
  type GiftRecipient,
} from "@/config/gift-guide-metadata";
import { computeGiftRecommendations } from "@/lib/gift-recommendations";
import { ProductCard } from "@/components/product-card";
import { SiteHeader, BagPanel } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { loraPortraits, type LoraExpression } from "@/components/home/lora-avatar";
import "./gift-guide.css";

type InteractionKind = "recipient" | "occasion" | "budget";

const RECIPIENT_REACTIONS: Record<GiftRecipient, { expression: LoraExpression; message: string }> = {
  Myself: { expression: "wink", message: "Something just for you? I love that." },
  "My bestie": { expression: "laugh", message: "The best gifts are the ones that say ‘this is so you’." },
  "My partner": { expression: "welcome", message: "Something to remind them of you." },
  "My family": { expression: "welcome", message: "Sometimes a small gesture says so much." },
  "Someone else": { expression: "idea", message: "Let's find something that feels just right." },
};

const OCCASION_REACTIONS: Record<GiftOccasion, { expression: LoraExpression; message: string }> = {
  Birthday: { expression: "delighted", message: "Let's make their day a little more special." },
  Anniversary: { expression: "welcome", message: "Something to celebrate your story." },
  "A little celebration": { expression: "laugh", message: "Little wins deserve celebrating too!" },
  "A thank you": { expression: "welcome", message: "A thoughtful little way to say it." },
  "No occasion. Just because.": {
    expression: "delighted",
    message: "My favourite kind of gift. No reason needed. ♡",
  },
};

const BUDGET_REACTIONS: Record<GiftBudgetId, { expression: LoraExpression; message: string }> = {
  "under-100": { expression: "idea", message: "Thoughtful doesn't have to mean expensive." },
  "100-200": { expression: "thinking", message: "Let's see what lovely little things we can find." },
  "above-200": { expression: "thinking", message: "Let's find something that feels extra special." },
  "no-preference": { expression: "idea", message: "Let's find the right piece first." },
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
  recipient: GiftRecipient | null;
  occasion: GiftOccasion | null;
  budget: GiftBudgetId | null;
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

  const [recipient, setRecipient] = useState<GiftRecipient | null>(devPreview.recipient);
  const [occasion, setOccasion] = useState<GiftOccasion | null>(devPreview.occasion);
  const [budget, setBudget] = useState<GiftBudgetId | null>(devPreview.budget);
  const [lastInteraction, setLastInteraction] = useState<InteractionKind | null>(
    devPreview.lastInteraction,
  );
  const [budgetClearedNotice, setBudgetClearedNotice] = useState<string | null>(null);
  const previousRegionRef = useRef<MarketCode>(bag.region);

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

  const budgetConfig = bag.market.giftBudgets;
  const budgetOptions = budgetConfig.tiers;

  // Preserve recipient and occasion across market switches; clear only non-transferable budgets.
  useEffect(() => {
    const previousRegion = previousRegionRef.current;
    if (previousRegion === bag.region) return;
    previousRegionRef.current = bag.region;

    if (budget && !budgetOptions.some((option) => option.id === budget)) {
      setBudget(null);
      setLastInteraction((prev) => (prev === "budget" ? null : prev));
      setBudgetClearedNotice(
        `Budget filter cleared — your previous range doesn't apply to ${bag.market.displayName}.`,
      );
    } else {
      setBudgetClearedNotice(null);
    }
  }, [bag.region, bag.market.displayName, budget, budgetOptions]);

  const recommendation = useMemo(
    () =>
      computeGiftRecommendations({
        products,
        marketCode: bag.region,
        recipient,
        occasion,
        budgetId: budget,
        maxResults: 6,
      }),
    [bag.region, recipient, occasion, budget],
  );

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

  const selectRecipient = (option: GiftRecipient) => {
    const next = recipient === option ? null : option;
    setRecipient(next);
    setLastInteraction(next ? "recipient" : null);
  };

  const selectOccasion = (option: GiftOccasion) => {
    const next = occasion === option ? null : option;
    setOccasion(next);
    setLastInteraction(next ? "occasion" : null);
  };

  const selectBudget = (optionId: GiftBudgetId) => {
    const next = budget === optionId ? null : optionId;
    setBudget(next);
    setLastInteraction(next ? "budget" : null);
    setBudgetClearedNotice(null);
  };

  const clearBudgetOnly = () => {
    setBudget(null);
    setLastInteraction((prev) => (prev === "budget" ? null : prev));
    setBudgetClearedNotice(null);
  };

  const startOver = () => {
    setRecipient(null);
    setOccasion(null);
    setBudget(null);
    setLastInteraction(null);
    setBudgetClearedNotice(null);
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
                  {GIFT_RECIPIENTS.map((option) => {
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
                  {GIFT_OCCASIONS.map((option) => {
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
                {budgetClearedNotice && (
                  <p className="gift-guide-budget-note" role="status" aria-live="polite">
                    {budgetClearedNotice}
                  </p>
                )}
                {!budgetConfig.configured && budgetConfig.unconfiguredNote && (
                  <p className="gift-guide-budget-note">{budgetConfig.unconfiguredNote}</p>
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
        <section
          className="gift-guide-recs"
          aria-labelledby="gift-guide-recs-heading"
          data-recommendation-state={recommendation.state}
        >
          <div className="gift-guide-wide">
            <h2 id="gift-guide-recs-heading" className="gift-guide-recs-heading">
              <span className="gift-guide-recs-heading-sans">Picked with</span>
              <span className="gift-guide-recs-heading-serif">love.</span>
            </h2>

            <div className="gift-guide-response-row" aria-live="polite">
              <CrossfadeLoraPortrait
                expression={recommendation.loraExpression}
                format="webp"
                sizeClass="gift-guide-portrait-response"
                sizePx={76}
                testId="gift-lora-response-portrait"
              />
              <p className="gift-guide-response-text" data-testid="gift-lora-response-message">
                {recommendation.loraMessage}
              </p>
            </div>

            {recommendation.items.length > 0 ? (
              <div className="gift-guide-grid">
                {recommendation.items.map(({ product, price, loraNote }) => (
                  <div key={product.id} className="gift-guide-card-cell">
                    <ProductCard
                      p={product}
                      price={price.formatted}
                      onAdd={() => bag.add(product.id)}
                    />
                    <p className="gift-guide-card-note">{loraNote}</p>
                  </div>
                ))}
              </div>
            ) : recommendation.state === "no_budget_match" ? (
              <div className="gift-guide-empty" data-testid="gift-empty-budget">
                <button
                  type="button"
                  onClick={clearBudgetOnly}
                  data-testid="button-clear-budget"
                  className="gift-guide-start-over"
                >
                  Clear budget filter
                </button>
              </div>
            ) : (
              <div className="gift-guide-empty" data-testid="gift-empty-market">
                <p className="gift-guide-empty-copy">
                  No pieces have confirmed pricing for {bag.market.displayName} just yet.
                </p>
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
