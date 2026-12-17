import { useEffect, useMemo, useReducer, useRef, useState } from "react";
import { Link } from "wouter";
import { ArrowUpRight } from "lucide-react";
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
import { GiftGuideCharacter } from "@/components/gift-guide-character";
import {
  createGiftInteraction,
  getRecommendationSummary,
  giftInteractionReducer,
  resolveGiftReactionFromSelections,
} from "@/lib/gift-guide-interaction";
import {
  clearGiftGuideSnapshot,
  createProductLinkState,
  readGiftGuideSnapshot,
  saveGiftGuideSnapshot,
  saveProductNavContext,
} from "@/lib/product-navigation";
import "./gift-guide.css";

const GIFT_GUIDE_PRODUCT_NAV = {
  source: "gift-guide" as const,
  returnTo: "/gift-guide",
};

function getDevPreviewState(): {
  recipient: GiftRecipient | null;
  occasion: GiftOccasion | null;
  budget: GiftBudgetId | null;
  hoverOption: string | null;
} {
  if (!import.meta.env.DEV || typeof window === "undefined") {
    return { recipient: null, occasion: null, budget: null, hoverOption: null };
  }
  const mode = new URLSearchParams(window.location.search).get("__giftPreview");
  if (mode === "recipient") {
    return {
      recipient: "Myself",
      occasion: null,
      budget: null,
      hoverOption: null,
    };
  }
  if (mode === "occasion" || mode === "selected") {
    return {
      recipient: "My bestie",
      occasion: "No occasion. Just because.",
      budget: "under-100",
      hoverOption: "Birthday",
    };
  }
  if (mode === "empty") {
    return {
      recipient: "My partner",
      occasion: "Anniversary",
      budget: "above-200",
      hoverOption: null,
    };
  }
  return { recipient: null, occasion: null, budget: null, hoverOption: null };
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
  onOpenProduct,
}: {
  product: Product;
  price: string;
  loraNote: string;
  onAdd: () => void;
  onOpenProduct: (productId: string) => void;
}) {
  const [added, setAdded] = useState(false);
  const linkState = createProductLinkState(GIFT_GUIDE_PRODUCT_NAV);

  const handleAdd = () => {
    onAdd();
    setAdded(true);
    window.setTimeout(() => setAdded(false), 2400);
  };

  return (
    <article className="gift-guide-card" data-testid={`card-product-${product.id}`}>
      <Link
        href={`/products/${product.id}`}
        state={linkState}
        onClick={() => onOpenProduct(product.id)}
        className="gift-guide-card-media lm-card-media"
        data-testid={`link-product-${product.id}`}
        aria-label={`View ${product.name}`}
      >
        <img
          src={product.image}
          alt={product.name}
          className="gift-guide-card-img lm-card-primary"
        />
        <span
          className="lm-card-view"
          aria-hidden="true"
          data-testid={`overlay-view-piece-${product.id}`}
        >
          <span>View piece</span>
          <ArrowUpRight size={14} strokeWidth={1.6} />
        </span>
      </Link>

      <div className="gift-guide-card-body">
        <div className="gift-guide-card-header">
          <h3 className="gift-guide-card-title">
            <Link
              href={`/products/${product.id}`}
              state={linkState}
              onClick={() => onOpenProduct(product.id)}
            >
              {product.name}
            </Link>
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
            aria-label={product.specs.options?.length ? "Choose options for " + product.name : `Add ${product.name} to bag`}
            data-testid={`button-add-${product.id}`}
            className={`gift-guide-card-add${added ? " is-added" : ""}`}
          >
            {product.specs.options?.length ? "Choose options" : added ? "Added" : "Add to bag"}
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
  const hasDevPreview =
    devPreview.recipient !== null ||
    devPreview.occasion !== null ||
    devPreview.budget !== null;

  const initialSnapshotRef = useRef<ReturnType<typeof readGiftGuideSnapshot> | null>(null);
  if (initialSnapshotRef.current === null && !hasDevPreview) {
    initialSnapshotRef.current = readGiftGuideSnapshot();
  }
  const initialSnapshot = initialSnapshotRef.current;

  const budgetConfig = bag.market.giftBudgets;
  const budgetOptions = budgetConfig.tiers;

  const [interaction, dispatch] = useReducer(
    giftInteractionReducer,
    null,
    () => {
      if (hasDevPreview) {
        return createGiftInteraction(devPreview);
      }
      if (initialSnapshot) {
        const budgetStillValid =
          initialSnapshot.budget !== null &&
          budgetOptions.some((option) => option.id === initialSnapshot.budget);
        return createGiftInteraction({
          recipient: initialSnapshot.recipient,
          occasion: initialSnapshot.occasion,
          budget: budgetStillValid ? initialSnapshot.budget : null,
        });
      }
      return createGiftInteraction();
    },
  );
  const { recipient, occasion, budget } = interaction;
  const [budgetClearedNotice, setBudgetClearedNotice] = useState<string | null>(() => {
    if (
      !hasDevPreview &&
      initialSnapshot &&
      initialSnapshot.budget !== null &&
      !budgetOptions.some((option) => option.id === initialSnapshot.budget)
    ) {
      return `Budget filter cleared — your previous range doesn't apply to ${bag.market.displayName}.`;
    }
    return null;
  });
  const previousRegionRef = useRef<MarketCode>(bag.region);
  const recsSectionRef = useRef<HTMLElement>(null);
  const recsHeadingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    document.title = "Gift Guide | Lora & Me";
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute(
        "content",
        "Thoughtful everyday jewellery gift recommendations curated with Lora. Choose who you're shopping for, the occasion and your budget.",
      );

    if (!hasDevPreview && initialSnapshot?.shouldRestoreScroll && initialSnapshot.scrollY > 0) {
      const targetScrollY = initialSnapshot.scrollY;
      saveGiftGuideSnapshot({
        ...initialSnapshot,
        shouldRestoreScroll: false,
      });
      let frame2 = 0;
      const frame1 = requestAnimationFrame(() => {
        frame2 = requestAnimationFrame(() => {
          window.scrollTo({ top: targetScrollY, behavior: "auto" });
        });
      });
      return () => {
        cancelAnimationFrame(frame1);
        cancelAnimationFrame(frame2);
      };
    }

    window.scrollTo({ top: 0, behavior: "auto" });
    return undefined;
  }, []);

  useEffect(() => {
    if (hasDevPreview) return;
    if (recipient === null && occasion === null && budget === null) {
      clearGiftGuideSnapshot();
      return;
    }
    saveGiftGuideSnapshot({
      recipient,
      occasion,
      budget,
      market: bag.region,
      scrollY: typeof window !== "undefined" ? window.scrollY : 0,
      shouldRestoreScroll: false,
    });
  }, [hasDevPreview, recipient, occasion, budget, bag.region]);

  useEffect(() => {
    const previousRegion = previousRegionRef.current;
    if (previousRegion === bag.region) return;
    previousRegionRef.current = bag.region;

    if (budget && !budgetOptions.some((option) => option.id === budget)) {
      dispatch({ type: "clear-budget" });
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

  const reaction = resolveGiftReactionFromSelections(
    interaction,
    recommendation.state,
    bag.market.displayName,
  );

  const recommendationSummary = getRecommendationSummary({
    state: recommendation.state,
    count: recommendation.items.length,
    fallbackMessage: recommendation.loraMessage,
  });

  const scrollToRecommendations = () => {
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    recsSectionRef.current?.scrollIntoView({
      behavior: prefersReducedMotion ? "auto" : "smooth",
      block: "start",
    });
    recsHeadingRef.current?.focus({ preventScroll: true });
  };

  const selectRecipient = (option: GiftRecipient) => {
    dispatch({ type: "recipient", value: option });
  };

  const selectOccasion = (option: GiftOccasion) => {
    dispatch({ type: "occasion", value: option });
  };

  const selectBudget = (optionId: GiftBudgetId) => {
    dispatch({ type: "budget", value: optionId });
    setBudgetClearedNotice(null);
  };

  const clearBudgetOnly = () => {
    dispatch({ type: "clear-budget" });
    setBudgetClearedNotice(null);
  };

  const startOver = () => {
    dispatch({ type: "reset" });
    setBudgetClearedNotice(null);
    clearGiftGuideSnapshot();
  };

  const handleOpenProduct = (productId: string) => {
    saveProductNavContext(productId, GIFT_GUIDE_PRODUCT_NAV);
    saveGiftGuideSnapshot({
      recipient,
      occasion,
      budget,
      market: bag.region,
      scrollY: typeof window !== "undefined" ? window.scrollY : 0,
      shouldRestoreScroll: true,
    });
  };

  const baseUrl = import.meta.env.BASE_URL;
  const signatureSrc = `${baseUrl}brand/signature-lora-with-heart-wine.svg`;

  return (
    <div className="gift-guide-page">
      <SiteHeader />

      <main>
        {/* 1. Editorial Opening */}
        <section className="gift-guide-opening" aria-labelledby="gift-guide-heading">
          <div className="gift-guide-narrow">
            <p className="gift-guide-eyebrow">GIFTING WITH LORA</p>
            <h1 id="gift-guide-heading" className="gift-guide-title">
              <span className="gift-guide-title-sans">For someone</span>{" "}
              <span className="gift-guide-title-serif">special.</span>
            </h1>
            <p className="gift-guide-subtitle">Even if that someone is you.</p>
          </div>
        </section>

        {/* 2. Asymmetric Editorial Split: Lora Character + Selection Experience */}
        <section className="gift-guide-experience" aria-label="Find a gift with Lora">
          <div className="gift-guide-wide">
            <div className="gift-guide-split">
              {/* Left: supplied cameo artwork + personal message */}
              <GiftGuideCharacter reaction={reaction} />

              {/* Right: Questions + Start over */}
              <div className="gift-guide-selection-col">
                <div className="gift-guide-questions">
                  {/* Question 1 */}
                  <div
                    className="gift-guide-question-group"
                    role="group"
                    aria-labelledby="gg-q1"
                    data-has-selection={recipient !== null ? "true" : "false"}
                  >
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
                  <div
                    className="gift-guide-question-group"
                    role="group"
                    aria-labelledby="gg-q2"
                    data-has-selection={occasion !== null ? "true" : "false"}
                  >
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
                  <div
                    className="gift-guide-question-group"
                    role="group"
                    aria-labelledby="gg-q3"
                    data-has-selection={budget !== null ? "true" : "false"}
                  >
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
                  {recommendation.items.length > 0 && (
                    <button
                      type="button"
                      onClick={scrollToRecommendations}
                      data-testid="button-see-my-picks"
                      className="gift-guide-see-picks"
                    >
                      <span>See my picks · {recommendation.items.length}</span>
                      <span aria-hidden="true"> ↓</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3. Recommendation Section (No repeated avatar) */}
        <section
          id="gift-guide-recs"
          ref={recsSectionRef}
          className="gift-guide-recs"
          aria-labelledby="gift-guide-recs-heading"
          data-recommendation-state={recommendation.state}
        >
          <div className="gift-guide-wide">
            <h2
              id="gift-guide-recs-heading"
              ref={recsHeadingRef}
              tabIndex={-1}
              className="gift-guide-recs-heading"
            >
              <span className="gift-guide-recs-heading-sans">Picked with</span>
              <span className="gift-guide-recs-heading-serif">love.</span>
            </h2>

            <div className="gift-guide-response-row" aria-live="polite">
              <p
                key={`${recommendationSummary.message}|${recommendationSummary.countLabel ?? ""}`}
                className="gift-guide-response-text gift-guide-message-fade"
                data-testid="gift-lora-response-message"
              >
                <span>{recommendationSummary.message}</span>
                {recommendationSummary.countLabel && (
                  <>
                    <span className="gift-guide-response-sep" aria-hidden="true">
                      {" · "}
                    </span>
                    <span
                      className="gift-guide-response-count"
                      data-testid="gift-recommendation-count"
                    >
                      {recommendationSummary.countLabel}
                    </span>
                  </>
                )}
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
                    onOpenProduct={handleOpenProduct}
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
