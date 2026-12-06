// Sample product data — edit freely.
// `price` is the RM base price. `sgd` is a fixed, hand-set SGD price (not live FX).
// `featured: true` items appear in "Lora's Picks this week" (keep 4–6).
// `specs` are SAMPLE specifications, pending supplier verification. Not certified.
export type Category = "necklaces" | "earrings" | "rings" | "bracelets";
export type Mood = "everyday" | "date-night" | "work-days" | "gift";

export interface Specs {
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
  specs: Specs;
  featured?: boolean;
}

const img = (f: string) => `${import.meta.env.BASE_URL}images/${f}`;
const SS = "316L stainless steel, 18K gold plated";

export const products: Product[] = [
  { id: "little-heart", name: "Fine Pendant Necklace", price: 49, sgd: 15, category: "necklaces", moods: ["everyday", "gift"], image: img("v2-p-necklace.jpg"), note: "My everyday layer.", featured: true,
    specs: { material: SS, hypoallergenic: true, waterResistant: true, tarnishResistant: true, size: "40 cm + 5 cm extender" } },
  { id: "pearl-drop", name: "Pearl Drop Earrings", price: 39, sgd: 12, category: "earrings", moods: ["date-night", "work-days"], image: img("v2-p-earrings.jpg"), note: "Goes from desk to dinner.", featured: true,
    specs: { material: "Freshwater pearl, 316L steel hooks, 18K gold plated", hypoallergenic: true, waterResistant: false, tarnishResistant: true, size: "Drop 2.8 cm" } },
  { id: "stack-trio", name: "Stacking Ring Trio", price: 45, sgd: 14, category: "rings", moods: ["everyday"], image: img("v2-p-rings.jpg"), note: "Wear one, or all three.", featured: true,
    specs: { material: SS, hypoallergenic: true, waterResistant: true, tarnishResistant: true, size: "US 5 / 6 / 7, band 1.5 mm" } },
  { id: "starry-bracelet", name: "Fine Chain Bracelet", price: 35, sgd: 11, category: "bracelets", moods: ["everyday", "gift"], image: img("v2-p-bracelet.jpg"), note: "I never take this off.", featured: true,
    specs: { material: SS, hypoallergenic: true, waterResistant: true, tarnishResistant: true, size: "16 cm + 3 cm extender" } },
  { id: "huggie-hoops", name: "Mini Huggie Hoops", price: 29, sgd: 9, category: "earrings", moods: ["everyday", "work-days"], image: img("v2-ear.jpg"), note: "On by eight, still on at midnight.", featured: true,
    specs: { material: SS, hypoallergenic: true, waterResistant: true, tarnishResistant: true, size: "Inner diameter 9 mm" } },
  { id: "layer-set", name: "Two-Layer Chain Set", price: 69, sgd: 21, category: "necklaces", moods: ["date-night", "gift"], image: img("v2-neck.jpg"), note: "Layered for you. Done.", featured: true,
    specs: { material: SS, hypoallergenic: true, waterResistant: true, tarnishResistant: true, size: "38 cm and 45 cm" } },
  { id: "pearl-ring", name: "Single Pearl Ring", price: 32, sgd: 10, category: "rings", moods: ["date-night"], image: img("v2-p-rings.jpg"), note: "Small. People still ask.",
    specs: { material: "Freshwater pearl, 316L stainless steel, 18K gold plated", hypoallergenic: true, waterResistant: false, tarnishResistant: true, size: "Adjustable, fits US 5–8" } },
  { id: "name-bar", name: "Slim Bar Necklace", price: 55, sgd: 17, category: "necklaces", moods: ["work-days"], image: img("v2-p-necklace.jpg"), note: "Quiet enough for Monday.",
    specs: { material: SS, hypoallergenic: true, waterResistant: true, tarnishResistant: true, size: "42 cm, bar 2.5 cm" } },
  { id: "sparkle-studs", name: "Crystal Studs", price: 19, sgd: 6, category: "earrings", moods: ["everyday", "gift"], image: img("v2-p-earrings.jpg"), note: "The easiest yes.",
    specs: { material: "Cubic zirconia, 316L steel posts, 18K gold plated", hypoallergenic: true, waterResistant: true, tarnishResistant: true, size: "Stone 4 mm" } },
  { id: "pearl-bracelet", name: "Pearl Bead Bracelet", price: 42, sgd: 13, category: "bracelets", moods: ["date-night", "gift"], image: img("v2-wrist.jpg"), note: "Sits well beside a watch.",
    specs: { material: "Freshwater pearls, 18K gold plated beads, stretch cord", hypoallergenic: true, waterResistant: false, tarnishResistant: true, size: "Stretch, fits 15–17 cm wrist" } },
  { id: "dome-ring", name: "Soft Dome Ring", price: 38, sgd: 12, category: "rings", moods: ["work-days"], image: img("v2-hand.jpg"), note: "Bold, without trying.",
    specs: { material: SS, hypoallergenic: true, waterResistant: true, tarnishResistant: true, size: "US 6 / 7, width 6 mm" } },
  { id: "charm-bundle", name: "Charm Bracelet Set", price: 89, sgd: 27, category: "bracelets", moods: ["gift"], image: img("v2-p-bracelet.jpg"), note: "The gift I'd want.",
    specs: { material: SS, hypoallergenic: true, waterResistant: true, tarnishResistant: true, size: "17 cm + 3 cm extender, 3 charms" } },
];

export const moods: { id: Mood; label: string; line: string; image: string }[] = [
  { id: "everyday", label: "Everyday", line: "Pieces you forget you're wearing.", image: img("v2-hand.jpg") },
  { id: "date-night", label: "Date night", line: "A little more light.", image: img("v2-neck.jpg") },
  { id: "work-days", label: "Work days", line: "Quiet, considered, on.", image: img("v2-ear.jpg") },
  { id: "gift", label: "Gift for her", line: "For someone with taste.", image: img("v2-giftbox.jpg") },
];

export const INSTAGRAM_URL = "https://www.instagram.com/loraandme/";
