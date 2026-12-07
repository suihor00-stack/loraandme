import { useEffect, useId, useState, type ReactNode } from "react";
import { ChevronDown, Instagram } from "lucide-react";
import { SiWhatsapp } from "react-icons/si";
import { Link } from "wouter";
import { INSTAGRAM_URL } from "@/data/products";
import { WHATSAPP_URL } from "@/data/site-links";
import { BrandLogo } from "@/components/brand-logo";
import "./site-footer.css";

function PaymentMarks() {
  return <div className="footer-payment-marks" aria-label="Payment methods shown for preview">
    <span role="img" aria-label="Visa" className="footer-payment-chip"><span className="text-xs font-extrabold italic text-[#1A1F71]">VISA</span></span>
    <span role="img" aria-label="Mastercard" className="footer-payment-chip"><svg width="30" height="18" viewBox="0 0 30 18" aria-hidden="true"><circle cx="11" cy="9" r="8" fill="#EB001B"/><circle cx="19" cy="9" r="8" fill="#F79E1B"/><path d="M15 2.7a8 8 0 0 1 0 12.6 8 8 0 0 1 0-12.6z" fill="#FF5F00"/></svg></span>
    <span role="img" aria-label="FPX" className="footer-payment-chip"><span className="text-xs font-black"><span className="text-[#1B3A6B]">FP</span><span className="text-[#E0A31B]">X</span></span></span>
    <span role="img" aria-label="Touch 'n Go eWallet" className="footer-payment-chip"><span className="flex items-center gap-0.5 text-[#005ABB]"><span className="grid h-3 w-3 place-items-center rounded-full bg-[#005ABB] text-[5px] font-bold text-white">TnG</span><span className="text-[8px] font-semibold">eWallet</span></span></span>
    <span role="img" aria-label="GrabPay" className="footer-payment-chip"><span className="text-[10px] font-bold text-[#00A957]">GrabPay</span></span>
    <span role="img" aria-label="PayNow" className="footer-payment-chip"><span className="whitespace-nowrap text-[10px] font-extrabold text-[#3D2C29]"><span className="text-[#7B1E7A]">Pay</span>Now</span></span>
  </div>;
}

function FooterColumn({ title, area, wide, children }: { title: string; area: string; wide: boolean; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return <section className={`footer-column footer-column-${area}`}>
    <h2 className="footer-column-heading">
      {wide ? title : <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(value => !value)}>
        {title}<ChevronDown size={16} aria-hidden="true" className={open ? "is-open" : ""}/>
      </button>}
    </h2>
    <div id={id} hidden={!wide && !open} className="footer-column-content">{children}</div>
  </section>;
}

export function SiteFooter({ colourway = true }: { colourway?: boolean }) {
  const [wide, setWide] = useState(() => window.matchMedia("(min-width: 768px)").matches);
  useEffect(() => {
    const media = window.matchMedia("(min-width: 768px)");
    const update = () => setWide(media.matches);
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  return <footer id="site-footer" className={`refined-footer ${colourway ? "site-footer-burgundy" : ""}`}>
    <div className="footer-main">
      <div className="footer-brand">
        <Link href="/" className="footer-brand-logo"><BrandLogo footer colourway={colourway}/></Link>
        <p className="footer-brand-line">From my drawer to yours.<br/>For Malaysia and Singapore.</p>
      </div>
      <FooterColumn title="Find your piece" area="shop" wide={wide}>
        <nav aria-label="Find your piece"><ul className="footer-links">
          <li><Link href="/shop">Shop all</Link></li>
          <li><Link href="/new-in">New in</Link></li>
          <li><Link href="/necklaces">Necklaces</Link></li>
          <li><Link href="/earrings">Earrings</Link></li>
          <li><Link href="/rings">Rings</Link></li>
          <li><Link href="/bracelets">Bracelets</Link></li>
          <li><Link href="/gift-guide">Gift guide</Link></li>
        </ul></nav>
      </FooterColumn>
      <FooterColumn title="Here for you" area="help" wide={wide}>
        <p className="footer-intro">Questions, sizing, or just can't decide? <span className="footer-keep-together">Message me.</span></p>
        <nav aria-label="Here for you"><ul className="footer-links">
          <li><Link href="/shipping-delivery">Shipping &amp; delivery</Link></li>
          <li><Link href="/returns-exchanges">Returns &amp; exchanges</Link></li>
          <li><Link href="/size-guide">Size guide</Link></li>
          <li><Link href="/care-guide">Care guide</Link></li>
          <li><Link href="/faq">FAQ</Link></li>
        </ul></nav>
        <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className="footer-whatsapp"><SiWhatsapp size={15} aria-hidden="true"/> +60 11-2672 1275<span className="sr-only">, opens WhatsApp in a new tab</span></a>
        <p className="footer-email">Email: [email address placeholder]</p>
        <p className="footer-response">Mon–Fri, 10am–6pm. I usually reply <span className="footer-keep-together">within a day.</span></p>
      </FooterColumn>
      <FooterColumn title="Get to know me" area="about" wide={wide}>
        <nav aria-label="Get to know me"><ul className="footer-links">
          <li><a href={`${import.meta.env.BASE_URL}#story`}>Our story</a></li>
          <li><a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer"><Instagram size={14} aria-hidden="true"/> Instagram<span className="sr-only">, opens in a new tab</span></a></li>
          <li><Link href="/tiktok">TikTok</Link></li>
          <li><Link href="/shopee-store">Shopee store <span className="footer-link-placeholder">[link placeholder]</span></Link></li>
        </ul></nav>
      </FooterColumn>
      <section className="footer-payments" aria-label="Payments">
        <h2>We accept</h2><PaymentMarks/>
      </section>
    </div>
    <div className="footer-bottom">
      <div className="footer-bottom-inner">
        <div className="footer-legal" aria-label="Legal information">
          <span>© 2026 Lora &amp; Me</span><span aria-hidden="true">·</span>
          <span>SSM [registration no.]</span><span aria-hidden="true">·</span>
          <Link href="/privacy-policy">Privacy policy</Link><span aria-hidden="true">·</span>
          <Link href="/terms">Terms</Link><span aria-hidden="true">·</span>
          <Link href="/returns-exchanges">Returns</Link>
        </div>
        <p className="footer-preview-note">Preview: sample products/prices; MY free shipping over RM150, SG shipping &amp; 7-day exchanges unconfirmed; payment logos illustrative, checkout not live; email/TikTok/Shopee/SSM details pending.</p>
      </div>
    </div>
  </footer>;
}
