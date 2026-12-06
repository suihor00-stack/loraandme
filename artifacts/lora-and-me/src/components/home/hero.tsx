import { ArrowDown } from "lucide-react";

const image = (file: string) => `${import.meta.env.BASE_URL}images/${file}`;
const brand = `${import.meta.env.BASE_URL}brand/logo-stacked-ivory.svg`;

export function HomeHero() {
  return <section className="home-hero relative flex min-h-[100svh] items-end overflow-hidden text-[#F7F3EE]" aria-label="Lora & Me">
    <img src={image("v2-hero.jpg")} alt="A woman wearing a fine gold necklace in soft morning light" className="absolute inset-0 h-full w-full object-cover object-[54%_center]"/>
    <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(27,33,23,.23),transparent_72%),linear-gradient(0deg,rgba(31,37,26,.5),transparent_68%)]"/>
    <div className="relative z-10 w-full px-6 pb-[12vh] pt-40 sm:px-10 md:px-[8vw] md:pb-[13vh]">
      <img className="home-hero__mark block h-auto w-[min(60vw,860px)] origin-left" src={brand} alt="Lora & Me"/>
      <p className="mt-6 text-sm tracking-[.08em] text-[#F7F3EE]/90 sm:text-base">Jewellery for being you.</p>
      <a href="#drawer" className="mt-7 inline-flex min-h-12 items-center gap-3 border border-[#F7F3EE]/70 px-5 text-sm transition-colors hover:bg-[#F7F3EE] hover:text-[#35402C] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D1BE9D]" data-testid="link-open-drawer">
        Open my drawer <ArrowDown size={15} aria-hidden="true"/>
      </a>
    </div>
    <span className="absolute bottom-7 right-6 hidden text-[10px] uppercase tracking-[.2em] text-[#F7F3EE]/75 md:block">An everyday kind of lovely · MY / SG</span>
  </section>;
}
