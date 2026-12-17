// Sample product data — edit freely.
// `price` is the RM base price. `sgd` is a fixed, hand-set SGD price (not live FX).
// `featured: true` items appear in "Lora's Picks this week" (keep 4–6).
// `specs` are SAMPLE specifications, pending supplier verification. Not certified.
export type Category = "necklaces" | "earrings" | "rings" | "bracelets";
export type Mood = "everyday" | "date-night" | "work-days" | "gift";

export interface ProductOption {
  id: string;
  color: string;
  size: string;
  myr_cents: number;
  sgd_cents: number;
  photo: number;
  available: boolean;
}

export interface Specs {
  options?: ProductOption[];
  gallery?: string[]; // Secondary images, ordered after Product.image
  material: string;
  hypoallergenic: boolean;
  waterResistant: boolean;
  tarnishResistant: boolean;
  size: string;
}

export interface Product {
  id: string;
  name: string;
  price: number; // RM
  sgd: number; // SGD, set manually
  category: Category;
  moods: Mood[];
  image: string;
  note: string;
  wearNote?: string;
  fitNote?: string;
  specs: Specs;
  featured?: boolean;
}

const img = (f: string) => `${import.meta.env.BASE_URL}images/${f}`;
const SS = "316L stainless steel, 18K gold plated";

export const products: Product[] = [
  { id: "little-heart", name: "Fine Pendant Necklace", price: 49, sgd: 15, category: "necklaces", moods: ["everyday", "gift"], image: img("v2-p-necklace.jpg"), note: "I picked this as the easiest starting layer; wear it alone at the collarbone or under an open shirt.", featured: true,
    specs: { material: SS, hypoallergenic: true, waterResistant: true, tarnishResistant: true, size: "40 cm + 5 cm extender" } },
  { id: "pearl-drop", name: "Pearl Drop Earrings", price: 39, sgd: 12, category: "earrings", moods: ["date-night", "work-days"], image: img("v2-p-earrings.jpg"), note: "I love the soft contrast here; pull your hair back and let them catch the light from desk to dinner.", featured: true,
    specs: { material: "Freshwater pearl, 316L steel hooks, 18K gold plated", hypoallergenic: true, waterResistant: false, tarnishResistant: true, size: "Drop 2.8 cm" } },
  { id: "stack-trio", name: "Stacking Ring Trio", price: 45, sgd: 14, category: "rings", moods: ["everyday"], image: img("v2-p-rings.jpg"), note: "I picked a set you can make your own; stack all three on one finger or split them across your hand.", featured: true,
    specs: { material: SS, hypoallergenic: true, waterResistant: true, tarnishResistant: true, size: "US 5 / 6 / 7, band 1.5 mm" } },
  { id: "starry-bracelet", name: "Fine Chain Bracelet", price: 35, sgd: 11, category: "bracelets", moods: ["everyday", "gift"], image: img("v2-p-bracelet.jpg"), note: "The barely-there chain is why I reach for it; wear it on its own or beside your watch.", featured: true,
    specs: { material: SS, hypoallergenic: true, waterResistant: true, tarnishResistant: true, size: "16 cm + 3 cm extender" } },
  { id: "huggie-hoops", name: "Mini Huggie Hoops", price: 29, sgd: 9, category: "earrings", moods: ["everyday", "work-days"], image: img("v2-ear.jpg"), note: "I chose these for the just-right scale; they make a clean little finish with hair up or down.", featured: true,
    specs: { material: SS, hypoallergenic: true, waterResistant: true, tarnishResistant: true, size: "Inner diameter 9 mm" } },
  { id: "layer-set", name: "Two-Layer Chain Set", price: 69, sgd: 21, category: "necklaces", moods: ["date-night", "gift"], image: img("v2-neck.jpg"), note: "Two lengths give you that finished look in one step; wear with a simple neckline and call it done.", featured: true,
    specs: { material: SS, hypoallergenic: true, waterResistant: true, tarnishResistant: true, size: "38 cm and 45 cm" } },
  { id: "pearl-ring", name: "Single Pearl Ring", price: 32, sgd: 10, category: "rings", moods: ["date-night"], image: img("v2-p-rings.jpg"), note: "A small pearl feels a little unexpected; let it be the only ring on your hand for dinner.", 
    specs: { material: "Freshwater pearl, 316L stainless steel, 18K gold plated", hypoallergenic: true, waterResistant: false, tarnishResistant: true, size: "Adjustable, fits US 5–8" } },
  { id: "name-bar", name: "Slim Bar Necklace", price: 55, sgd: 17, category: "necklaces", moods: ["work-days"], image: img("v2-p-necklace.jpg"), note: "I like its clean, unfussy line for busy days; let it peek out above a shirt collar.",
    specs: { material: SS, hypoallergenic: true, waterResistant: true, tarnishResistant: true, size: "42 cm, bar 2.5 cm" } },
  { id: "sparkle-studs", name: "Crystal Studs", price: 19, sgd: 6, category: "earrings", moods: ["everyday", "gift"], image: img("v2-p-earrings.jpg"), note: "For the days you want a tiny point of light; wear them with anything, especially a second piercing.",
    specs: { material: "Cubic zirconia, 316L steel posts, 18K gold plated", hypoallergenic: true, waterResistant: true, tarnishResistant: true, size: "Stone 4 mm" } },
  { id: "pearl-bracelet", name: "Pearl Bead Bracelet", price: 42, sgd: 13, category: "bracelets", moods: ["date-night", "gift"], image: img("v2-wrist.jpg"), note: "I love the mix of pearl and gold; it sits softly beside a watch or looks lovely on its own.",
    specs: { material: "Freshwater pearls, 18K gold plated beads, stretch cord", hypoallergenic: true, waterResistant: false, tarnishResistant: true, size: "Stretch, fits 15–17 cm wrist" } },
  { id: "dome-ring", name: "Soft Dome Ring", price: 38, sgd: 12, category: "rings", moods: ["work-days"], image: img("v2-hand.jpg"), note: "A little more shape without feeling loud; I wear it alone on a hand that’s otherwise bare.",
    specs: { material: SS, hypoallergenic: true, waterResistant: true, tarnishResistant: true, size: "US 6 / 7, width 6 mm" } },
  { id: "charm-bundle", name: "Charm Bracelet Set", price: 89, sgd: 27, category: "bracelets", moods: ["gift"], image: img("v2-p-bracelet.jpg"), note: "I picked this when one small detail won’t do; wear the charms together for an easy personal touch.",
    specs: { material: SS, hypoallergenic: true, waterResistant: true, tarnishResistant: true, size: "17 cm + 3 cm extender, 3 charms" } },
];

export const moods: { id: Mood; label: string; line: string; image: string }[] = [
  { id: "everyday", label: "Everyday", line: "Pieces you forget you're wearing.", image: img("v2-hand.jpg") },
  { id: "date-night", label: "Date night", line: "A little more light.", image: img("v2-neck.jpg") },
  { id: "work-days", label: "Work days", line: "Quiet, considered, on.", image: img("v2-ear.jpg") },
  { id: "gift", label: "Gift for her", line: "For someone with taste.", image: img("v2-giftbox.jpg") },
];

export const INSTAGRAM_URL = "https://www.instagram.com/loraandme/";
