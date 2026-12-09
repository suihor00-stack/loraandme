import assert from "node:assert/strict";
import { test } from "node:test";
import {
  createGiftInteraction,
  DEFAULT_GIFT_REACTION,
  getRecommendationSummary,
  GIFT_PORTRAITS,
  giftInteractionReducer,
  resolveGiftReactionFromSelections,
  resolveLoraReaction,
} from "../src/lib/gift-guide-interaction.ts";

const recipientCases = [
  ["Myself", "playful", "Treating yourself? Good. You deserve it."],
  ["My bestie", "delighted", "Ooh, for your bestie? Here's what I'd get mine."],
  ["My partner", "listening", "Something that makes them think of you."],
  ["My family", "listening", "Let's find something thoughtful they can wear often."],
  ["Someone else", "thinking", "Hmm, let's find something that feels just right."],
];

const occasionCases = [
  ["Birthday", "delighted", "Let's make their day a little more special."],
  ["Anniversary", "listening", "Something to celebrate your story."],
  ["A little celebration", "delighted", "Little wins deserve celebrating too!"],
  ["A thank you", "listening", "Sometimes a little gesture says so much."],
  ["No occasion. Just because.", "playful", "My favourite kind of gift. No reason needed."],
];

const budgetCases = [
  ["under-100", "thinking", "Thoughtful doesn't have to mean expensive."],
  ["100-200", "thinking", "Let's see what lovely little things we can find."],
  ["above-200", "listening", "Let's find something that feels extra special."],
  ["no-preference", "listening", "Let's find the right piece first."],
];

const combinedCases = [
  ["Myself", "No occasion. Just because.", "playful", "A little something for yourself, just because. I love that."],
  ["Myself", "Birthday", "delighted", "Your day, your little sparkle."],
  ["Myself", "A little celebration", "delighted", "A little treat to celebrate how far you've come."],
  ["My bestie", "No occasion. Just because.", "delighted", "The sweetest gifts are sometimes the unexpected ones."],
  ["My bestie", "Birthday", "delighted", "Ooh, let's find something that feels just like your bestie."],
  ["My bestie", "A thank you", "listening", "For the friend who's always there."],
  ["My partner", "Anniversary", "listening", "Something to celebrate your story together."],
  ["My partner", "No occasion. Just because.", "playful", "No occasion needed to remind someone they're loved."],
  ["My family", "Birthday", "delighted", "Let's make their day a little lovelier."],
  ["My family", "A thank you", "listening", "Sometimes a little gesture says everything."],
  ["My family", "No occasion. Just because.", "listening", "Something thoughtful for someone close to your heart."],
];

test("initial entry returns Listening and original greeting", () => {
  const state = createGiftInteraction();
  assert.deepEqual(resolveGiftReactionFromSelections(state, "initial"), DEFAULT_GIFT_REACTION);
});

for (const [type, cases] of [
  ["recipient", recipientCases],
  ["occasion", occasionCases],
  ["budget", budgetCases],
]) {
  for (const [value, expression, message] of cases) {
    test(`${type}: ${value} resolves to ${expression} portrait and conversational copy`, () => {
      const selected = giftInteractionReducer(createGiftInteraction(), { type, value });
      assert.equal(selected[type], value);
      assert.deepEqual(resolveGiftReactionFromSelections(selected, "exact_match"), {
        expression,
        message,
      });
      assert.match(GIFT_PORTRAITS[expression], new RegExp(`-${expression}\\.webp$`));
      const deselected = giftInteractionReducer(selected, { type, value });
      assert.deepEqual(resolveGiftReactionFromSelections(deselected, "initial"), DEFAULT_GIFT_REACTION);
    });
  }
}

for (const [recipient, occasion, expression, message] of combinedCases) {
  test(`combined: ${recipient} + ${occasion} resolves to ${expression}`, () => {
    const state = createGiftInteraction({ recipient, occasion, budget: null });
    assert.deepEqual(resolveGiftReactionFromSelections(state, "exact_match"), {
      expression,
      message,
    });
  });
}

test("unmapped recipient + occasion combination falls back deterministically to occasion", () => {
  const state = createGiftInteraction({
    recipient: "Someone else",
    occasion: "Birthday",
    budget: null,
  });
  assert.deepEqual(resolveGiftReactionFromSelections(state, "exact_match"), {
    expression: "delighted",
    message: "Let's make their day a little more special.",
  });
});

test("budget selection does not override active recipient or occasion when recommendations exist", () => {
  const withComboAndNoPref = createGiftInteraction({
    recipient: "Myself",
    occasion: "No occasion. Just because.",
    budget: "no-preference",
  });
  assert.deepEqual(resolveGiftReactionFromSelections(withComboAndNoPref, "exact_match"), {
    expression: "playful",
    message: "A little something for yourself, just because. I love that.",
  });

  const withRecipientAndBudget = createGiftInteraction({
    recipient: "My bestie",
    occasion: null,
    budget: "under-100",
  });
  assert.deepEqual(resolveGiftReactionFromSelections(withRecipientAndBudget, "exact_match"), {
    expression: "delighted",
    message: "Ooh, for your bestie? Here's what I'd get mine.",
  });
});

test("empty budget overrides with Thinking and honest message, while market_unavailable uses separate message", () => {
  const state = createGiftInteraction({
    recipient: "Myself",
    occasion: "Birthday",
    budget: "above-200",
  });
  assert.deepEqual(resolveGiftReactionFromSelections(state, "no_budget_match"), {
    expression: "thinking",
    message: "Nothing quite fits this budget just yet. Shall we try another range?",
  });

  const unavailable = resolveLoraReaction({
    recipient: "myself",
    occasion: "birthday",
    budget: null,
    resultStatus: "market_unavailable",
    marketDisplayName: "International",
  });
  assert.equal(unavailable.expression, "thinking");
  assert.match(unavailable.message, /International/);
  assert.doesNotMatch(unavailable.message, /budget/i);
});

test("deselecting an option recalculates from remaining selections cleanly", () => {
  let state = createGiftInteraction({
    recipient: "Myself",
    occasion: "No occasion. Just because.",
    budget: "under-100",
  });
  assert.equal(
    resolveGiftReactionFromSelections(state, "exact_match").message,
    "A little something for yourself, just because. I love that.",
  );

  state = giftInteractionReducer(state, { type: "occasion", value: "No occasion. Just because." });
  assert.equal(
    resolveGiftReactionFromSelections(state, "exact_match").message,
    "Treating yourself? Good. You deserve it.",
  );

  state = giftInteractionReducer(state, { type: "recipient", value: "Myself" });
  assert.equal(
    resolveGiftReactionFromSelections(state, "exact_match").message,
    "Thoughtful doesn't have to mean expensive.",
  );
});

test("reset clears all filters and restores Listening greeting", () => {
  const state = createGiftInteraction({
    recipient: "My bestie",
    occasion: "Birthday",
    budget: "100-200",
  });
  const reset = giftInteractionReducer(state, { type: "reset" });
  assert.deepEqual(reset, { recipient: null, occasion: null, budget: null });
  assert.deepEqual(resolveGiftReactionFromSelections(reset, "initial"), DEFAULT_GIFT_REACTION);
});

test("recommendation continuity summary covers initial, plural, singular, alternatives, and empty states", () => {
  assert.deepEqual(
    getRecommendationSummary({ state: "initial", count: 6, fallbackMessage: "" }),
    { message: "A few of my favourites to get you started.", countLabel: "6 pieces" },
  );
  assert.deepEqual(
    getRecommendationSummary({ state: "exact_match", count: 6, fallbackMessage: "" }),
    { message: "Here's what I'd pick for you.", countLabel: "6 pieces" },
  );
  assert.deepEqual(
    getRecommendationSummary({ state: "exact_match", count: 1, fallbackMessage: "" }),
    { message: "One little piece I think you might love.", countLabel: "1 piece" },
  );
  assert.deepEqual(
    getRecommendationSummary({ state: "general_alternatives", count: 4, fallbackMessage: "" }),
    { message: "Here are a few other lovely pieces within your budget.", countLabel: "4 pieces" },
  );
  assert.deepEqual(
    getRecommendationSummary({ state: "no_budget_match", count: 0, fallbackMessage: "" }),
    {
      message: "Nothing quite fits this budget just yet. Shall we try another range?",
      countLabel: null,
    },
  );
  assert.deepEqual(
    getRecommendationSummary({
      state: "market_unavailable",
      count: 0,
      fallbackMessage: "International pricing and availability aren't confirmed just yet.",
    }),
    {
      message: "International pricing and availability aren't confirmed just yet.",
      countLabel: null,
    },
  );
});
