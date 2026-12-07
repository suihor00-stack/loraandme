import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";

// Replace only this image source, alt text and focal points when the next
// campaign is supplied. See brand-assets/campaign-photo-brief.md.
const campaignImage = {
  src: `${import.meta.env.BASE_URL}images/v2-hero.jpg`,
  alt: "A fine gold pendant worn with an open ivory shirt in natural light",
};

export function CampaignBanner() {
  const banner = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: banner, offset: ["start end", "end start"] });
  const disappearingOpacity = useTransform(scrollYProgress, [0, .35, 1], [1, 1, .15]);

  return <section ref={banner} id="campaign" className="home-campaign relative isolate flex h-[65svh] items-end overflow-hidden px-5 py-12 text-[#F8F1E6] md:h-[65vh] md:px-[8vw] md:py-16" aria-label="Everyday jewellery" data-testid="section-campaign">
    <img src={campaignImage.src} alt={campaignImage.alt} loading="lazy" className="absolute inset-0 -z-20 h-full w-full object-cover object-[center_45%] md:object-[center_42%]"/>
    <div aria-hidden="true" className="campaign-text-shade absolute inset-0 -z-10"/>
    <h2 className="campaign-copy">
      <span className="campaign-stays">Put it on in the morning.</span>
      <motion.em className="campaign-disappears" style={{ opacity: reducedMotion ? 1 : disappearingOpacity }} data-testid="text-campaign-disappears">Forget it's there.</motion.em>
    </h2>
  </section>;
}
