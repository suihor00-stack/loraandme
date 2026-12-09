export const GIFT_RECIPIENTS = [
  "Myself",
  "My bestie",
  "My partner",
  "My family",
  "Someone else",
] as const;
export type GiftRecipient = (typeof GIFT_RECIPIENTS)[number];

export const GIFT_OCCASIONS = [
  "Birthday",
  "Anniversary",
  "A little celebration",
  "A thank you",
  "No occasion. Just because.",
] as const;
export type GiftOccasion = (typeof GIFT_OCCASIONS)[number];

export type GiftStyleTag = "everyday" | "classic" | "layered" | "playful" | "minimal" | "sculptural";

/**
 * Verified sizing requirement derived from product specifications in data/products.ts:
 * - "none": earrings, necklaces, or bracelets with standard/extender/stretch fit (no exact ring size needed)
 * - "adjustable": explicitly verified as adjustable in product specs (e.g. pearl-ring: US 5–8)
 * - "sized": requires selecting a specific size (e.g. stack-trio, dome-ring)
 */
export type GiftSizingRequirement = "none" | "adjustable" | "sized";

export interface ProductGiftMetadata {
  recipients: readonly GiftRecipient[];
  occasions: readonly GiftOccasion[];
  style: GiftStyleTag;
  sizingRequirement: GiftSizingRequirement;
  /** Eligible fallback piece for the initial default Gift Guide view. */
  defaultEdit: boolean;
  /** Short editorial note grounded in verified product attributes. */
  loraNote: string;
}

/**
 * Centrally editable gifting metadata for the Gift Guide recommendation engine.
 * Update recipient suitability, occasions, verified sizing requirements, and
 * Lora's short product notes here without touching visual components.
 */
export const GIFT_PRODUCT_METADATA: Record<string, ProductGiftMetadata> = {
  "little-heart": {
    recipients: ["Myself", "My bestie", "My partner", "Someone else"],
    occasions: ["Birthday", "A thank you", "No occasion. Just because."],
    style: "everyday",
    sizingRequirement: "none",
    defaultEdit: true,
    loraNote: "An easy everyday favourite at the collarbone.",
  },
  "pearl-drop": {
    recipients: ["My partner", "My family", "Myself"],
    occasions: ["Anniversary", "Birthday", "A little celebration"],
    style: "classic",
    sizingRequirement: "none",
    defaultEdit: false,
    loraNote: "Soft contrast that moves easily from desk to dinner.",
  },
  "stack-trio": {
    recipients: ["Myself", "My bestie"],
    occasions: ["A little celebration", "No occasion. Just because."],
    style: "layered",
    sizingRequirement: "sized",
    defaultEdit: false,
    loraNote: "Wear all three together or split across your hands.",
  },
  "starry-bracelet": {
    recipients: ["My bestie", "My family", "Someone else", "Myself"],
    occasions: ["Birthday", "A thank you", "No occasion. Just because."],
    style: "minimal",
    sizingRequirement: "none",
    defaultEdit: true,
    loraNote: "Barely-there and easy to layer beside a watch.",
  },
  "huggie-hoops": {
    recipients: ["Myself", "My bestie", "Someone else"],
    occasions: ["A little celebration", "A thank you", "No occasion. Just because."],
    style: "everyday",
    sizingRequirement: "none",
    defaultEdit: true,
    loraNote: "Something simple enough to wear again and again.",
  },
  "layer-set": {
    recipients: ["My partner", "My bestie", "Myself"],
    occasions: ["Birthday", "Anniversary", "A little celebration"],
    style: "layered",
    sizingRequirement: "none",
    defaultEdit: true,
    loraNote: "Two lengths already paired for a finished neckline.",
  },
  "pearl-ring": {
    recipients: ["Myself", "My partner"],
    occasions: ["Anniversary", "Birthday"],
    style: "classic",
    sizingRequirement: "adjustable",
    defaultEdit: false,
    loraNote: "Classic, with a quiet little pearl detail.",
  },
  "name-bar": {
    recipients: ["My family", "Someone else", "Myself"],
    occasions: ["A thank you", "A little celebration"],
    style: "minimal",
    sizingRequirement: "none",
    defaultEdit: false,
    loraNote: "Clean, unfussy lines for busy weekday mornings.",
  },
  "sparkle-studs": {
    recipients: ["My bestie", "My family", "Someone else", "Myself"],
    occasions: ["Birthday", "A thank you", "No occasion. Just because."],
    style: "minimal",
    sizingRequirement: "none",
    defaultEdit: false,
    loraNote: "Lovely for someone who enjoys the little details.",
  },
  "pearl-bracelet": {
    recipients: ["My partner", "My family", "Someone else"],
    occasions: ["Birthday", "Anniversary", "A thank you"],
    style: "classic",
    sizingRequirement: "none",
    defaultEdit: true,
    loraNote: "Warm and soft — lovely on its own or stacked.",
  },
  "dome-ring": {
    recipients: ["Myself"],
    occasions: ["A little celebration", "No occasion. Just because."],
    style: "sculptural",
    sizingRequirement: "sized",
    defaultEdit: false,
    loraNote: "A little more shape without ever feeling loud.",
  },
  "charm-bundle": {
    recipients: ["My bestie", "My partner"],
    occasions: ["Birthday", "A little celebration"],
    style: "playful",
    sizingRequirement: "none",
    defaultEdit: true,
    loraNote: "Classic, with a playful twist.",
  },
};
