import { Instagram, Star } from "lucide-react";
import { INSTAGRAM_URL } from "@/data/products";

// Deliberately disabled until there are verified customer stories and photography.
export const showLegacySocialProof = false;

export function LegacySocialProof() {
  if (!showLegacySocialProof) return null;
  const samples = [
    { name: "Sample reviewer A", place: "Kuala Lumpur", stars: 5, text: "Placeholder review. Would describe wearing the pendant daily for weeks." },
    { name: "Sample reviewer B", place: "Singapore", stars: 5, text: "Placeholder review. Would mention the hoops being light enough to forget." },
    { name: "Sample reviewer C", place: "Penang", stars: 4, text: "Placeholder review. Would comment on the packaging and gifting." },
  ];
  return <>
    <section id="moments" className="bg-[#4A4D32] py-20 text-[#F7F3EE]">
      <div className="mx-auto max-w-7xl px-5 md:px-10"><div className="mb-10 flex items-end justify-between gap-5"><div><h2 className="text-5xl">Lora &amp; Me moments</h2><p className="mt-4 text-sm text-[#F7F3EE]/70">Sample photos for this preview. Customer photos will appear here once shared.</p></div><a href={INSTAGRAM_URL} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 underline"><Instagram size={15}/> @loraandme</a></div>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">{["v2-ear", "v2-hand", "v2-wrist", "v2-neck"].map((file, index) => <figure key={file}><img src={`${import.meta.env.BASE_URL}images/${file}.jpg`} alt={`Sample styling photo ${index + 1}`} className="aspect-square w-full object-cover"/><figcaption className="mt-2 text-xs text-[#F7F3EE]/60">Sample photo</figcaption></figure>)}</div>
      </div>
    </section>
    <section id="reviews" className="mx-auto max-w-7xl px-5 py-20 md:px-10"><h2 className="text-5xl">In your words.</h2><p className="mt-4 text-sm text-[#2E2622]/60">Placeholder sample reviews for layout only. These are not from real or verified customers.</p>
      <div className="mt-8 grid gap-8 md:grid-cols-3">{samples.map((review) => <article key={review.name} className="border-t border-[#2E2622]/15 py-7"><div className="flex gap-1 text-[#B8976A]" role="img" aria-label={`${review.stars} out of 5 stars`}>{Array.from({ length: 5 }).map((_, i) => <Star key={i} size={14} fill={i < review.stars ? "currentColor" : "none"}/>)}</div><p className="mt-5 font-serif text-2xl">{review.text}</p><p className="mt-5 text-xs text-[#2E2622]/60">{review.name} · {review.place} · Placeholder</p></article>)}</div>
    </section>
  </>;
}
