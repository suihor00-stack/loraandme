import { useEffect, useRef, useState } from "react";
import "./campaign-banner.css";

// Replace only this image source, alt text and focal points when the next
// campaign is supplied. See brand-assets/campaign-photo-brief.md.
const campaignImage = {
  src: `${import.meta.env.BASE_URL}images/v2-hero.jpg`,
  alt: "A fine gold pendant worn with an open ivory shirt in natural light",
};

// Keep SPA navigation back to the homepage from replaying the push-in.
let campaignEnteredThisPage = false;

export function CampaignBanner() {
  const banner = useRef<HTMLElement>(null);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [hasEntered, setHasEntered] = useState(campaignEnteredThisPage);
  const [holdFinalScale] = useState(campaignEnteredThisPage);

  useEffect(() => {
    if (!imageLoaded || hasEntered || !banner.current) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && entry.intersectionRatio >= .5) {
        campaignEnteredThisPage = true;
        setHasEntered(true);
        observer.disconnect();
      }
    }, { threshold: .5 });
    observer.observe(banner.current);
    return () => observer.disconnect();
  }, [imageLoaded, hasEntered]);

  return <section ref={banner} id="campaign" className="home-campaign relative isolate h-[440px] overflow-hidden sm:h-[460px] md:h-[65vh]" aria-label="Everyday jewellery" data-testid="section-campaign">
    <img src={campaignImage.src} alt={campaignImage.alt} loading="lazy" onLoad={() => setImageLoaded(true)} data-push-in={hasEntered} data-hold-final={holdFinalScale} className="campaign-photo absolute inset-0 -z-20 h-full w-full object-cover object-[center_44%] md:object-[center_42%]"/>
  </section>;
}
