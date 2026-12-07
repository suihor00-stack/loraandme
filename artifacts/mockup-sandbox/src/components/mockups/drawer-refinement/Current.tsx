import { DrawerEdit } from "./_CurrentDrawer";
import "./_group.css";

export function Current() {
  return <div className="home-burgundy-colorway">
    <section id="drawer" className="overflow-hidden pb-14 pt-16 md:pb-24 md:pt-24" data-testid="section-drawer">
      <div className="home-drawer-heading mb-8 flex items-end justify-between gap-5 px-5 md:mb-10 md:pl-[10vw] md:pr-[8vw]">
        <div>
          <p className="label text-[#6B6E4A]">A few things I reach for</p>
          <h2 className="mt-3 max-w-[12ch] text-4xl leading-[.97] tracking-[-.045em] md:text-6xl">Inside my <em className="serif-accent">drawer.</em></h2>
        </div>
      </div>
      <DrawerEdit imageSrc="/__mockup/images/drawer.jpg" price={product => `RM${product.price.toFixed(2)}`} add={() => {}}/>
    </section>
  </div>;
}
