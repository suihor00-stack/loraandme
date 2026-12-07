type FooterPageInfo = { title: string; description: string; shopCategory?: string };

export const footerPages: Record<string, FooterPageInfo> = {
  contact: {
    title: "Say hello",
    description: "I'm just a message away. If you have a question about a piece, need a little sizing advice, or can't decide, I'd love to help.",
  },
  "new-in": {
    title: "New in",
    description: "A space for the newest pieces. This edit will be added before launch; for now, you can explore the current collection.",
  },
  necklaces: {
    title: "Necklaces",
    description: "The necklace edit will live here. You can already browse necklaces in the current collection.",
    shopCategory: "necklaces",
  },
  earrings: {
    title: "Earrings",
    description: "The earring edit will live here. You can already browse earrings in the current collection.",
    shopCategory: "earrings",
  },
  rings: {
    title: "Rings",
    description: "The ring edit will live here. You can already browse rings in the current collection.",
    shopCategory: "rings",
  },
  bracelets: {
    title: "Bracelets",
    description: "The bracelet edit will live here. You can already browse bracelets in the current collection.",
    shopCategory: "bracelets",
  },
  "shipping-delivery": {
    title: "Shipping & delivery",
    description: "Confirmed delivery areas, rates and estimated delivery times will be published here before launch. Message me if you have a question in the meantime.",
  },
  "returns-exchanges": {
    title: "Returns & exchanges",
    description: "The confirmed returns and exchanges policy will be published here before launch. No final policy is available yet.",
  },
  "size-guide": {
    title: "Size guide",
    description: "Verified measurements and sizing advice will be added here before launch. If you are unsure about a piece, message me.",
  },
  "care-guide": {
    title: "Care guide",
    description: "Care instructions, verified against the materials of each piece, will be added here before launch.",
  },
  faq: {
    title: "FAQ",
    description: "The full answers are on their way. This is still a shopping preview: checkout is not live, and product details and policies are not final. For other questions, message me.",
  },
  "privacy-policy": {
    title: "Privacy policy",
    description: "The privacy policy will be published here before launch. This placeholder is not a final privacy notice.",
  },
  terms: {
    title: "Terms",
    description: "The terms of use and sale will be published here before launch. This placeholder is not a final set of terms.",
  },
  "shopee-store": {
    title: "Shopee store",
    description: "The approved Shopee store link will be added here. There is no connected store link in this preview.",
  },
  tiktok: {
    title: "TikTok",
    description: "The approved TikTok profile link will be added here.",
  },
};
