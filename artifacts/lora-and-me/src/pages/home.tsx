import { useEffect } from "react";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader, BagPanel } from "@/components/site-header";
import { HomeHero } from "@/components/home/hero";
import { DrawerSection } from "@/components/home/drawer";
import { OccasionChat } from "@/components/home/occasion-chat";
import { HomeClosing } from "@/components/home/closing";

export default function Home() {
  useEffect(() => {
    document.title = "Lora & Me — Jewellery for being you";
    const meta = document.querySelector('meta[name="description"]') || document.head.appendChild(Object.assign(document.createElement("meta"), { name: "description" }));
    meta.setAttribute("content", "A little personal drawer of everyday jewellery, chosen for Malaysia and Singapore.");
    const scrollToHash = () => {
      const hash = window.location.hash.slice(1);
      const target = document.getElementById(hash === "picks" ? "drawer" : hash);
      target?.scrollIntoView({ behavior: "instant" as ScrollBehavior, block: "start" });
    };
    const frame = requestAnimationFrame(scrollToHash);
    window.addEventListener("hashchange", scrollToHash);
    return () => { cancelAnimationFrame(frame); window.removeEventListener("hashchange", scrollToHash); };
  }, []);

  return <div className="min-h-[100dvh] overflow-x-clip bg-[#F7F3EE] text-[#2E2622]">
    <SiteHeader overlay/>
    <main id="top">
      <HomeHero/>
      <DrawerSection/>
      <OccasionChat/>
      <HomeClosing/>
    </main>
    <SiteFooter/><BagPanel/>
  </div>;
}
