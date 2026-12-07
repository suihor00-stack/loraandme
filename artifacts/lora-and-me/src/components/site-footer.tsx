import { useEffect, useId, useState, type ReactNode } from "react";
import { Mail, Minus, Plus } from "lucide-react";
import { SiInstagram, SiTiktok, SiWhatsapp } from "react-icons/si";
import { Link } from "wouter";
import { INSTAGRAM_URL } from "@/data/products";
import { WHATSAPP_URL } from "@/data/site-links";
import "./site-footer.css";

const EMAIL_URL: string | null = null;
const CONTACT_PAGE_URL: string | null = null;

// Illustrative methods only; live support has not been confirmed.
const previewPaymentMethods: { key: string; label: string }[] = [
  { key: "visa", label: "Visa" },
  { key: "mastercard", label: "Mastercard" },
  { key: "fpx", label: "FPX" },
  { key: "tng", label: "Touch ’n Go eWallet" },
  { key: "grabpay", label: "GrabPay" },
  { key: "paynow", label: "PayNow" },
];

function PaymentMarks() {
  if (!import.meta.env.DEV || previewPaymentMethods.length === 0) return null;

  return (
    <div className="footer-payment-marks" aria-label="Payment methods shown for preview only">
      {previewPaymentMethods.map(({ key, label }) => (
        <img
          key={key}
          className="footer-payment-mark"
          src={`${import.meta.env.BASE_URL}brand/payments/${key}.svg`}
          alt={label}
          height="20"
        />
      ))}
    </div>
  );
}

function FooterColumn({
  title,
  area,
  wide,
  children,
}: {
  title: string;
  area: string;
  wide: boolean;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const contentVisible = wide || open;

  return (
    <section className={`footer-column footer-column-${area}`}>
      <h2 className="footer-column-heading">
        {wide ? title : <button
          type="button"
          aria-expanded={contentVisible}
          aria-controls={id}
          onClick={() => {
            if (!wide) setOpen(value => !value);
          }}
        >
          <span>{title}</span>
          <span className="footer-accordion-indicator" aria-hidden="true">
            {open ? <Minus /> : <Plus />}
          </span>
        </button>}
      </h2>
      <div
        id={id}
        className={`footer-column-content ${contentVisible ? "is-visible" : ""}`}
        aria-hidden={!contentVisible}
        inert={!contentVisible}
      >
        <div className="footer-column-content-inner">{children}</div>
      </div>
    </section>
  );
}

export function SiteFooter({ colourway = true }: { colourway?: boolean }) {
  const [wide, setWide] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(min-width: 1024px)").matches,
  );

  useEffect(() => {
    const media = window.matchMedia("(min-width: 1024px)");
    const update = () => setWide(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  return (
    <footer id="site-footer" className={`refined-footer ${colourway ? "site-footer-burgundy" : ""}`}>
      <div className="footer-main">
        <div className="footer-brand">
          <Link href="/" className="footer-brand-logo" aria-label="Lora & Me home">
            <span className="footer-logo-crop">
              <img
                src={`${import.meta.env.BASE_URL}brand/logo-stacked-butter.svg`}
                alt="Lora & Me"
              />
            </span>
          </Link>
          <p className="footer-brand-line">From my drawer to yours.</p>
          <nav className="footer-socials" aria-label="Follow Lora & Me">
            <a
              className="footer-icon-link"
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram, opens in a new tab"
              data-testid="link-instagram"
            >
              <SiInstagram aria-hidden="true" />
            </a>
            {import.meta.env.DEV && (
              <Link className="footer-icon-link" href="/tiktok" aria-label="TikTok preview">
                <SiTiktok aria-hidden="true" />
              </Link>
            )}
          </nav>
        </div>

        <FooterColumn title="Find your piece" area="shop" wide={wide}>
          <nav aria-label="Find your piece">
            <ul className="footer-links">
              <li><Link href="/shop">Shop all</Link></li>
              <li><Link href="/new-in">New in</Link></li>
              <li>
                <a href={`${import.meta.env.BASE_URL}#loras-picks`} data-testid="link-loras-picks">
                  Lora&apos;s picks
                </a>
              </li>
              <li><Link href="/gift-guide">Gift guide</Link></li>
            </ul>
          </nav>
        </FooterColumn>

        <FooterColumn title="Good to know" area="good" wide={wide}>
          <nav aria-label="Good to know">
            <ul className="footer-links">
              <li><Link href="/shipping-delivery">Shipping &amp; delivery</Link></li>
              <li><Link href="/returns-exchanges">Returns &amp; exchanges</Link></li>
              <li><Link href="/size-guide">Size guide</Link></li>
              <li><Link href="/care-guide">Care guide</Link></li>
              <li><Link href="/faq">FAQ</Link></li>
            </ul>
          </nav>
        </FooterColumn>

        <section className="footer-column footer-column-help" aria-labelledby="footer-help-heading">
          <h2 id="footer-help-heading" className="footer-column-heading">Here for you</h2>
          <p className="footer-intro">I&apos;m just a message away.</p>
          <div className="footer-contact-icons" aria-label="Contact Lora">
            <a
              className="footer-icon-link"
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Message Lora on WhatsApp, opens in a new tab"
              data-testid="link-whatsapp"
            >
              <SiWhatsapp aria-hidden="true" />
            </a>
            {EMAIL_URL && (
              <a className="footer-icon-link" href={EMAIL_URL} aria-label="Email Lora">
                <Mail aria-hidden="true" />
              </a>
            )}
          </div>
          <a
            className="footer-contact-link"
            href={CONTACT_PAGE_URL ?? WHATSAPP_URL}
            target={CONTACT_PAGE_URL ? undefined : "_blank"}
            rel={CONTACT_PAGE_URL ? undefined : "noopener noreferrer"}
            aria-label={CONTACT_PAGE_URL ? "Contact us" : "Contact us on WhatsApp"}
            data-testid="link-contact-us"
          >
            Contact us
          </a>
        </section>
      </div>

      <div className="footer-bottom">
        <div className="footer-bottom-inner">
          <PaymentMarks />
          <div className="footer-bottom-row">
            <div className="footer-legal" aria-label="Legal information">
              <span>© 2026 Lora &amp; Me</span>
              <Link href="/privacy-policy">Privacy Policy</Link>
              <Link href="/terms">Terms</Link>
            </div>
            <PaymentMarks />
          </div>
          {import.meta.env.DEV && (
            <p className="footer-preview-note">
              Preview site — payment methods shown for preview only; checkout details are not final.
            </p>
          )}
        </div>
      </div>
    </footer>
  );
}
