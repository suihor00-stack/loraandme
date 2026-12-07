// Replace only this image source, alt text and focal points when the next
// campaign is supplied. See brand-assets/campaign-photo-brief.md.
const campaignImage = {
  src: `${import.meta.env.BASE_URL}images/v2-hero.jpg`,
  alt: "A fine gold pendant worn with an open ivory shirt in natural light",
};

export function CampaignBanner() {
  return <section id="campaign" className="home-campaign relative isolate h-[65svh] overflow-hidden md:h-[65vh]" aria-label="Everyday jewellery" data-testid="section-campaign">
    <img src={campaignImage.src} alt={campaignImage.alt} loading="lazy" className="absolute inset-0 -z-20 h-full w-full object-cover object-[center_45%] md:object-[center_42%]"/>
  </section>;
}
