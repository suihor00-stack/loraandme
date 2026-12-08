export type OurStoryImageConfig = {
  id: 'morning' | 'wearing';
  filename: string;
  src: string;
  alt: string;
  aspectRatio: string;
  width: number;
  height: number;
  objectPosition: {
    desktop: string;
    mobile: string;
  };
  isTemporaryPlaceholder: boolean;
};

const base = import.meta.env.BASE_URL;

/**
 * Editable Our Story image configuration.
 * Replace the local files in artifacts/lora-and-me/public/images/
 * (or update filenames/alt/positioning below) when final editorial photography is ready.
 */
export const OUR_STORY_IMAGES: Record<'morning' | 'wearing', OurStoryImageConfig> = {
  morning: {
    id: 'morning',
    filename: 'our-story-morning-placeholder.webp',
    src: `${base}images/our-story-morning-placeholder.webp`,
    alt: 'An unmade warm ivory linen bed in morning sunlight with a ceramic cup of coffee on a wooden bedside surface and delicate gold jewellery resting on the fabric.',
    aspectRatio: '16 / 9',
    width: 1920,
    height: 1080,
    objectPosition: {
      desktop: '50% 48%',
      mobile: '52% 48%',
    },
    isTemporaryPlaceholder: true,
  },
  wearing: {
    id: 'wearing',
    filename: 'our-story-wearing-placeholder.webp',
    src: `${base}images/our-story-wearing-placeholder.webp`,
    alt: 'Candid side profile of a woman in a relaxed white cotton-linen shirt quietly fastening a delicate gold hoop earring in front of a bedroom mirror in soft window light.',
    aspectRatio: '4 / 5',
    width: 1200,
    height: 1500,
    objectPosition: {
      desktop: '52% 28%',
      mobile: '52% 24%',
    },
    isTemporaryPlaceholder: true,
  },
};
