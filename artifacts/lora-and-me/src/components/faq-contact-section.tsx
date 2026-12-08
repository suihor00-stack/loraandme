import { Mail } from "lucide-react";
import { SiWhatsapp } from "react-icons/si";
import { FAQ_COPY } from "@/data/faq";
import { CONTACT_EMAIL, WHATSAPP_URL } from "@/data/site-links";

function isValidUrl(value: string | null | undefined): value is string {
  return typeof value === "string" && /^https?:\/\/.+/.test(value.trim());
}

function isValidEmail(value: string | null | undefined): value is string {
  return typeof value === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

export function FaqContactSection() {
  const hasWhatsApp = isValidUrl(WHATSAPP_URL);
  const hasEmail = isValidEmail(CONTACT_EMAIL);

  return (
    <section className="faq-contact" aria-label="Contact Lora">
      <h2 className="faq-contact-heading">{FAQ_COPY.contactHeading}</h2>
      <p className="faq-contact-supporting">{FAQ_COPY.contactSupporting}</p>
      {(hasWhatsApp || hasEmail) && (
        <div className="faq-contact-icons">
          {hasWhatsApp && (
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="faq-contact-icon-link"
              aria-label="Message Lora on WhatsApp, opens in a new tab"
            >
              <SiWhatsapp aria-hidden="true" />
            </a>
          )}
          {hasEmail && (
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="faq-contact-icon-link"
              aria-label="Email Lora"
            >
              <Mail strokeWidth={1.5} aria-hidden="true" />
            </a>
          )}
        </div>
      )}
    </section>
  );
}
