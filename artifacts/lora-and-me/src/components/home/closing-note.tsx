import { useState } from "react";
import { ArrowRight } from "lucide-react";
import "./closing-note.css";

export function ClosingNote() {
  const [email, setEmail] = useState("");
  const [newsletterPreview, setNewsletterPreview] = useState(false);

  return (
    <section id="story" className="home-closing home-scroll-reveal scroll-mt-16 relative overflow-hidden px-5 py-16 md:px-[10vw] md:py-28" data-testid="section-closing">
      <div className="closing-inner">
        <blockquote className="closing-quote" aria-label="Wear what feels like you. The rest can wait.">
          <span className="closing-quote-mark" aria-hidden="true">“</span>
          <span className="closing-quote-line">Wear what feels like you.</span>
          <span className="closing-quote-line">The rest can wait.</span>
        </blockquote>
        <div className="closing-newsletter">
          <div className="closing-signoff">
            <img src={`${import.meta.env.BASE_URL}images/lora/lora-01-welcome.webp`} alt="" className="closing-avatar"/>
            <span>Lora</span>
          </div>
          <p className="closing-newsletter-copy">A small note from me, now and then.</p>
          {newsletterPreview ? <p role="status" aria-live="polite" className="closing-preview-status" data-testid="status-newsletter-preview">Preview only. Your email wasn’t saved or sent.</p> : <form onSubmit={(event) => { event.preventDefault(); setNewsletterPreview(true); }} className="closing-newsletter-form">
            <label htmlFor="letters-email" className="sr-only">Email address</label>
            <input id="letters-email" type="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Your email address" data-testid="input-newsletter-email"/>
            <button type="submit" data-testid="button-newsletter-preview">Join <ArrowRight size={14}/></button>
          </form>}
          <p className="closing-newsletter-footnote">A preview for now — nothing is saved or sent.</p>
        </div>
      </div>
    </section>
  );
}
