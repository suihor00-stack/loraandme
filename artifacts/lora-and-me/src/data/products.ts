// Sample product data — edit freely. Prices in Malaysian Ringgit (RM).
// `featured: true` items appear in "Lora's Picks this week" (keep 4–6).
export type Category = "necklaces" | "earrings" | "rings" | "bracelets";
export type Mood = "everyday" | "date-night" | "work-days" | "gift";

export interface Product {
  id: string;
  name: string;
  price: number;
  category: Category;
  moods: Mood[];
  image: string;
  note: string; // Lora's handwritten note
  material: string;
  featured?: boolean;
}

const img = (f: string) => `${import.meta.env.BASE_URL}images/${f}`;

export const products: Product[] = [
  { id: "little-heart", name: "Little Heart Necklace", price: 49, category: "necklaces", moods: ["everyday", "gift"], image: img("p-necklace.jpg"), note: "I wear this one almost every day", material: "18k gold-plated stainless steel", featured: true },
  { id: "pearl-drop", name: "Pearl Drop Earrings", price: 39, category: "earrings", moods: ["date-night", "work-days"], image: img("p-earrings.jpg"), note: "Tiny pearls = instant put-together", material: "Freshwater pearl, gold-plated hooks", featured: true },
  { id: "stack-trio", name: "Stacking Ring Trio", price: 45, category: "rings", moods: ["everyday"], image: img("p-rings.jpg"), note: "Wear all three or share one with me", material: "Gold-plated stainless steel", featured: true },
  { id: "starry-bracelet", name: "Starry Chain Bracelet", price: 35, category: "bracelets", moods: ["everyday", "gift"], image: img("p-bracelet.jpg"), note: "For your wish-on-a-star days", material: "Gold-plated stainless steel", featured: true },
  { id: "huggie-hoops", name: "Mini Huggie Hoops", price: 29, category: "earrings", moods: ["everyday", "work-days"], image: img("p-earrings.jpg"), note: "Sleep in them, I won't tell", material: "Gold-plated stainless steel", featured: true },
  { id: "layer-set", name: "Two-Layer Chain Set", price: 69, category: "necklaces", moods: ["date-night", "gift"], image: img("p-necklace.jpg"), note: "Layering, but already done for you", material: "18k gold-plated stainless steel", featured: true },
  { id: "pearl-ring", name: "Single Pearl Ring", price: 32, category: "rings", moods: ["date-night"], image: img("p-rings.jpg"), note: "Small, but people will ask", material: "Freshwater pearl, adjustable band" },
  { id: "name-bar", name: "Tiny Bar Necklace", price: 55, category: "necklaces", moods: ["work-days"], image: img("p-necklace.jpg"), note: "Quiet enough for Monday meetings", material: "Gold-plated stainless steel" },
  { id: "sparkle-studs", name: "Sparkle Studs", price: 19, category: "earrings", moods: ["everyday", "gift"], image: img("p-earrings.jpg"), note: "My go-to stocking filler", material: "Cubic zirconia, gold-plated" },
  { id: "pearl-bracelet", name: "Pearl Bead Bracelet", price: 42, category: "bracelets", moods: ["date-night", "gift"], image: img("p-bracelet.jpg"), note: "Looks lovely next to a watch", material: "Freshwater pearls, stretch cord" },
  { id: "dome-ring", name: "Soft Dome Ring", price: 38, category: "rings", moods: ["work-days"], image: img("p-rings.jpg"), note: "Chunky in the cosy way", material: "Gold-plated stainless steel" },
  { id: "charm-bundle", name: "Charm Bracelet Bundle", price: 89, category: "bracelets", moods: ["gift"], image: img("p-bracelet.jpg"), note: "The 'I owe you one' gift", material: "Gold-plated stainless steel, 3 charms" },
];

export const moods: { id: Mood; label: string; line: string; image: string; tint: string }[] = [
  { id: "everyday", label: "Everyday", line: "the ones you forget you're wearing", image: img("m4.jpg"), tint: "#F2D7D0" },
  { id: "date-night", label: "Date night", line: "a little extra sparkle, still you", image: img("m1.jpg"), tint: "#EBD9BE" },
  { id: "work-days", label: "Work days", line: "quiet pieces for loud inboxes", image: img("m2.jpg"), tint: "#E9DED4" },
  { id: "gift", label: "Gift for her", line: "for the friend who gets you", image: img("m3.jpg"), tint: "#F5E3DC" },
];

export const INSTAGRAM_URL = "https://www.instagram.com/loraandme/";
export const rm = (n: number) => `RM ${n.toFixed(0)}`;
