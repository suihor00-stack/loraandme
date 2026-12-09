import assert from "node:assert/strict";
import { test } from "node:test";
import {
  createGiftInteraction,
  DEFAULT_GIFT_REACTION,
  getGiftReaction,
  giftInteractionReducer,
  GIFT_PORTRAITS,
} from "../src/lib/gift-guide-interaction.ts";

const recipientCases = [
  ["Myself", "playful", "Something just for you? I love that."],
  ["My bestie", "delighted", "The best gifts are the ones that say ‘this is so you’."],
  ["My partner", "listening", "Something to remind them of you."],
  ["My family", "listening", "Sometimes a small gesture says so much."],
  ["Someone else", "thinking", "Let's find something that feels just right."],
];
const occasionCases = [
  ["Birthday", "delighted", "Let's make their day a little more special."],
  ["Anniversary", "listening", "Something to celebrate your story."],
  ["A little celebration", "delighted", "Little wins deserve celebrating too!"],
  ["A thank you", "listening", "A thoughtful little way to say it."],
  ["No occasion. Just because.", "playful", "My favourite kind of gift. No reason needed."],
];
const budgetCases = [
  ["under-100", "thinking", "Thoughtful doesn't have to mean expensive."],
  ["100-200", "thinking", "Let's see what lovely little things we can find."],
  ["above-200", "thinking", "Let's find something that feels extra special."],
  ["no-preference", "listening", "Let's find the right piece first."],
];

for (const [type, cases] of [["recipient", recipientCases], ["occasion", occasionCases], ["budget", budgetCases]]) {
  for (const [value, expression, message] of cases) {
    test(`${type}: ${value} maps to real ${expression} portrait and exact speech`, () => {
      const selected = giftInteractionReducer(createGiftInteraction(), { type, value });
      assert.equal(selected[type], value);
      assert.deepEqual(getGiftReaction(selected), { expression, message });
      assert.match(GIFT_PORTRAITS[expression], new RegExp(`-${expression}\\.webp$`));
      assert.deepEqual(getGiftReaction(giftInteractionReducer(selected, { type, value })), DEFAULT_GIFT_REACTION);
    });
  }
}

test("deselection restores real chronology rather than fixed question priority", () => {
  let state = createGiftInteraction();
  for (const action of [
    { type: "occasion", value: "Anniversary" },
    { type: "budget", value: "under-100" },
    { type: "recipient", value: "Myself" },
  ]) state = giftInteractionReducer(state, action);
  assert.equal(getGiftReaction(state).expression, "playful");
  state = giftInteractionReducer(state, { type: "recipient", value: "Myself" });
  assert.equal(getGiftReaction(state).message, budgetCases[0][2]);
  state = giftInteractionReducer(state, { type: "budget", value: "under-100" });
  assert.equal(getGiftReaction(state).message, occasionCases[1][2]);
});

test("replacing an older choice makes that question the latest active choice", () => {
  let state = createGiftInteraction();
  state = giftInteractionReducer(state, { type: "recipient", value: "Myself" });
  state = giftInteractionReducer(state, { type: "occasion", value: "Birthday" });
  state = giftInteractionReducer(state, { type: "recipient", value: "Someone else" });
  assert.equal(getGiftReaction(state).expression, "thinking");
  state = giftInteractionReducer(state, { type: "recipient", value: "Someone else" });
  assert.equal(getGiftReaction(state).expression, "delighted");
});

test("empty budget override is temporary and never replaces choice history", () => {
  let state = giftInteractionReducer(createGiftInteraction(), { type: "recipient", value: "Myself" });
  state = giftInteractionReducer(state, { type: "budget", value: "above-200" });
  state = giftInteractionReducer(state, { type: "occasion", value: "Birthday" });
  assert.deepEqual(getGiftReaction(state, true), {
    expression: "thinking",
    message: "Nothing quite fits this budget just yet. Shall we try another range?",
  });
  state = giftInteractionReducer(state, { type: "clear-budget" });
  assert.equal(state.budget, null);
  assert.equal(getGiftReaction(state).expression, "delighted");
});

test("reset clears all filters and history", () => {
  const state = createGiftInteraction(
    { recipient: "My bestie", occasion: "Birthday", budget: "100-200" },
    "budget",
  );
  const reset = giftInteractionReducer(state, { type: "reset" });
  assert.deepEqual(reset, { recipient: null, occasion: null, budget: null, history: [] });
  assert.deepEqual(getGiftReaction(reset), DEFAULT_GIFT_REACTION);
});
