import type { GiftBudgetId } from "../config/markets";
import type { GiftOccasion, GiftRecipient } from "../config/gift-guide-metadata";
import type { GiftRecommendationState } from "./gift-recommendations";

export const GIFT_PORTRAITS = {
  listening: "lora-gift-01-listening.webp",
  thinking: "lora-gift-02-thinking.webp",
  delighted: "lora-gift-03-delighted.webp",
  playful: "lora-gift-04-playful.webp",
} as const;

export type GiftExpression = keyof typeof GIFT_PORTRAITS;
export type GiftReaction = { expression: GiftExpression; message: string };

export type RecipientId = "myself" | "bestie" | "partner" | "family" | "someone-else";
export type OccasionId = "birthday" | "anniversary" | "celebration" | "thank-you" | "just-because";

export const RECIPIENT_ID_MAP: Record<GiftRecipient, RecipientId> = {
  Myself: "myself",
  "My bestie": "bestie",
  "My partner": "partner",
  "My family": "family",
  "Someone else": "someone-else",
};

export const OCCASION_ID_MAP: Record<GiftOccasion, OccasionId> = {
  Birthday: "birthday",
  Anniversary: "anniversary",
  "A little celebration": "celebration",
  "A thank you": "thank-you",
  "No occasion. Just because.": "just-because",
};

export type GiftSelections = {
  recipient: GiftRecipient | null;
  occasion: GiftOccasion | null;
  budget: GiftBudgetId | null;
};

type GiftInteractionAction =
  | { type: "recipient"; value: GiftRecipient }
  | { type: "occasion"; value: GiftOccasion }
  | { type: "budget"; value: GiftBudgetId }
  | { type: "clear-budget" }
  | { type: "reset" };

export const DEFAULT_GIFT_REACTION: GiftReaction = {
  expression: "listening",
  message: "You bring the thought. I'll help you find the piece.",
};

const COMBINED_REACTIONS: Partial<Record<`${RecipientId}:${OccasionId}`, GiftReaction>> = {
  "myself:just-because": {
    expression: "playful",
    message: "A little something for yourself, just because. I love that.",
  },
  "myself:birthday": {
    expression: "delighted",
    message: "Your day, your little sparkle.",
  },
  "myself:celebration": {
    expression: "delighted",
    message: "A little treat to celebrate how far you've come.",
  },
  "bestie:just-because": {
    expression: "delighted",
    message: "The sweetest gifts are sometimes the unexpected ones.",
  },
  "bestie:birthday": {
    expression: "delighted",
    message: "Ooh, let's find something that feels just like your bestie.",
  },
  "bestie:thank-you": {
    expression: "listening",
    message: "For the friend who's always there.",
  },
  "partner:anniversary": {
    expression: "listening",
    message: "Something to celebrate your story together.",
  },
  "partner:just-because": {
    expression: "playful",
    message: "No occasion needed to remind someone they're loved.",
  },
  "family:birthday": {
    expression: "delighted",
    message: "Let's make their day a little lovelier.",
  },
  "family:thank-you": {
    expression: "listening",
    message: "Sometimes a little gesture says everything.",
  },
  "family:just-because": {
    expression: "listening",
    message: "Something thoughtful for someone close to your heart.",
  },
};

const RECIPIENT_REACTIONS: Record<RecipientId, GiftReaction> = {
  myself: { expression: "playful", message: "Treating yourself? Good. You deserve it." },
  bestie: { expression: "delighted", message: "Ooh, for your bestie? Here's what I'd get mine." },
  partner: { expression: "listening", message: "Something that makes them think of you." },
  family: { expression: "listening", message: "Let's find something thoughtful they can wear often." },
  "someone-else": { expression: "thinking", message: "Hmm, let's find something that feels just right." },
};

const OCCASION_REACTIONS: Record<OccasionId, GiftReaction> = {
  birthday: { expression: "delighted", message: "Let's make their day a little more special." },
  anniversary: { expression: "listening", message: "Something to celebrate your story." },
  celebration: { expression: "delighted", message: "Little wins deserve celebrating too!" },
  "thank-you": { expression: "listening", message: "Sometimes a little gesture says so much." },
  "just-because": { expression: "playful", message: "My favourite kind of gift. No reason needed." },
};

const BUDGET_REACTIONS: Record<GiftBudgetId, GiftReaction> = {
  "under-100": { expression: "thinking", message: "Thoughtful doesn't have to mean expensive." },
  "100-200": { expression: "thinking", message: "Let's see what lovely little things we can find." },
  "above-200": { expression: "listening", message: "Let's find something that feels extra special." },
  "no-preference": { expression: "listening", message: "Let's find the right piece first." },
};

export function createGiftInteraction(
  selections: GiftSelections = { recipient: null, occasion: null, budget: null },
): GiftSelections {
  return {
    recipient: selections.recipient,
    occasion: selections.occasion,
    budget: selections.budget,
  };
}

export function giftInteractionReducer(
  state: GiftSelections,
  action: GiftInteractionAction,
): GiftSelections {
  if (action.type === "reset") return createGiftInteraction();
  if (action.type === "clear-budget") {
    return { ...state, budget: null };
  }
  const kind = action.type;
  const value = state[kind] === action.value ? null : action.value;
  return { ...state, [kind]: value };
}

export interface ResolveLoraReactionInput {
  recipient: RecipientId | null;
  occasion: OccasionId | null;
  budget: GiftBudgetId | null;
  resultStatus: GiftRecommendationState;
  marketDisplayName?: string;
}

export function resolveLoraReaction({
  recipient,
  occasion,
  budget,
  resultStatus,
  marketDisplayName,
}: ResolveLoraReactionInput): GiftReaction {
  // 1. Verified empty recommendation state
  if (resultStatus === "market_unavailable") {
    return {
      expression: "thinking",
      message: marketDisplayName
        ? `Pieces for ${marketDisplayName} aren't confirmed just yet. Try Malaysia or Singapore to browse.`
        : "Pieces for this region aren't confirmed just yet. Try Malaysia or Singapore to browse.",
    };
  }
  if (resultStatus === "no_budget_match") {
    return {
      expression: "thinking",
      message: "Nothing quite fits this budget just yet. Shall we try another range?",
    };
  }

  // 2. Recipient and occasion combination
  if (recipient && occasion) {
    const combined = COMBINED_REACTIONS[`${recipient}:${occasion}`];
    if (combined) return combined;
  }

  // 3. Occasion-only selection (or fallback when combo has no explicit message)
  if (occasion) {
    return OCCASION_REACTIONS[occasion];
  }

  // 4. Recipient-only selection
  if (recipient) {
    return RECIPIENT_REACTIONS[recipient];
  }

  // 5. Budget-only selection (does not override active recipient/occasion when results exist)
  if (budget) {
    return BUDGET_REACTIONS[budget];
  }

  // 6. Default greeting
  return DEFAULT_GIFT_REACTION;
}

export function resolveGiftReactionFromSelections(
  selections: GiftSelections,
  resultStatus: GiftRecommendationState,
  marketDisplayName?: string,
): GiftReaction {
  return resolveLoraReaction({
    recipient: selections.recipient ? RECIPIENT_ID_MAP[selections.recipient] : null,
    occasion: selections.occasion ? OCCASION_ID_MAP[selections.occasion] : null,
    budget: selections.budget,
    resultStatus,
    marketDisplayName,
  });
}

export interface RecommendationSummary {
  message: string;
  countLabel: string | null;
}

export function getRecommendationSummary({
  state,
  count,
  fallbackMessage,
}: {
  state: GiftRecommendationState;
  count: number;
  fallbackMessage: string;
}): RecommendationSummary {
  if (count === 0) {
    if (state === "no_budget_match") {
      return {
        message: "Nothing quite fits this budget just yet. Shall we try another range?",
        countLabel: null,
      };
    }
    return {
      message: fallbackMessage,
      countLabel: null,
    };
  }

  const countLabel = `${count} ${count === 1 ? "piece" : "pieces"}`;

  if (state === "initial") {
    return {
      message: "A few of my favourites to get you started.",
      countLabel,
    };
  }

  if (state === "general_alternatives") {
    return {
      message: "Here are a few other lovely pieces within your budget.",
      countLabel,
    };
  }

  if (count === 1) {
    return {
      message: "One little piece I think you might love.",
      countLabel,
    };
  }

  return {
    message: "Here's what I'd pick for you.",
    countLabel,
  };
}
