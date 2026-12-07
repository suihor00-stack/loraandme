import { useEffect, useId, useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { SiInstagram, SiTiktok, SiWhatsapp } from "react-icons/si";
import { Link } from "wouter";
import { INSTAGRAM_URL } from "@/data/products";
import { WHATSAPP_URL } from "@/data/site-links";
import "./site-footer.css";

function PaymentMarks() {
  return (
    <div className="footer-payment-marks" aria-label="Payment methods">
      <img className="footer-payment-mark" src={`${import.meta.env.BASE_URL}brand/payments/visa.svg`} alt="Visa" />
      <img className="footer-payment-mark" src={`${import.meta.env.BASE_URL}brand/payments/mastercard.svg`} alt="Mastercard" />
      <img className="footer-payment-mark" src={`${import.meta.env.BASE_URL}brand/payments/fpx.png`} alt="FPX" />
      <img className="footer-payment-mark" src={`${import.meta.env.BASE_URL}brand/payments/tng.svg`} alt="Touch ’n Go eWallet" />
      <img className="footer-payment-mark" src={`${import.meta.env.BASE_URL}brand/payments/grabpay.svg`} alt="GrabPay" />
      <img className="footer-payment-mark" src={`${import.meta.env.BASE_URL}brand/payments/paynow.svg`} alt="PayNow" />
    </div>
  );
}

function FooterColumn({
  title,
  area,
  wide,
  defaultOpen = false,
  children,
}: {
  title: string;
  area: string;
  wide: boolean;
  defaultOpen?: boolean;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const id = useId();

  return (
    <section className={`footer-column footer-column-${area}`}>
      <h2 className="footer-column-heading">
        {wide ? title : <button
          type="button"
          aria-expanded={wide || open}
          aria-controls={id}
          onClick={() => {
            if (!wide) setOpen(value => !value);
          }}
        >
          {title}
          <ChevronDown size={16} aria-hidden="true" className={open ? "is-open" : ""} />
        </button>}
      </h2>
      <div id={id} hidden={!wide && !open} className="footer-column-content">
        {children}
      </div>
    </section>
  );
}

export function SiteFooter({ colourway = true }: { colourway?: boolean }) {
  const [wide, setWide] = useState(() => window.matchMedia("(min-width: 768px)").matches);

  useEffect(() => {
    const media = window.matchMedia("(min-width: 768px)");
    const update = () => setWide(media.matches);
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  return (
    <footer id="site-footer" className={`refined-footer ${colourway ? "site-footer-burgundy" : ""}`}>
      <div className="footer-main">
        <div className="footer-brand">
          <Link href="/" className="footer-brand-logo" aria-label="Lora & Me home">
            <img
              src={`${import.meta.env.BASE_URL}brand/logo-stacked-butter.svg`}
              alt="Lora & Me"
            />
          </Link>
          <p className="footer-brand-line">From my drawer to yours.</p>
          <nav className="footer-socials" aria-label="Follow Lora & Me">
            <a
              className="footer-social-link"
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram, opens in a new tab"
            >
              <SiInstagram aria-hidden="true" />
            </a>
            <Link className="footer-social-link" href="/tiktok" aria-label="TikTok">
              <SiTiktok aria-hidden="true" />
            </Link>
          </nav>
        </div>

        <FooterColumn title="Find your piece" area="shop" wide={wide}>
          <nav aria-label="Find your piece">
            <ul className="footer-links">
              <li><Link href="/shop">Shop all</Link></li>
              <li><Link href="/new-in">New in</Link></li>
              <li><Link href="/gift-guide">Gift guide</Link></li>
              <li><a href={`${import.meta.env.BASE_URL}#story`}>Our story</a></li>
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

        <FooterColumn title="Here for you" area="help" wide={wide} defaultOpen>
          <p className="footer-intro">Questions, sizing, or just can't decide? Message me.</p>
          <a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="footer-whatsapp"
          >
            <SiWhatsapp aria-hidden="true" />
            <span>+60 11-2672 1275</span>
            <span className="sr-only">, opens WhatsApp in a new tab</span>
          </a>
          <p className="footer-response">Mon–Fri, 10am–6pm. I usually reply within a day.</p>
        </FooterColumn>
      </div>

      <div className="footer-bottom">
        <div className="footer-bottom-inner">
          <div className="footer-bottom-row">
            <div className="footer-legal" aria-label="Legal information">
              <span>© 2026 Lora &amp; Me</span>
              <span aria-hidden="true">·</span>
              <Link href="/privacy-policy">Privacy policy</Link>
              <span aria-hidden="true">·</span>
              <Link href="/terms">Terms</Link>
            </div>
            <PaymentMarks />
          </div>
          <p className="footer-preview-note">Preview site — details not final.</p>
        </div>
      </div>
    </footer>
  );
}
