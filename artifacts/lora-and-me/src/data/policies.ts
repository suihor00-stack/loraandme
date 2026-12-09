/**
 * Lora & Me — Central Shipping & Returns Policy Data & Draft Configuration
 *
 * Single source of truth used by both the right-side policy drawers and the
 * standalone /shipping-delivery and /returns-exchanges pages.
 *
 * Unconfirmed rates, transit times, and proposed operational rules are kept
 * centrally editable here and marked as draft/unpublished until confirmed.
 */

export type PolicyKind = "shipping" | "returns";
export type ShippingRegionTab = "MY" | "SG";

export interface PolicyAccordionItem {
  id: string;
  question: string;
  paragraphs?: string[];
  bullets?: string[];
}

export interface PolicyProcessStep {
  number: string;
  title: string;
  description: string;
}

export interface PolicyRateRow {
  id: string;
  label: string;
  sublabel?: string;
  value: string;
  confirmed: boolean;
}

/**
 * Centrally editable operational configuration.
 * Flip `confirmed` / `published` only after final business sign-off.
 */
export const POLICY_CONFIG = {
  shipping: {
    processingTime: {
      confirmed: true,
      statement: "Packed and dispatched within 1–2 business days.",
      supporting: "Delivery time is additional.",
    },
    regions: {
      MY: {
        label: "Malaysia",
        rows: [
          {
            id: "west-my",
            label: "West Malaysia",
            value: "RM8 per order",
            confirmed: true,
          },
          {
            id: "east-my",
            label: "East Malaysia",
            sublabel: "Sabah, Sarawak & Labuan",
            value: "Rate pending confirmation",
            confirmed: false,
          },
          {
            id: "my-transit",
            label: "Delivery transit time",
            value: "Pending confirmation",
            confirmed: false,
          },
        ] as PolicyRateRow[],
      },
      SG: {
        label: "Singapore",
        rows: [
          {
            id: "sg-rate",
            label: "Standard delivery",
            value: "Shipping rate pending confirmation",
            confirmed: false,
          },
          {
            id: "sg-transit",
            label: "Delivery transit time",
            value: "Pending confirmation",
            confirmed: false,
          },
        ] as PolicyRateRow[],
      },
    },
  },
  returns: {
    returnWindowDays: 14,
    /**
     * Proposed operational rules retained in draft configuration until
     * Phase 02 redemption system and operational rules are confirmed.
     * Never surfaced as live or guaranteed customer functionality while `published: false`.
     */
    draftOperationalRules: {
      storeCredit: {
        published: false,
        noMinimumSpend: true,
        redeemableInOriginalCurrencyOnly: true,
        nonTransferable: true,
        allowPartialBalanceAcrossMultiplePurchases: true,
        allowTopUpPaymentIfExceedsBalance: true,
        excludeOriginalShipping: true,
        newShippingPayableSeparately: true,
      },
      lowerPricedReplacementStoreCreditRemainder: {
        published: false,
        note: "Proposed: issue remaining eligible value as store credit when a replacement costs less.",
      },
      postApprovalDispatchDeadline: {
        published: false,
        days: 7,
        note: "Proposed: 7-day return dispatch deadline after approval (unpublished until confirmed).",
      },
    },
  },
} as const;

export function hasPendingPolicyDetails(kind: PolicyKind): boolean {
  if (kind === "shipping") {
    const allRows = [
      ...POLICY_CONFIG.shipping.regions.MY.rows,
      ...POLICY_CONFIG.shipping.regions.SG.rows,
    ];
    return allRows.some((row) => !row.confirmed);
  }
  const draft = POLICY_CONFIG.returns.draftOperationalRules;
  return (
    !draft.storeCredit.published ||
    !draft.lowerPricedReplacementStoreCreditRemainder.published ||
    !draft.postApprovalDispatchDeadline.published
  );
}

export const SHIPPING_POLICY_COPY = {
  eyebrow: "SHIPPING & DELIVERY",
  headingLead: "On its way",
  headingAccent: "to you.",
  subtitle: "From my drawer to your doorstep.",
  seoTitle: "Shipping & Delivery | Lora & Me",
  seoDescription:
    "Delivery destinations, shipping rates, order processing times, tracking and customs guidance for Lora & Me orders in Malaysia and Singapore.",
  closingHeading: "Need a little help?",
  closingSupporting: "I'm just a message away.",
  accordions: [
    {
      id: "where-we-deliver",
      question: "Where we deliver",
      paragraphs: [
        "All orders are packed and dispatched from Malaysia. Our planned delivery destinations include West Malaysia, East Malaysia and Singapore. Delivery to other countries is not available at this time.",
      ],
    },
    {
      id: "when-dispatched",
      question: "When will my order be dispatched?",
      paragraphs: [
        "Orders are usually prepared and dispatched within 1–2 business days after payment has been confirmed. During festive seasons or promotional periods, processing may take a little longer.",
      ],
    },
    {
      id: "track-order",
      question: "How do I track my order?",
      paragraphs: [
        "Once your order has been dispatched, you'll receive your shipment details and tracking information. You can follow your parcel through the courier's tracking service.",
      ],
    },
    {
      id: "change-address",
      question: "Can I change my delivery address?",
      paragraphs: [
        "Please get in touch as soon as possible. We'll do our best to update your delivery details before dispatch. Once your parcel has been handed over to the courier, changes may no longer be possible.",
      ],
    },
    {
      id: "duties-taxes",
      question: "Duties, taxes & customs",
      paragraphs: [
        "Orders delivered to Singapore may be subject to applicable import taxes or customs-related charges. Charges collected by Lora & Me will be disclosed before payment. Additional charges may depend on the shipping arrangement and destination regulations.",
      ],
    },
    {
      id: "missing-parcel",
      question: "What if my parcel hasn't arrived?",
      paragraphs: [
        "If your parcel is delayed, missing or marked as delivered but hasn't reached you, please get in touch with your order number. We'll help investigate the issue and arrange an appropriate resolution.",
      ],
    },
  ] as PolicyAccordionItem[],
} as const;

export const RETURNS_POLICY_COPY = {
  eyebrow: "RETURNS & EXCHANGES",
  headingLead: "Let's make",
  headingAccent: "it right.",
  subtitle: "Sometimes things don't quite work out, and that's okay.",
  seoTitle: "Returns & Exchanges | Lora & Me",
  seoDescription:
    "14-day return and exchange eligibility, earring hygiene policy, store credit terms and faulty item remedies for Lora & Me.",
  highlightNumber: "14",
  highlightUnit: "days.",
  highlightSupporting:
    "To request an eligible return or exchange after receiving your order.",
  options: [
    {
      id: "exchange",
      title: "Exchange",
      description: "Find another piece that feels more like you.",
    },
    {
      id: "store-credit",
      title: "Store credit",
      description: "Save it for something lovely another day.",
    },
  ],
  changeOfMindNotice:
    "Eligible change-of-mind returns are accepted for exchange or store credit. Refunds to the original payment method are not offered for change-of-mind returns, except where required by applicable law.",
  accordions: [
    {
      id: "eligibility",
      question: "Is my piece eligible?",
      bullets: [
        "Requests must be submitted within 14 calendar days of receiving the order.",
        "Jewellery must be unworn, unused and in its original condition.",
        "Original packaging and accompanying items should be returned.",
        "A valid order number or proof of purchase is required.",
        "Each original purchase item is eligible for one voluntary exchange or return for store credit.",
        "Eligibility is subject to inspection upon receipt.",
      ],
    },
    {
      id: "earrings-hygiene",
      question: "Earrings & hygiene",
      paragraphs: [
        "For hygiene reasons, earrings are eligible for voluntary returns and exchanges only if their original hygiene seal remains intact. This restriction does not affect your statutory rights regarding faulty, damaged or incorrectly supplied items.",
      ],
    },
    {
      id: "store-credit",
      question: "How does store credit work?",
      paragraphs: [
        "Store credit is issued for the actual amount paid for an eligible returned item, after applicable discounts.",
      ],
      bullets: [
        "Valid for 12 months from issuance.",
        "Can be combined with eligible promotional discount codes.",
        "Cannot be exchanged for cash except where required by law.",
      ],
    },
    {
      id: "sale-items",
      question: "Can I exchange a sale item?",
      paragraphs: [
        "Regular discounted items remain eligible for voluntary returns and exchanges if they meet the return conditions. Items clearly marked Final Sale at the time of purchase are excluded from voluntary returns and exchanges. This does not affect your statutory consumer rights.",
      ],
    },
    {
      id: "shipping-costs",
      question: "Who covers shipping costs?",
      paragraphs: [
        "For voluntary returns and exchanges, including change-of-mind and size exchanges, customers are responsible for return shipping and replacement shipping costs. Original shipping charges are non-refundable for voluntary returns.",
        "If a replacement piece costs more than the original item, you may pay the price difference.",
      ],
    },
    {
      id: "faulty-items",
      question: "Faulty, damaged or incorrect items",
      paragraphs: [
        "If your piece arrives damaged, is faulty, does not match its description or is not the item you ordered, please contact us with your order details and photographs where available.",
        "We'll arrange an appropriate remedy in accordance with applicable consumer protection laws. Where the issue is our responsibility, we will cover reasonable costs associated with the appropriate remedy.",
        "The voluntary 14-day return period, hygiene restrictions, Final Sale exclusions and store-credit-only conditions do not limit your statutory consumer rights.",
      ],
    },
  ] as PolicyAccordionItem[],
  processHeading: "How it works.",
  processSteps: [
    {
      number: "01.",
      title: "Say hello.",
      description:
        "Contact us within 14 calendar days of receiving your order. Include your order number, the item and the reason for your request.",
    },
    {
      number: "02.",
      title: "Send it back.",
      description:
        "Once your request has been reviewed, we'll provide your return instructions.",
    },
    {
      number: "03.",
      title: "Something new awaits.",
      description:
        "Once your item has been received and inspected, we'll confirm the outcome and arrange your eligible exchange or store credit.",
    },
  ] as PolicyProcessStep[],
  statutoryClosing:
    "Nothing in this policy limits or excludes any rights or remedies available under applicable consumer protection laws.",
  requestLinkLabel: "Request a return or exchange",
} as const;
