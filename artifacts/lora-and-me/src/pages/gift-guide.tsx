import { useEffect, useMemo, useState } from "react";
import { products, type Mood, type Product } from "@/data/products";
import { useBag } from "@/hooks/use-bag";
import { ProductCard } from "@/components/product-card";
import { SiteHeader, BagPanel } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { loraPortraits, usePrepareLoraPortraits, type LoraExpression } from "@/components/home/lora-avatar";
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

const PRODUCT_GIFT_NOTES: Record<string, string> = {
  "little-heart": "Easy to wear every day — a sweet little staple that never feels too much.",
  "pearl-drop": "Soft, dressy and effortless from afternoon plans straight to dinner.",
  "stack-trio": "Three slim bands she can wear together or split across her hands.",
  "starry-bracelet": "Delicate beside a watch and quietly thoughtful on its own.",
  "huggie-hoops": "The pair she'll reach for without thinking twice.",
  "layer-set": "Already layered for her — an instant favourite right out of the pouch.",
  "pearl-ring": "A tiny pearl detail that feels personal without needing her exact size.",
  "name-bar": "Clean, polished and made for busy weekday mornings.",
  "sparkle-studs": "A small point of light that pairs easily with everything she already owns.",
  "pearl-bracelet": "Warm gold and soft pearls — gentle, timeless and easy to gift.",
  "dome-ring": "Quietly sculpted for someone who loves one good ring over a full stack.",
  "charm-bundle": "A little extra personality when you want a gift that feels playful.",
};

function getLoraResponse(
  recipient: Recipient | null,
  occasion: Occasion | null,
  budget: BudgetId | null,
): { expression: LoraExpression; message: string } {
  if (occasion === "No occasion. Just because.") {
    return {
      expression: "delighted",
      message:
        recipient === "Myself"
          ? "Honestly, the best kind of gift. Here are the pieces I'd treat myself to on an ordinary afternoon."
          : "My favourite kind of gifting — no calendar needed. These are easy, thoughtful pieces that feel good to open on any random Tuesday.",
    };
  }
  if (recipient === "My partner" || occasion === "Anniversary") {
    return {
      expression: "wink",
      message:
        "Something warm, personal and easy to wear close. I pulled pieces with a little softness and light.",
    };
  }
  if (recipient === "My bestie" || occasion === "A little celebration") {
    return {
      expression: "laugh",
      message:
        "Fun, wearable and very her — these are the pieces I'd slip into a gift bag for my closest friend.",
    };
  }
  if (recipient === "Myself") {
    return {
      expression: "idea",
      message:
        "You already have good taste. Start with pieces you'll actually reach for all week.",
    };
  }
  if (recipient === "My family" || occasion === "A thank you") {
    return {
      expression: "welcome",
      message:
        "Timeless, comfortable and quietly refined — thoughtful pieces that feel good to wear long after the day has passed.",
    };
  }
  if (recipient || occasion || budget) {
    return {
      expression: "idea",
      message:
        "Here's a little edit based on what you picked — effortless pieces that are easy to love and easy to wear.",
    };
  }
  return {
    expression: "welcome",
    message:
      "Not sure where to start? Pick whatever feels right above, or browse a few of my favourite easy-to-gift pieces below.",
  };
}

function getDevPreviewState(): {
  recipient: Recipient | null;
  occasion: Occasion | null;
  budget: BudgetId | null;
  hoverOption: string | null;
} {
  if (!import.meta.env.DEV || typeof window === "undefined") {
    return { recipient: null, occasion: null, budget: null, hoverOption: null };
  }
  const mode = new URLSearchParams(window.location.search).get("__giftPreview");
  if (mode === "selected") {
    return {
      recipient: "My bestie",
      occasion: "No occasion. Just because.",
      budget: "under-100",
      hoverOption: "Birthday",
    };
  }
  return { recipient: null, occasion: null, budget: null, hoverOption: null };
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
  usePrepareLoraPortraits();
  const bag = useBag();
  const devPreview = useMemo(getDevPreviewState, []);

  const [recipient, setRecipient] = useState<Recipient | null>(devPreview.recipient);
  const [occasion, setOccasion] = useState<Occasion | null>(devPreview.occasion);
  const [budget, setBudget] = useState<BudgetId | null>(devPreview.budget);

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

  const loraResponse = useMemo(
    () => getLoraResponse(recipient, occasion, budget),
    [recipient, occasion, budget],
  );

  const hasSelection = recipient !== null || occasion !== null || budget !== null;

  const startOver = () => {
    setRecipient(null);
    setOccasion(null);
    setBudget(null);
  };

  const baseUrl = import.meta.env.BASE_URL;
  const introPortraitSrc = `${baseUrl}images/lora/${loraPortraits.welcome}`;
  const responsePortraitSrc = `${baseUrl}images/lora/${loraPortraits[loraResponse.expression]}`;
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

        {/* 2. Introduce Lora */}
        <section className="gift-guide-intro" aria-labelledby="gift-guide-lora-heading">
          <div className="gift-guide-narrow">
            <div className="gift-guide-intro-row">
              <img
                src={introPortraitSrc}
                alt="Lora, your virtual jewellery best friend"
                width={142}
                height={142}
                decoding="async"
                className="gift-guide-portrait-intro"
              />
              <div>
                <h2 id="gift-guide-lora-heading" className="gift-guide-intro-heading">
                  <span className="gift-guide-intro-heading-sans">Gifting with</span>
                  <span className="gift-guide-intro-heading-serif">Lora.</span>
                </h2>
                <p className="gift-guide-intro-copy">
                  <span>You bring the thought.</span>
                  <span>I&apos;ll help you find the piece.</span>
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
                        onClick={() => setRecipient((current) => (current === option ? null : option))}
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
                    const isHoverPreview = devPreview.hoverOption === option;
                    const button = (
                      <button
                        key={option}
                        type="button"
                        aria-pressed={selected}
                        data-testid={`gift-occasion-${option.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
                        onClick={() => setOccasion((current) => (current === option ? null : option))}
                        className={`gift-guide-option${isHoverPreview ? " is-preview-hover" : ""}`}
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
                        onClick={() => setBudget((current) => (current === option.id ? null : option.id))}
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
              <img
                src={responsePortraitSrc}
                alt={`Lora — ${loraResponse.expression} expression`}
                width={76}
                height={76}
                decoding="async"
                className="gift-guide-portrait-response"
              />
              <p className="gift-guide-response-text">{loraResponse.message}</p>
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
                  onClick={() => setBudget("no-preference")}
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
