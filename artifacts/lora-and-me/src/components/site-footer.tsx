import { useEffect, useId, useState, type ReactNode } from "react";
import { Mail } from "lucide-react";
import { SiInstagram, SiMastercard, SiVisa, SiWhatsapp } from "react-icons/si";
import { Link } from "wouter";
import { INSTAGRAM_URL } from "@/data/products";
import { CONTACT_EMAIL, WHATSAPP_URL } from "@/data/site-links";
import { useFaqDrawer } from "@/hooks/use-faq-drawer";
import { useCareGuideDrawer } from "@/hooks/use-care-guide-drawer";
import { usePolicyDrawer } from "@/hooks/use-policy-drawer";
import "./site-footer.css";

function PaymentMarks() {
  const paymentAsset = (file: string) => `${import.meta.env.BASE_URL}brand/payments/${file}`;
  return <div className="footer-payment-marks" aria-label="Payment methods shown for preview">
    <svg className="footer-payment-filters" width="0" height="0" aria-hidden="true" focusable="false">
      <defs>
        <filter id="footer-payment-dark-ink" colorInterpolationFilters="sRGB">
          <feColorMatrix type="matrix" values="0 0 0 0 .97255 0 0 0 0 .94510 0 0 0 0 .90196 -.2126 -.7152 -.0722 0 1"/>
          <feComponentTransfer><feFuncA type="discrete" tableValues="0 1 1 1"/></feComponentTransfer>
          <feComposite in2="SourceAlpha" operator="in"/>
        </filter>
      </defs>
    </svg>
    <span className="footer-payment-chip">
      <SiVisa className="footer-payment-visa" viewBox="0 8 24 8" role="img" aria-label="Visa"/>
    </span>
    <span className="footer-payment-chip">
      <SiMastercard className="footer-payment-mastercard" viewBox="0 4 24 16" role="img" aria-label="Mastercard"/>
    </span>
    <span className="footer-payment-chip">
      <span role="img" aria-label="FPX" className="footer-payment-mask footer-payment-fpx" style={{ maskImage: `url("${paymentAsset("fpx-wordmark.png")}")` }}/>
    </span>
    <span className="footer-payment-chip">
      <img className="footer-payment-mark footer-payment-tng" src={paymentAsset("tng-wordmark.svg")} alt="Touch ’n Go"/>
    </span>
    <span className="footer-payment-chip">
      <span role="img" aria-label="GrabPay" className="footer-payment-mask footer-payment-grabpay" style={{ maskImage: `url("${paymentAsset("grabpay-white.svg")}")` }}/>
    </span>
    <span className="footer-payment-chip">
      <img className="footer-payment-mark footer-payment-paynow" src={paymentAsset("paynow.svg")} alt="PayNow"/>
    </span>
  </div>;
}

function FooterColumn({
  title,
  area,
  wide,
  collapsible = true,
  children,
}: {
  title: string;
  area: string;
  wide: boolean;
  collapsible?: boolean;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const expanded = wide || !collapsible || open;

  return (
    <section className={`footer-column footer-column-${area}`}>
      <h2 className="footer-column-heading">
        {wide || !collapsible ? title : <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen(value => !value)}
        >
          {title}
          <span className="footer-accordion-indicator" aria-hidden="true">{open ? "−" : "+"}</span>
        </button>}
      </h2>
      <div id={id} className={`footer-column-panel ${expanded ? "is-expanded" : ""}`} inert={!expanded} aria-hidden={!expanded}>
        <div className="footer-column-clip"><div className="footer-column-content">{children}</div></div>
      </div>
    </section>
  );
}

export function SiteFooter({ colourway = true }: { colourway?: boolean }) {
  const { openFaq } = useFaqDrawer();
  const { openCareGuide } = useCareGuideDrawer();
  const { openPolicy } = usePolicyDrawer();
  const [wide, setWide] = useState(() => window.matchMedia("(min-width: 1024px)").matches);

  useEffect(() => {
    const media = window.matchMedia("(min-width: 1024px)");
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
          <div className="footer-brand-meta">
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
            </nav>
          </div>
        </div>

        <FooterColumn title="Find your piece" area="shop" wide={wide}>
          <nav aria-label="Find your piece">
            <ul className="footer-links">
              <li><Link href="/shop">Shop all</Link></li>
              <li><Link href="/new-in">New in</Link></li>
              <li><a href={`${import.meta.env.BASE_URL}#loras-picks`}>Lora's picks</a></li>
              <li><Link href="/gift-guide">Gift guide</Link></li>
            </ul>
          </nav>
        </FooterColumn>

        <FooterColumn title="Good to know" area="good" wide={wide}>
          <nav aria-label="Good to know">
            <ul className="footer-links">
              <li>
                <a
                  href={`${import.meta.env.BASE_URL}shipping-delivery`}
                  onClick={(event) => {
                    if (!event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey && event.button === 0) {
                      event.preventDefault();
                      openPolicy("shipping", event.currentTarget);
                    }
                  }}
                  data-testid="footer-shipping-trigger"
                >
                  Shipping &amp; delivery
                </a>
              </li>
              <li>
                <a
                  href={`${import.meta.env.BASE_URL}returns-exchanges`}
                  onClick={(event) => {
                    if (!event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey && event.button === 0) {
                      event.preventDefault();
                      openPolicy("returns", event.currentTarget);
                    }
                  }}
                  data-testid="footer-returns-trigger"
                >
                  Returns &amp; exchanges
                </a>
              </li>
              <li><Link href="/size-guide">Size guide</Link></li>
              <li>
                <a
                  href={`${import.meta.env.BASE_URL}care-guide`}
                  onClick={(event) => {
                    if (!event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey && event.button === 0) {
                      event.preventDefault();
                      openCareGuide(event.currentTarget);
                    }
                  }}
                  data-testid="footer-care-guide-trigger"
                >
                  Care guide
                </a>
              </li>
              <li>
                <a
                  href={`${import.meta.env.BASE_URL}faq`}
                  onClick={(event) => {
                    if (!event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey && event.button === 0) {
                      event.preventDefault();
                      openFaq(event.currentTarget);
                    }
                  }}
                  data-testid="footer-faq-trigger"
                >
                  FAQ
                </a>
              </li>
            </ul>
          </nav>
        </FooterColumn>

        <FooterColumn title="Here for you" area="help" wide={wide} collapsible={false}>
          <p className="footer-intro">I'm just a message away.</p>
          <div className="footer-contact-row">
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="footer-contact-link"
              aria-label="Say hello! Message Lora on WhatsApp"
            >
              <SiWhatsapp aria-hidden="true" />
              <span>Say hello!</span>
            </a>
            {typeof CONTACT_EMAIL === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(CONTACT_EMAIL.trim()) && (
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="footer-contact-link"
                aria-label="Email Lora"
              >
                <Mail strokeWidth={1.5} aria-hidden="true" />
                <span className="sr-only">Email Lora</span>
              </a>
            )}
          </div>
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
            <PaymentMarks/>
          </div>
          <p className="footer-preview-note">Preview site — details not final.</p>
        </div>
      </div>
    </footer>
  );
}
