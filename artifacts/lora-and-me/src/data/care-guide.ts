export interface EverydayCareStep {
  id: "before-wear" | "while-wear" | "after-wear";
  eyebrow: string;
  heading: string;
  description: string;
  icon: "perfume" | "droplet" | "storage";
}

export interface CareMaterialItem {
  id: string;
  title: string;
  /**
   * Flip to `true` only once the material is confirmed in Lora & Me's
   * live product catalogue and its care guidance has been approved.
   * Unapproved provisional materials remain hidden in production builds.
   */
  approved: boolean;
  /** Verified customer-facing care guidance shown when `approved` is true. */
  guidance: string;
  /** Provisional development-preview copy (never published in production). */
  previewGuidance: string;
}

export interface VisibleCareMaterial {
  id: string;
  title: string;
  guidance: string;
  isPreview: boolean;
}

export const CARE_GUIDE_COPY = {
  eyebrow: "JEWELLERY CARE",
  headingLead: "A little care,",
  headingAccent: "a little love.",
  supporting: "A few simple habits to keep your favourite pieces looking their best.",
  materialsHeadingLead: "A little",
  materialsHeadingAccent: "extra care.",
  materialsSupporting: "Different pieces need different kinds of love.",
  reminderEyebrow: "A LITTLE REMINDER FROM LORA",
  reminderStatement: "Last on, first off.",
  reminderLine1: "The last thing you put on in the morning.",
  reminderLine2: "The first thing you take off at night.",
  contactHeading: "Need a little help?",
} as const;

export const EVERYDAY_CARE_STEPS: EverydayCareStep[] = [
  {
    id: "before-wear",
    eyebrow: "BEFORE YOU WEAR",
    heading: "Last on.",
    description:
      "Let your perfume, skincare and sunscreen settle before putting your jewellery on.",
    icon: "perfume",
  },
  {
    id: "while-wear",
    eyebrow: "WHILE YOU WEAR",
    heading: "Wear with care.",
    description:
      "Give your pieces a little break when showering, swimming or working out.",
    icon: "droplet",
  },
  {
    id: "after-wear",
    eyebrow: "AFTER YOU WEAR",
    heading: "First off.",
    description:
      "Wipe gently with a soft cloth and store each piece separately, somewhere clean and dry.",
    icon: "storage",
  },
];

/**
 * Editable material-specific care configuration.
 * Keep `approved: false` for any provisional category not yet confirmed in
 * the live product catalogue so production never publishes unverified claims.
 */
export const CARE_MATERIALS: CareMaterialItem[] = [
  {
    id: "gold-plated",
    title: "Gold-plated jewellery",
    approved: false,
    guidance: "",
    previewGuidance:
      "Wipe gently with a soft, dry lint-free cloth after wearing and keep away from moisture, sweat, perfume and lotions to help preserve the finish. Store pieces separately in a dry pouch to avoid surface scratches.",
  },
  {
    id: "sterling-silver",
    title: "925 sterling silver",
    approved: false,
    guidance: "",
    previewGuidance:
      "Wipe gently with a soft, dry cloth after wearing and store in a closed, dry pouch away from humidity to help slow natural darkening. Keep clear of moisture, cosmetics and household chemicals.",
  },
  {
    id: "stainless-steel",
    title: "Stainless steel",
    approved: false,
    guidance: "",
    previewGuidance:
      "Wipe clean with a soft, lightly dampened cloth when needed, then dry completely with a soft cloth before putting away. Store each piece separately in a clean, dry space to prevent scuffs.",
  },
  {
    id: "pearls-delicate-stones",
    title: "Pearls & delicate stones",
    approved: false,
    guidance: "",
    previewGuidance:
      "Gently wipe with a soft, dry cloth after wear and keep away from perfume, hairspray, cosmetics and water. Store separately in a soft pouch so harder metals do not scratch delicate surfaces.",
  },
];

export function getVisibleCareMaterials(): VisibleCareMaterial[] {
  const isDev = import.meta.env.DEV;
  return CARE_MATERIALS.filter((item) => item.approved || isDev).map((item) => ({
    id: item.id,
    title: item.title,
    guidance: item.approved ? item.guidance : item.previewGuidance,
    isPreview: !item.approved,
  }));
}
