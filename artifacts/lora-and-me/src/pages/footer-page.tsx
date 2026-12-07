import { useEffect } from "react";
import { Link } from "wouter";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { footerPages } from "@/data/footer-pages";
import { WHATSAPP_URL } from "@/data/site-links";
import { SiteHeader, BagPanel } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

export default function FooterPage({ slug }: { slug: string }) {
  const page = footerPages[slug];
  useEffect(() => {
    const previous = document.documentElement.getAttribute("data-colourway");
    document.documentElement.setAttribute("data-colourway", "burgundy");
    document.title = `${page.title} | Lora & Me`;
    document.querySelector('meta[name="description"]')?.setAttribute("content", page.description);
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    return () => {
      if (previous === null) document.documentElement.removeAttribute("data-colourway");
      else document.documentElement.setAttribute("data-colourway", previous);
    };
  }, [page]);
  const shopHref = page.shopCategory ? `/shop?category=${page.shopCategory}` : "/shop";
  return <div className="home-burgundy-colorway min-h-screen bg-[#F8F1E6] text-[#3D2C29]">
    <SiteHeader/>
    <main className="mx-auto min-h-[55vh] max-w-7xl px-5 py-16 md:px-10 md:py-24">
      <Link href="/" className="inline-flex min-h-11 items-center gap-2 text-sm text-[#582D40] underline underline-offset-4"><ArrowLeft size={15}/> Back home</Link>
      <h1 className="mt-7 text-4xl font-medium tracking-[-.035em] text-[#582D40] md:text-6xl">{page.title}</h1>
      <p className="mt-6 max-w-xl text-base leading-relaxed">{page.description}</p>
      {slug === "contact" && <div className="mt-8 text-base leading-relaxed">
        <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 text-[#582D40] underline underline-offset-4">
          WhatsApp: +60 11-2672 1275 <ArrowUpRight size={14} aria-hidden="true"/>
          <span className="sr-only">, opens in a new tab</span>
        </a>
        <p className="mt-4">Mon–Fri, 10am–6pm. I usually reply within a day.</p>
      </div>}
      <div className="mt-8 flex flex-wrap gap-x-8 gap-y-3 text-sm text-[#582D40]">
        <Link href={shopHref} className="inline-flex min-h-11 items-center underline underline-offset-4">{page.shopCategory ? `Browse ${page.title.toLowerCase()}` : "Browse all pieces"}</Link>
        <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 underline underline-offset-4">Message me <ArrowUpRight size={14}/><span className="sr-only"> on WhatsApp, opens in a new tab</span></a>
      </div>
    </main>
    <SiteFooter/><BagPanel/>
  </div>;
}
