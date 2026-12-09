import type { GiftBudgetId } from "../config/markets";
import type { GiftOccasion, GiftRecipient } from "../config/gift-guide-metadata";

export const GIFT_PORTRAITS = {
  listening: "lora-gift-01-listening.webp",
  thinking: "lora-gift-02-thinking.webp",
  delighted: "lora-gift-03-delighted.webp",
  playful: "lora-gift-04-playful.webp",
} as const;

export type GiftExpression = keyof typeof GIFT_PORTRAITS;
export type GiftReaction = { expression: GiftExpression; message: string };
export type InteractionKind = "recipient" | "occasion" | "budget";
export type GiftSelections = {
  recipient: GiftRecipient | null;
  occasion: GiftOccasion | null;
  budget: GiftBudgetId | null;
};
export type GiftInteraction = GiftSelections & { history: InteractionKind[] };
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

const RECIPIENT_REACTIONS: Record<GiftRecipient, GiftReaction> = {
  Myself: { expression: "playful", message: "Something just for you? I love that." },
  "My bestie": { expression: "delighted", message: "The best gifts are the ones that say ‘this is so you’." },
  "My partner": { expression: "listening", message: "Something to remind them of you." },
  "My family": { expression: "listening", message: "Sometimes a small gesture says so much." },
  "Someone else": { expression: "thinking", message: "Let's find something that feels just right." },
};

const OCCASION_REACTIONS: Record<GiftOccasion, GiftReaction> = {
  Birthday: { expression: "delighted", message: "Let's make their day a little more special." },
  Anniversary: { expression: "listening", message: "Something to celebrate your story." },
  "A little celebration": { expression: "delighted", message: "Little wins deserve celebrating too!" },
  "A thank you": { expression: "listening", message: "A thoughtful little way to say it." },
  "No occasion. Just because.": { expression: "playful", message: "My favourite kind of gift. No reason needed." },
};

const BUDGET_REACTIONS: Record<GiftBudgetId, GiftReaction> = {
  "under-100": { expression: "thinking", message: "Thoughtful doesn't have to mean expensive." },
  "100-200": { expression: "thinking", message: "Let's see what lovely little things we can find." },
  "above-200": { expression: "thinking", message: "Let's find something that feels extra special." },
  "no-preference": { expression: "listening", message: "Let's find the right piece first." },
};

export function createGiftInteraction(
  selections: GiftSelections = { recipient: null, occasion: null, budget: null },
  lastInteraction: InteractionKind | null = null,
): GiftInteraction {
  const history = (["recipient", "occasion", "budget"] as const)
    .filter((kind) => selections[kind] !== null && kind !== lastInteraction);
  if (lastInteraction && selections[lastInteraction] !== null) history.push(lastInteraction);
  return { ...selections, history };
}

export function giftInteractionReducer(state: GiftInteraction, action: GiftInteractionAction): GiftInteraction {
  if (action.type === "reset") return createGiftInteraction();
  if (action.type === "clear-budget") {
    return { ...state, budget: null, history: state.history.filter((kind) => kind !== "budget") };
  }
  const kind = action.type;
  const value = state[kind] === action.value ? null : action.value;
  const history = state.history.filter((entry) => entry !== kind);
  if (value !== null) history.push(kind);
  return { ...state, [kind]: value, history };
}

export function getGiftReaction(state: GiftInteraction, noBudgetMatch = false): GiftReaction {
  if (noBudgetMatch) {
    return {
      expression: "thinking",
      message: "Nothing quite fits this budget just yet. Shall we try another range?",
    };
  }
  const kind = state.history.at(-1);
  if (kind === "recipient" && state.recipient) return RECIPIENT_REACTIONS[state.recipient];
  if (kind === "occasion" && state.occasion) return OCCASION_REACTIONS[state.occasion];
  if (kind === "budget" && state.budget) return BUDGET_REACTIONS[state.budget];
  return DEFAULT_GIFT_REACTION;
}
