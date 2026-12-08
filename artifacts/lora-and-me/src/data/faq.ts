export interface FaqRelatedLink {
  label: string;
  href: string;
}

export interface FaqItem {
  id: string;
  question: string;
  /**
   * Flip to `true` only once the customer-facing `answer` has been verified
   * against confirmed product specifications or business policies.
   * Unapproved items stay hidden in production builds.
   */
  approved: boolean;
  /** Verified customer-facing answer shown when `approved` is true. */
  answer: string;
  /** Editable development-preview draft (never published in production). */
  draftPlaceholder: string;
  relatedLink?: FaqRelatedLink;
}

export interface FaqCategory {
  id: string;
  title: string;
  items: FaqItem[];
}

export interface VisibleFaqItem {
  id: string;
  question: string;
  answer: string;
  isDraft: boolean;
  relatedLink?: FaqRelatedLink;
}

export interface VisibleFaqCategory {
  id: string;
  title: string;
  items: VisibleFaqItem[];
}

export const FAQ_COPY = {
  eyebrow: "GOOD TO KNOW",
  headingLead: "A little more",
  headingAccent: "clarity.",
  supporting: "A few things you might want to know.",
  contactHeading: "Still curious?",
  contactSupporting: "I'm just a message away.",
  seoTitle: "FAQs | Lora & Me",
  seoDescription:
    "Everything you need to know about Lora & Me jewellery, everyday wear, care, sizing, delivery and returns.",
  defaultOpenCategoryId: "about-the-pieces",
} as const;

export const faqCategories: FaqCategory[] = [
  {
    id: "about-the-pieces",
    title: "About the pieces",
    items: [
      {
        id: "materials",
        question: "What is your jewellery made of?",
        approved: false,
        answer: "",
        draftPlaceholder:
          "Draft — confirm exact base metals, plating, and finishes for each collection before launch so every material note stays honest and accurate.",
      },
      {
        id: "tarnish-or-fade",
        question: "Will my jewellery tarnish or fade?",
        approved: false,
        answer: "",
        draftPlaceholder:
          "Draft — add verified wear expectations and how pieces hold up over time once supplier testing and material details are confirmed.",
      },
      {
        id: "shower-or-gym",
        question: "Can I wear it in the shower or to the gym?",
        approved: false,
        answer: "",
        draftPlaceholder:
          "Draft — confirm whether pieces are water-resistant or best removed before showering, swimming, or working out.",
      },
      {
        id: "sensitive-skin",
        question: "Is your jewellery suitable for sensitive skin?",
        approved: false,
        answer: "",
        draftPlaceholder:
          "Draft — add confirmed skin-sensitivity and metal-content guidance once supplier certificates are verified.",
      },
      {
        id: "care",
        question: "How do I care for my jewellery?",
        approved: false,
        answer: "",
        draftPlaceholder:
          "Draft — share simple everyday cleaning and storage tips tailored to the confirmed materials before launch.",
        relatedLink: {
          label: "Read our care guide",
          href: "/care-guide",
        },
      },
    ],
  },
  {
    id: "finding-your-fit",
    title: "Finding your fit",
    items: [
      {
        id: "find-size",
        question: "How do I find my size?",
        approved: false,
        answer: "",
        draftPlaceholder:
          "Draft — add confirmed ring, necklace, and bracelet measurement guidance once the final sizing chart is ready.",
        relatedLink: {
          label: "Find your size",
          href: "/size-guide",
        },
      },
      {
        id: "doesnt-fit",
        question: "What if my jewellery doesn't fit?",
        approved: false,
        answer: "",
        draftPlaceholder:
          "Draft — confirm size-exchange options and any conditions before launch so customers know what to expect.",
      },
    ],
  },
  {
    id: "orders-delivery",
    title: "Orders & delivery",
    items: [
      {
        id: "where-we-ship",
        question: "Where do you ship to?",
        approved: false,
        answer: "",
        draftPlaceholder:
          "Draft — confirm launch delivery regions (such as Malaysia and Singapore) and any excluded areas before going live.",
      },
      {
        id: "shipping-cost-time",
        question: "How much is shipping and how long does it take?",
        approved: false,
        answer: "",
        draftPlaceholder:
          "Draft — add confirmed shipping rates, free-shipping thresholds (if any), and estimated delivery timeframes once courier partners are finalised.",
        relatedLink: {
          label: "View shipping details",
          href: "/shipping-delivery",
        },
      },
      {
        id: "payment-methods",
        question: "What payment methods do you accept?",
        approved: false,
        answer: "",
        draftPlaceholder:
          "Draft — list only the confirmed payment methods once checkout is connected and verified for launch.",
      },
      {
        id: "change-or-cancel",
        question: "Can I change or cancel my order?",
        approved: false,
        answer: "",
        draftPlaceholder:
          "Draft — confirm the cut-off window and steps for updating or cancelling an order before dispatch.",
      },
    ],
  },
  {
    id: "returns-aftercare",
    title: "Returns & aftercare",
    items: [
      {
        id: "returns-exchanges",
        question: "Can I return or exchange my jewellery?",
        approved: false,
        answer: "",
        draftPlaceholder:
          "Draft — add confirmed return eligibility, hygiene exclusions (such as earrings), and return windows once the policy is finalised.",
        relatedLink: {
          label: "Read our returns policy",
          href: "/returns-exchanges",
        },
      },
      {
        id: "arrives-damaged",
        question: "What if my piece arrives damaged?",
        approved: false,
        answer: "",
        draftPlaceholder:
          "Draft — confirm the timeframe and steps for reporting a damaged or incorrect item so we can make it right quickly.",
      },
      {
        id: "warranty",
        question: "Do your pieces come with a warranty?",
        approved: false,
        answer: "",
        draftPlaceholder:
          "Draft — confirm whether a warranty or aftercare guarantee is offered, along with its duration and coverage, before launch.",
      },
    ],
  },
];

export function isFaqContentComplete(): boolean {
  return faqCategories.every((category) =>
    category.items.every((item) => item.approved && item.answer.trim().length > 0),
  );
}

export function getVisibleFaqCategories(
  includeDrafts: boolean = import.meta.env.DEV,
): VisibleFaqCategory[] {
  return faqCategories
    .map((category) => {
      const items: VisibleFaqItem[] = category.items
        .filter((item) => (item.approved && item.answer.trim().length > 0) || includeDrafts)
        .map((item) => {
          const published = item.approved && item.answer.trim().length > 0;
          return {
            id: item.id,
            question: item.question,
            answer: published ? item.answer : item.draftPlaceholder,
            isDraft: !published,
            relatedLink: item.relatedLink,
          };
        });

      return {
        id: category.id,
        title: category.title,
        items,
      };
    })
    .filter((category) => category.items.length > 0);
}
