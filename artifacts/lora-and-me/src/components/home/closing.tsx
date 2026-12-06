import { useState } from "react";

export function HomeClosing() {
  const [email, setEmail] = useState("");
  const [preview, setPreview] = useState(false);
  return <section id="story" className="home-closing scroll-mt-0 overflow-hidden bg-[#E6E4D6] px-6 py-20 md:px-[10vw] md:py-28">
    <div className="mx-auto grid max-w-[1300px] gap-12 md:grid-cols-[1fr_.72fr] md:items-end md:gap-16">
      <div>
        <p className="home-kicker">A note from Lora</p>
        <blockquote className="mt-5 max-w-[850px] font-serif text-5xl italic leading-[.98] tracking-[-.025em] text-[#35402C] sm:text-6xl md:text-[5.5rem]">“Wear what feels like you. The rest can wait.”</blockquote>
        <p className="mt-5 text-sm text-[#35402C]/65">With love, Lora</p>
      </div>
      <div className="border-t border-[#35402C]/20 pt-5 md:pb-1">
        <p className="text-sm text-[#35402C]/75">A small note from my drawer, now and then.</p>
        {preview ? <p className="mt-5 text-sm text-[#35402C]" role="status" data-testid="newsletter-preview">Preview only. Your email wasn’t saved or sent.</p> : <form className="mt-5 flex items-end gap-3" onSubmit={(event) => { event.preventDefault(); setPreview(true); }}>
          <label htmlFor="letters-email" className="sr-only">Email address</label>
          <input id="letters-email" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Your email address" className="min-h-12 min-w-0 flex-1 border-b border-[#35402C]/40 bg-transparent px-1 text-sm outline-none placeholder:text-[#35402C]/55 focus:border-[#35402C] focus-visible:ring-2 focus-visible:ring-[#B8976A]" data-testid="input-newsletter-email"/>
          <button className="min-h-12 shrink-0 border-b border-[#35402C] px-1 text-sm text-[#35402C] hover:text-[#6B6E4A] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4A4D32]" data-testid="button-newsletter-preview">Join · preview</button>
        </form>}
        <p className="mt-3 text-[10px] leading-relaxed text-[#35402C]/55">A front-end preview only; this form does not submit or store your email.</p>
      </div>
    </div>
  </section>;
}
