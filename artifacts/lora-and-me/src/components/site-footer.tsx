import { Instagram } from "lucide-react";
import { SiWhatsapp } from "react-icons/si";
import { Link } from "wouter";
import { useState } from "react";
import { INSTAGRAM_URL } from "@/data/products";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { BrandLogo } from "@/components/brand-logo";

export type FooterPreview = "shipping" | "care" | "contact" | "whatsapp" | "ssm";

function PaymentMarks() {
  return <div className="flex flex-wrap gap-2" aria-label="Planned payment methods">
    <span aria-label="Visa" className="grid h-8 min-w-[54px] place-items-center rounded border border-[#2E2622]/10 bg-[#F7F3EE] px-2 text-sm font-extrabold italic text-[#1A1F71]">VISA</span>
    <span role="img" aria-label="Mastercard" className="grid h-8 min-w-[54px] place-items-center rounded border border-[#2E2622]/10 bg-[#F7F3EE] px-2"><svg width="30" height="18" viewBox="0 0 30 18" aria-hidden><circle cx="11" cy="9" r="8" fill="#EB001B"/><circle cx="19" cy="9" r="8" fill="#F79E1B"/><path d="M15 2.7a8 8 0 0 1 0 12.6 8 8 0 0 1 0-12.6z" fill="#FF5F00"/></svg></span>
    <span aria-label="FPX" className="grid h-8 min-w-[54px] place-items-center rounded border border-[#2E2622]/10 bg-[#F7F3EE] px-2 text-sm font-black"><span><span className="text-[#1B3A6B]">FP</span><span className="text-[#E0A31B]">X</span></span></span>
    <span role="img" aria-label="Touch 'n Go eWallet" className="inline-flex h-8 min-w-[54px] items-center justify-center gap-1 rounded border border-[#2E2622]/10 bg-[#F7F3EE] px-2"><span className="grid h-4 w-4 place-items-center rounded-full bg-[#005ABB] text-[6px] font-bold text-white">TnG</span><span className="text-[9px] font-semibold text-[#005ABB]">eWallet</span></span>
    <span aria-label="GrabPay" className="grid h-8 min-w-[54px] place-items-center rounded border border-[#2E2622]/10 bg-[#F7F3EE] px-2 text-xs font-bold text-[#00A957]">GrabPay</span>
    <span aria-label="PayNow" className="grid h-8 min-w-[54px] place-items-center rounded border border-[#2E2622]/10 bg-[#F7F3EE] px-2 text-xs font-extrabold"><span className="whitespace-nowrap text-[#3D2C29]"><span className="text-[#7B1E7A]">Pay</span>Now</span></span>
  </div>;
}

const previews: Record<FooterPreview, { title: string; body: string }> = {
  shipping: { title: "Shipping & returns", body: "Sample policy only: free shipping in Malaysia over RM150, ships to Singapore, and a 7-day exchange. These details are not confirmed or in operation." },
  care: { title: "Care guide", body: "Sample guidance: keep pieces dry when you can, store them separately, and wipe gently with a soft cloth. Care advice will be verified alongside product specifications." },
  contact: { title: "Contact Lora", body: "Instagram is the working contact for this preview. Founder photo and other contact details are pending." },
  whatsapp: { title: "WhatsApp · pending", body: "WhatsApp ordering is not set up and there is no number to message yet. Instagram is available instead." },
  ssm: { title: "Business registration", body: "SSM registration details will be listed here when confirmed. This preview does not display a registration number." },
};

export function SiteFooter({ colourway = false }: { colourway?: boolean }) {
  const [preview, setPreview] = useState<FooterPreview | null>(null);
  return <>
  <footer className={`border-t border-[#2E2622]/10 bg-[#E6E4D6]/50 ${colourway ? "site-footer-burgundy" : ""}`}>
    <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 sm:grid-cols-2 md:px-10 lg:grid-cols-4">
      <div><Link href="/" className="inline-flex"><BrandLogo footer colourway={colourway} /></Link><p className="mt-3 max-w-xs text-sm text-[#2E2622]/65">Little pieces, everyday you. For Malaysia and Singapore.</p><p className="mt-3 max-w-xs text-xs leading-relaxed text-[#2E2622]/55">Sample policies: free MY shipping over RM150, ships to Singapore, 7-day exchange. Not confirmed.</p></div>
      <div><p className="mb-4 font-semibold">Find your piece</p><div className="flex flex-col gap-3 text-sm"><Link href="/shop">Shop all pieces</Link><Link href="/#picks">Lora’s picks</Link><Link href="/gift-guide">Gift guide</Link><Link href="/#story">Our story</Link></div></div>
      <div><p className="mb-4 font-semibold">A hand, if you need one</p><div className="flex flex-col items-start gap-3 text-sm">
         <button onClick={() => setPreview("shipping")}>Shipping &amp; returns</button><button onClick={() => setPreview("care")}>Care guide</button><button onClick={() => setPreview("contact")}>Contact</button>
        <button onClick={() => setPreview("whatsapp")} className="inline-flex items-center gap-2"><SiWhatsapp className="text-[#6B6E4A]"/> WhatsApp · pending</button>
        <a href={INSTAGRAM_URL} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2"><Instagram size={14}/> Instagram</a>
      </div></div>
      <div><p className="mb-4 font-semibold">Payments planned</p><PaymentMarks/><p className="mt-3 text-xs text-[#2E2622]/60">Payment options shown as a preview. Checkout isn’t live.</p></div>
    </div>
    <div className="border-t border-[#2E2622]/10"><div className="mx-auto flex max-w-7xl flex-col justify-between gap-2 px-5 py-5 text-xs text-[#2E2622]/55 sm:flex-row md:px-10">
      <button onClick={() => setPreview("ssm")} className="text-left underline underline-offset-2">SSM business registration: placeholder, pending</button><span>Design preview. Products, prices and policies are samples.</span>
    </div></div>
  </footer>
  <Dialog open={!!preview} onOpenChange={(open) => !open && setPreview(null)}>
    <DialogContent className="max-w-md border-none bg-[#F7F3EE] p-8">
      {preview && <><DialogTitle className="text-2xl font-semibold">{previews[preview].title}</DialogTitle><DialogDescription className="leading-relaxed text-[#2E2622]/70">{previews[preview].body}</DialogDescription>
        {(preview === "contact" || preview === "whatsapp") && <a href={INSTAGRAM_URL} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-2 text-sm font-semibold underline underline-offset-4"><Instagram size={15}/> Message on Instagram</a>}
      </>}
    </DialogContent>
  </Dialog>
  </>;
}
