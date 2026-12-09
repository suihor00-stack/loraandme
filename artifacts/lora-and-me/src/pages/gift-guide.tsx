import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "wouter";
import { products, type Product } from "@/data/products";
import { useBag } from "@/hooks/use-bag";
import type { GiftBudgetId, MarketCode } from "@/config/markets";
import {
  GIFT_OCCASIONS,
  GIFT_RECIPIENTS,
  type GiftOccasion,
  type GiftRecipient,
} from "@/config/gift-guide-metadata";
import { computeGiftRecommendations } from "@/lib/gift-recommendations";
import { SiteHeader, BagPanel } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import "./gift-guide.css";

type InteractionKind = "recipient" | "occasion" | "budget";

const RECIPIENT_MESSAGES: Record<GiftRecipient, string> = {
  Myself: "Something just for you? I love that.",
  "My bestie": "The best gifts are the ones that say ‘this is so you’.",
  "My partner": "Something to remind them of you.",
  "My family": "Sometimes a small gesture says so much.",
  "Someone else": "Let's find something that feels just right.",
};

const OCCASION_MESSAGES: Record<GiftOccasion, string> = {
  Birthday: "Let's make their day a little more special.",
  Anniversary: "Something to celebrate your story.",
  "A little celebration": "Little wins deserve celebrating too!",
  "A thank you": "A thoughtful little way to say it.",
  "No occasion. Just because.": "My favourite kind of gift. No reason needed. ♡",
};

const BUDGET_MESSAGES: Record<GiftBudgetId, string> = {
  "under-100": "Thoughtful doesn't have to mean expensive.",
  "100-200": "Let's see what lovely little things we can find.",
  "above-200": "Let's find something that feels extra special.",
  "no-preference": "Let's find the right piece first.",
};

function getDevPreviewState(): {
  recipient: GiftRecipient | null;
  occasion: GiftOccasion | null;
  budget: GiftBudgetId | null;
  lastInteraction: InteractionKind | null;
  hoverOption: string | null;
} {
  if (!import.meta.env.DEV || typeof window === "undefined") {
    return { recipient: null, occasion: null, budget: null, lastInteraction: null, hoverOption: null };
  }
  const mode = new URLSearchParams(window.location.search).get("__giftPreview");
  if (mode === "recipient") {
    return {
      recipient: "Myself",
      occasion: null,
      budget: null,
      lastInteraction: "recipient",
      hoverOption: null,
    };
  }
  if (mode === "occasion" || mode === "selected") {
    return {
      recipient: "My bestie",
      occasion: "No occasion. Just because.",
      budget: "under-100",
      lastInteraction: "occasion",
      hoverOption: "Birthday",
    };
  }
  if (mode === "empty") {
    return {
      recipient: "My partner",
      occasion: "Anniversary",
      budget: "above-200",
      lastInteraction: "budget",
      hoverOption: null,
    };
  }
  return { recipient: null, occasion: null, budget: null, lastInteraction: null, hoverOption: null };
}

function HandwrittenUnderline() {
  return (
    <svg
      className="gift-guide-handwritten-underline"
      viewBox="0 0 120 10"
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M2 6.8 C 28 3.6, 74 8.0, 118 4.4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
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

function GiftGuideProductCard({
  product,
  price,
  loraNote,
  onAdd,
}: {
  product: Product;
  price: string;
  loraNote: string;
  onAdd: () => void;
}) {
  const [added, setAdded] = useState(false);

  const handleAdd = () => {
    onAdd();
    setAdded(true);
    window.setTimeout(() => setAdded(false), 2400);
  };

  return (
    <article className="gift-guide-card" data-testid={`card-product-${product.id}`}>
      <Link
        href={`/products/${product.id}`}
        className="gift-guide-card-media"
        data-testid={`link-product-${product.id}`}
        aria-label={`View ${product.name}`}
      >
        <img
          src={product.image}
          alt={product.name}
          className="gift-guide-card-img"
        />
        <span className="gift-guide-card-view" aria-hidden="true">
          View piece
        </span>
      </Link>

      <div className="gift-guide-card-body">
        <div className="gift-guide-card-header">
          <h3 className="gift-guide-card-title">
            <Link href={`/products/${product.id}`}>{product.name}</Link>
          </h3>
          <span className="gift-guide-card-price" data-testid={`text-price-${product.id}`}>
            {price}
          </span>
        </div>

        <p className="gift-guide-card-note">{loraNote}</p>

        <div className="gift-guide-card-actions">
          <button
            type="button"
            onClick={handleAdd}
            aria-label={`Add ${product.name} to bag`}
            data-testid={`button-add-${product.id}`}
            className={`gift-guide-card-add${added ? " is-added" : ""}`}
          >
            {added ? "Added" : "Add to bag"}
          </button>
          <p
            role="status"
            aria-live="polite"
            className={`gift-guide-card-status${added ? " is-visible" : ""}`}
          >
            {added ? "Good choice. I wear this one too." : ""}
          </p>
        </div>
      </div>
    </article>
  );
}

export default function GiftGuide() {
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

  const personalMessageLines = useMemo<string[]>(() => {
    const resolveFor = (kind: InteractionKind | null) => {
      if (kind === "recipient" && recipient) return RECIPIENT_MESSAGES[recipient];
      if (kind === "occasion" && occasion) return OCCASION_MESSAGES[occasion];
      if (kind === "budget" && budget) return BUDGET_MESSAGES[budget];
      return null;
    };

    const active =
      resolveFor(lastInteraction) ??
      (occasion ? OCCASION_MESSAGES[occasion] : null) ??
      (recipient ? RECIPIENT_MESSAGES[recipient] : null) ??
      (budget ? BUDGET_MESSAGES[budget] : null);

    if (!active) {
      return ["You bring the thought.", "I'll help you find the piece."];
    }
    return [active];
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

  const baseUrl = import.meta.env.BASE_URL;
  const listeningPortraitSrc = `${baseUrl}images/lora/lora-gift-guide-listening.webp`;
  const signatureSrc = `${baseUrl}brand/signature-lora-with-heart-wine.svg`;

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

        {/* 2. Asymmetric Editorial Split: Lora Character + Selection Experience */}
        <section className="gift-guide-experience" aria-labelledby="gift-guide-lora-heading">
          <div className="gift-guide-wide">
            <div className="gift-guide-split">
              {/* Left (~34%): Lora Portrait + Personal Message */}
              <div className="gift-guide-character-col">
                <img
                  src={listeningPortraitSrc}
                  alt="Lora seated in a wine cardigan, leaning in thoughtfully"
                  width={340}
                  height={340}
                  loading="eager"
                  fetchPriority="high"
                  decoding="async"
                  data-testid="gift-lora-intro-portrait"
                  className="gift-guide-listening-portrait"
                />
                <p
                  className="gift-guide-character-copy"
                  aria-live="polite"
                  data-testid="gift-lora-intro-message"
                >
                  <span key={personalMessageLines.join("|")} className="gift-guide-message-fade">
                    {personalMessageLines.map((line) => (
                      <span key={line}>{line}</span>
                    ))}
                  </span>
                </p>
              </div>

              {/* Right (~66%): Gifting with Lora + Questions + Start over */}
              <div className="gift-guide-selection-col">
                <h2 id="gift-guide-lora-heading" className="gift-guide-intro-heading">
                  <span className="gift-guide-intro-heading-sans">Gifting with</span>
                  <span className="gift-guide-intro-heading-serif">Lora.</span>
                </h2>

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
                            <span className="gift-guide-option-inner">
                              <span className="gift-guide-option-ghost" aria-hidden="true">
                                {option}
                              </span>
                              <span className="gift-guide-option-text">{option}</span>
                              <HandwrittenUnderline />
                            </span>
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
                        const isHoverPreview = devPreview.hoverOption === option;
                        const button = (
                          <button
                            key={option}
                            type="button"
                            aria-pressed={selected}
                            data-testid={`gift-occasion-${option.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
                            onClick={() => selectOccasion(option)}
                            className={`gift-guide-option${isHoverPreview ? " is-preview-hover" : ""}`}
                          >
                            <span className="gift-guide-option-inner">
                              <span className="gift-guide-option-ghost" aria-hidden="true">
                                {option}
                              </span>
                              <span className="gift-guide-option-text">{option}</span>
                              <HandwrittenUnderline />
                            </span>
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
                            <span className="gift-guide-option-inner">
                              <span className="gift-guide-option-ghost" aria-hidden="true">
                                {option.label}
                              </span>
                              <span className="gift-guide-option-text">{option.label}</span>
                              <HandwrittenUnderline />
                            </span>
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
            </div>
          </div>
        </section>

        {/* 3. Recommendation Section (No repeated avatar) */}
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
              <p
                key={recommendation.loraMessage}
                className="gift-guide-response-text gift-guide-message-fade"
                data-testid="gift-lora-response-message"
              >
                {recommendation.loraMessage}
              </p>
            </div>

            {recommendation.items.length > 0 ? (
              <div className="gift-guide-grid">
                {recommendation.items.map(({ product, price, loraNote }) => (
                  <GiftGuideProductCard
                    key={product.id}
                    product={product}
                    price={price.formatted}
                    loraNote={loraNote}
                    onAdd={() => bag.add(product.id)}
                  />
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

        {/* 4. Emotional Closing */}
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
