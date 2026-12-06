import { useEffect, useState } from "react";
import { ArrowDownRight, ArrowRight, ArrowUpRight, Check, Menu, Search, ShoppingBag, X } from "lucide-react";

const root = "/__mockup/images/";
const products = [
  { id: "little-heart", name: "Fine Pendant Necklace", rm: 49, sgd: 15, image: "v2-p-necklace.jpg" },
  { id: "layer-set", name: "Two-Layer Chain Set", rm: 69, sgd: 21, image: "v2-neck.jpg" },
  { id: "huggie-hoops", name: "Mini Huggie Hoops", rm: 29, sgd: 9, image: "v2-ear.jpg" },
  { id: "pearl-drop", name: "Pearl Drop Earrings", rm: 39, sgd: 12, image: "v2-p-earrings.jpg" },
  { id: "pearl-ring", name: "Single Pearl Ring", rm: 32, sgd: 10, image: "v2-p-rings.jpg" },
  { id: "stack-trio", name: "Stacking Ring Trio", rm: 45, sgd: 14, image: "p-rings.jpg" },
  { id: "starry-bracelet", name: "Fine Chain Bracelet", rm: 35, sgd: 11, image: "v2-p-bracelet.jpg" },
  { id: "dome-ring", name: "Soft Dome Ring", rm: 38, sgd: 12, image: "v2-hand.jpg" },
  { id: "pearl-bracelet", name: "Pearl Bead Bracelet", rm: 42, sgd: 13, image: "v2-wrist.jpg" },
  { id: "name-bar", name: "Slim Bar Necklace", rm: 55, sgd: 17, image: "p-necklace.jpg" },
  { id: "charm-bundle", name: "Charm Bracelet", rm: 42, sgd: 13, image: "p-bracelet.jpg" },
];
const picks = ["little-heart", "pearl-drop", "stack-trio", "starry-bracelet", "huggie-hoops", "layer-set"];
const hotspots = [
  { id: "little-heart", x: 40, y: 36 },
  { id: "layer-set", x: 47, y: 51 },
  { id: "huggie-hoops", x: 62, y: 45 },
  { id: "pearl-drop", x: 77, y: 54 },
  { id: "pearl-ring", x: 62, y: 61 },
  { id: "stack-trio", x: 62, y: 75 },
];
const plans = ["Work", "Date", "Coffee with friends"] as const;
type Plan = typeof plans[number];
const recommendations: Record<Plan, { note: string; ids: string[] }> = {
  Work: { note: "A clean line, a little shine — then you’re out the door.", ids: ["dome-ring", "pearl-bracelet", "name-bar"] },
  Date: { note: "Keep it easy; let one small detail do the talking.", ids: ["pearl-ring", "charm-bundle", "pearl-drop"] },
  "Coffee with friends": { note: "Something you can forget you’re wearing, in the best way.", ids: ["huggie-hoops", "little-heart", "stack-trio"] },
};
const product = (id: string) => products.find((item) => item.id === id)!;

export function Homepage() {
  const [currency, setCurrency] = useState<"RM" | "SGD">("RM");
  const [bag, setBag] = useState<string[]>([]);
  const [bagOpen, setBagOpen] = useState(false);
  const [hot, setHot] = useState<string | null>(null);
  const [activeSpot, setActiveSpot] = useState<string | null>(null);
  const [choice, setChoice] = useState<Plan | null>(null);
  const [reply, setReply] = useState<Plan | null>(null);
  const [typing, setTyping] = useState(false);
  const [giftOpen, setGiftOpen] = useState(false);
  const [faqOpen, setFaqOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [email, setEmail] = useState("");
  const [emailSent, setEmailSent] = useState(false);
  const [heroVisible, setHeroVisible] = useState(true);
  const [added, setAdded] = useState<string | null>(null);

  useEffect(() => {
    const hero = document.getElementById("v2-hero");
    if (!hero || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(([entry]) => setHeroVisible(entry.isIntersecting), { threshold: 0 });
    observer.observe(hero);
    return () => observer.disconnect();
  }, []);

  const price = (item: typeof products[number]) => `${currency === "RM" ? "RM" : "SGD"} ${currency === "RM" ? item.rm : item.sgd}`;
  const add = (id: string) => {
    setBag((current) => [...current, id]);
    setAdded(id);
    window.setTimeout(() => setAdded((current) => current === id ? null : current), 1400);
  };
  const choose = (plan: Plan) => {
    setChoice(plan);
    setReply(null);
    setTyping(true);
    window.setTimeout(() => {
      setReply(plan);
      setTyping(false);
    }, 1000);
  };

  const selected = activeSpot ? product(activeSpot) : null;
  const visiblePicks = picks.map(product);

  return (
    <main className="min-h-screen overflow-x-clip bg-[#F8F1E6] text-[#3D2C29]" style={{ fontFamily: "'DM Sans', sans-serif" }}>
      <header className={`fixed inset-x-0 top-0 z-40 transition-colors duration-500 ${heroVisible ? "border-b border-[#F5E5A8]/20 bg-[linear-gradient(180deg,rgba(61,27,44,.84)_0%,rgba(61,27,44,.15)_100%)] text-[#F8F1E6]" : "border-b border-[#66364D]/15 bg-[#F8F1E6]/95 text-[#3D2C29] shadow-[0_8px_26px_rgba(61,44,41,.07)] backdrop-blur-md"}`}>
        <div className="mx-auto flex h-[74px] max-w-[1600px] items-center justify-between gap-5 px-5 md:px-10">
          <a href="#top" className={`flex shrink-0 items-center overflow-hidden transition-all duration-500 ${heroVisible ? "w-0 opacity-0" : "w-[116px] opacity-100"}`} aria-label="Lora & Me home">
          <img src={`${root}lora-v2-burgundy-logo-stacked-olive.svg`} alt="Lora & Me" className="h-11 w-auto max-w-none"/>
          </a>
          <button onClick={() => setMenuOpen((open) => !open)} className="inline-flex min-h-11 items-center gap-2 text-xs tracking-[.16em] uppercase md:hidden" aria-label="Toggle menu"><Menu size={18}/><span className="sr-only">Menu</span></button>
          <nav className={`${menuOpen ? "absolute left-4 right-4 top-[66px] grid gap-0 border border-[#66364D]/15 bg-[#F8F1E6] p-4 text-[#3D2C29] shadow-xl" : "hidden"} md:static md:flex md:items-center md:gap-8 md:border-0 md:bg-transparent md:p-0 md:shadow-none`}>
            <a href="#drawer" onClick={() => setMenuOpen(false)} className="border-b border-[#66364D]/10 py-3 text-sm md:border-0 md:py-2">Shop</a>
            <button onClick={() => { setGiftOpen(true); setMenuOpen(false); }} className="border-b border-[#66364D]/10 py-3 text-left text-sm md:border-0 md:py-2">Gift guide</button>
            <a href="#story" onClick={() => setMenuOpen(false)} className="border-b border-[#66364D]/10 py-3 text-sm md:border-0 md:py-2">Our story</a>
            <button onClick={() => { setFaqOpen(true); setMenuOpen(false); }} className="py-3 text-left text-sm md:py-2">FAQ</button>
          </nav>
          <div className="ml-auto flex shrink-0 items-center gap-1 sm:gap-3">
            <div className={`hidden items-center gap-1 text-[10px] sm:flex ${heroVisible ? "text-[#F8F1E6]/90" : "text-[#66364D]"}`}>
              {(["RM", "SGD"] as const).map((item) => <button key={item} onClick={() => setCurrency(item)} className={`px-2 py-1.5 transition-colors ${currency === item ? "border-b border-current text-current" : "opacity-55 hover:opacity-100"}`}>{item}</button>)}
            </div>
            <button onClick={() => setSearchOpen((open) => !open)} aria-label="Search" className="grid h-10 w-10 place-items-center"><Search size={17} strokeWidth={1.5}/></button>
            <button onClick={() => setBagOpen((open) => !open)} aria-label={`Open bag, ${bag.length} items`} className="relative grid h-10 w-10 place-items-center"><ShoppingBag size={17} strokeWidth={1.5}/>{bag.length > 0 && <span className="absolute right-0 top-0 grid h-4 min-w-4 place-items-center rounded-full bg-[#66364D] px-1 text-[9px] text-[#F5E5A8]">{bag.length}</span>}</button>
            {searchOpen && <form onSubmit={(event) => { event.preventDefault(); setSearchOpen(false); document.getElementById("picks")?.scrollIntoView({ behavior: "smooth" }); }} className="absolute right-5 top-[66px] flex w-[min(350px,calc(100vw-2.5rem))] items-center gap-2 border border-[#66364D]/15 bg-[#F8F1E6] px-3 py-2 text-[#3D2C29] shadow-lg md:right-10">
              <input autoFocus value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Find your piece" className="min-w-0 flex-1 bg-transparent py-2 text-sm outline-none"/>
              <button aria-label="Submit search"><ArrowRight size={15}/></button>
            </form>}
            {bagOpen && <div className="absolute right-5 top-[66px] w-[min(360px,calc(100vw-2.5rem))] border border-[#66364D]/15 bg-[#F8F1E6] p-5 text-[#3D2C29] shadow-xl md:right-10">
              <div className="flex items-center justify-between"><p className="font-['Playfair_Display'] text-2xl">Your bag <span className="text-sm">({bag.length})</span></p><button onClick={() => setBagOpen(false)} aria-label="Close bag"><X size={17}/></button></div>
              {bag.length ? <div className="mt-4 max-h-72 space-y-3 overflow-auto">{bag.map((id, index) => { const item = product(id); return <div className="flex items-center gap-3 border-t border-[#66364D]/10 pt-3" key={`${id}-${index}`}><img src={`${root}lora-v2-burgundy-${item.image}`} alt="" className="h-14 w-12 object-cover"/><div className="min-w-0 flex-1"><p className="text-sm">{item.name}</p><p className="mt-1 text-xs text-[#66364D]">{price(item)}</p></div></div>; })}</div> : <p className="mt-4 text-sm text-[#3D2C29]/75">Nothing in here yet. Let's find your piece.</p>}
              <p className="mt-4 border-t border-[#66364D]/10 pt-3 text-xs text-[#3D2C29]/65">A design preview · checkout is not live.</p>
            </div>}
          </div>
        </div>
      </header>

      <section id="v2-hero" className="relative isolate flex min-h-[100svh] items-end overflow-hidden bg-[#66364D] text-[#F8F1E6]">
        <img src={`${root}lora-v2-burgundy-v2-wide.jpg`} alt="Sunlit gold jewellery, worn close against skin" className="absolute inset-0 -z-20 h-full w-full object-cover object-[59%_center]"/>
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(102,54,77,.94)_0%,rgba(102,54,77,.82)_24%,rgba(102,54,77,.56)_47%,rgba(102,54,77,.14)_72%,rgba(102,54,77,0)_100%),linear-gradient(0deg,rgba(102,54,77,.28)_0%,rgba(102,54,77,0)_48%)]"/>
        <div className="absolute left-5 top-1/2 -translate-y-1/2 -rotate-90 origin-left text-[9px] uppercase tracking-[.28em] text-[#F5E5A8] md:left-9">A personal edit · Malaysia / Singapore</div>
        <div className="mx-auto w-full max-w-[1600px] px-6 pb-[10svh] pt-40 md:px-[9vw]">
          <div role="img" aria-label="Lora & Me" className="mb-9 aspect-[1100/608] w-[min(68vw,700px)] bg-[#F5E5A8]" style={{ maskImage: `url(${root}lora-v2-burgundy-logo-stacked-ivory.svg)`, WebkitMaskImage: `url(${root}lora-v2-burgundy-logo-stacked-ivory.svg)`, maskSize: "contain", WebkitMaskSize: "contain", maskRepeat: "no-repeat", WebkitMaskRepeat: "no-repeat", maskPosition: "left center", WebkitMaskPosition: "left center" }} data-testid="img-hero-logo"/>
          <div className="max-w-2xl border-l border-[#F5E5A8]/85 pl-5 md:pl-7">
            <h1 className="font-['Playfair_Display'] text-[clamp(2.2rem,5.8vw,5.4rem)] leading-[.94] tracking-[-.04em]">Jewellery for being you.</h1>
            <a href="#drawer" className="mt-7 inline-flex min-h-12 items-center gap-9 bg-[#F5E5A8] px-5 text-sm font-medium text-[#66364D] transition-colors hover:bg-[#F8F1E6]">
              Open my drawer <ArrowDownRight size={16} strokeWidth={1.4}/>
            </a>
          </div>
        </div>
        <div className="absolute bottom-8 right-7 hidden items-center gap-3 text-[9px] uppercase tracking-[.23em] text-[#F8F1E6]/90 sm:flex"><span className="h-px w-10 bg-[#F5E5A8]"/>Pieces that stay close</div>
      </section>

      <section id="drawer" className="scroll-mt-20 overflow-hidden bg-[linear-gradient(180deg,#F5E5A8_0px,#F5E5A8_12px,#F8F1E6_12px,#F8F1E6_100%)] pb-16 pt-20 md:pb-24 md:pt-28">
        <div className="mx-auto max-w-[1500px] px-5 md:px-[8vw]">
          <div className="mb-9 flex items-end justify-between gap-6 md:mb-12">
            <div>
              <p className="mb-3 text-[10px] uppercase tracking-[.19em] text-[#66364D]">A few things I reach for</p>
              <h2 className="font-['Playfair_Display'] text-[clamp(2.8rem,6.5vw,6.2rem)] leading-[.9] tracking-[-.05em]">Inside my <i className="font-normal text-[#66364D]">drawer.</i></h2>
            </div>
            <p className="hidden max-w-[220px] pb-1 text-sm leading-relaxed text-[#3D2C29]/75 sm:block">The pieces I keep close, and the ones I’d lend you.</p>
          </div>
          <div className="grid items-center gap-7 md:grid-cols-[minmax(0,1.6fr)_minmax(250px,.7fr)] md:gap-9">
            <div className="relative min-w-0">
              <figure className="relative m-0 aspect-square overflow-hidden bg-[#F8F1E6]">
                <img src={`${root}lora-v2-burgundy-drawer.jpg`} alt="An open drawer of gold jewellery, pearls and rings; sample placeholder image" className="absolute inset-0 h-full w-full object-cover"/>
                {hotspots.map((spot, index) => {
                  const item = product(spot.id);
                  const isHot = hot === spot.id || (!hot && activeSpot === spot.id);
                  return <button key={spot.id} type="button" aria-label={`Open ${item.name}`} aria-expanded={activeSpot === spot.id} onClick={() => setActiveSpot(spot.id)} onMouseEnter={() => setHot(spot.id)} onMouseLeave={() => setHot(null)} onFocus={() => setHot(spot.id)} onBlur={() => setHot(null)} className={`absolute z-10 grid h-11 w-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#F5E5A8] ${isHot ? "scale-110" : ""}`} style={{ left: `${spot.x}%`, top: `${spot.y}%` }}>
                    <span className="absolute h-3 w-3 rounded-full border border-[#66364D]/45 bg-[#F5E5A8] shadow-[0_1px_7px_rgba(61,44,41,.35)]"/>
                    <span className="absolute left-8 top-1/2 -translate-y-1/2 font-mono text-[9px] text-white [text-shadow:0_1px_4px_rgba(30,8,17,.9)]">{String(index + 1).padStart(2, "0")}</span>
                  </button>;
                })}
              </figure>
              {selected && <div className="absolute bottom-4 left-4 z-20 flex w-[min(300px,calc(100%_-_2rem))] items-center gap-3 bg-[#F8F1E6] p-3 text-[#3D2C29] shadow-2xl">
                <div className="min-w-0 flex-1"><p className="font-['Playfair_Display'] text-lg">{selected.name}</p><p className="mt-1 text-xs text-[#3D2C29]/70">{price(selected)}</p><button onClick={() => add(selected.id)} className="mt-2 inline-flex min-h-10 items-center gap-2 border-b border-[#66364D]/50 text-xs text-[#66364D]">{added === selected.id ? <><Check size={13}/> Good choice. I wear this one too.</> : "Add to bag"}</button></div>
                <button onClick={() => setActiveSpot(null)} className="grid h-10 w-10 shrink-0 place-items-center" aria-label="Close product detail"><X size={16}/></button>
              </div>}
            </div>
            <aside className="px-1 md:px-0">
              <p className="max-w-sm text-sm leading-relaxed text-[#3D2C29]/75">Choose a piece here, or find its number in the photo.</p>
              <ol className="mt-3 divide-y divide-[#66364D]/15">
                {hotspots.map((spot, index) => {
                  const item = product(spot.id);
                  return <li key={spot.id}><button onClick={() => setActiveSpot(spot.id)} onMouseEnter={() => setHot(spot.id)} onMouseLeave={() => setHot(null)} onFocus={() => setHot(spot.id)} onBlur={() => setHot(null)} className={`flex min-h-[58px] w-full items-center gap-3 border-b border-transparent py-2 text-left transition-colors ${hot === spot.id || activeSpot === spot.id ? "border-[#66364D]/40 text-[#66364D]" : "text-[#3D2C29]"}`}>
                    <span className="font-mono text-[10px] text-[#66364D]">{String(index + 1).padStart(2, "0")}</span><span className="min-w-0 flex-1 text-[14px] leading-snug">{item.name}</span><span className="shrink-0 text-[12px] text-[#3D2C29]/70">{price(item)}</span>
                  </button></li>;
                })}
              </ol>
              <p className="mt-3 text-[10px] text-[#3D2C29]/55">Sample image · placeholder until my own drawer photo arrives</p>
            </aside>
          </div>

          <div id="picks" className="mt-16 scroll-mt-24 border-t border-[#66364D]/20 pt-7 md:mt-24">
            <div className="mb-5 flex items-end justify-between gap-4">
              <h3 className="font-['Playfair_Display'] text-3xl tracking-[-.04em] md:text-4xl">Lora's picks</h3>
              <a href="#picks" className="inline-flex min-h-10 items-center gap-2 border-b border-[#66364D]/45 text-sm text-[#66364D]">Shop all <ArrowRight size={14}/></a>
            </div>
            <div className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4 md:gap-6">
              {visiblePicks.map((item) => <article key={item.id} className="w-[48vw] max-w-[260px] shrink-0 snap-start">
                <img src={`${root}lora-v2-burgundy-${item.image}`} alt={item.name} className="aspect-[4/5] w-full object-cover"/>
                <div className="mt-3 flex items-baseline justify-between gap-2"><span className="text-sm">{item.name}</span><span className="shrink-0 text-xs text-[#3D2C29]/70">{price(item)}</span></div>
              </article>)}
            </div>
          </div>
        </div>
      </section>

      <section id="today" className="overflow-hidden bg-[#66364D] py-16 text-[#F8F1E6] md:py-24">
        <div className="mx-auto grid max-w-[1500px] gap-9 px-5 md:grid-cols-[.8fr_1.2fr] md:gap-12 md:px-[8vw]">
          <div className="md:pt-8">
            <p className="mb-4 text-[10px] uppercase tracking-[.2em] text-[#F5E5A8]">A note before you go</p>
            <h2 className="max-w-[11ch] font-['Playfair_Display'] text-[clamp(3rem,6vw,6rem)] leading-[.9] tracking-[-.045em]">Where are you going <i className="font-normal text-[#F5E5A8]">today?</i></h2>
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-[#F8F1E6]/80">I’ll tell you what I’d reach for.</p>
          </div>
          <div className="min-w-0 border border-[#F5E5A8]/25 p-4 sm:p-7 md:p-9" aria-label="Chat with Lora">
            <div className="flex items-start gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-[#F5E5A8]/70 bg-[#66364D] font-['Playfair_Display'] text-sm italic text-[#F5E5A8]">L.</span>
              <p className="max-w-[85%] bg-[#F8F1E6] px-5 py-3.5 text-[17px] leading-relaxed text-[#3D2C29]">hey, where are you going today?</p>
            </div>
            <div className="mt-5 flex flex-wrap justify-end gap-2" role="group" aria-label="Choose your plans">
              {plans.map((plan) => <button key={plan} onClick={() => choose(plan)} aria-pressed={choice === plan} className={`min-h-12 rounded-full border border-[#F8F1E6] bg-[#F8F1E6] px-5 text-[16px] text-[#3D2C29] transition-colors hover:bg-[#F5E5A8] sm:text-[17px] ${choice === plan ? "ring-2 ring-[#F5E5A8] ring-offset-2 ring-offset-[#66364D]" : ""}`}>{plan}</button>)}
              <button onClick={() => setGiftOpen(true)} className="min-h-12 rounded-full border border-[#F8F1E6] bg-[#F8F1E6] px-5 text-[16px] text-[#3D2C29] transition-colors hover:bg-[#F5E5A8] sm:text-[17px]">Gift</button>
            </div>
            {choice && <p className="ml-auto mt-5 w-fit max-w-[85%] rounded-[18px_3px_18px_18px] bg-[#70451F] px-5 py-3.5 text-[17px] text-[#F8F1E6]">{choice}</p>}
            {typing && <div className="mt-5 flex items-center gap-3" role="status" aria-label="Lora is typing"><span className="grid h-9 w-9 place-items-center rounded-full bg-[#66364D] font-['Playfair_Display'] italic text-[#F5E5A8]">L.</span><p className="flex gap-1.5 rounded-[3px_18px_18px_18px] bg-[#F8F1E6] px-5 py-4">{[0, 1, 2].map((dot) => <span key={dot} className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#66364D]"/>)}</p></div>}
            {reply && <div className="mt-5 flex items-start gap-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#66364D] font-['Playfair_Display'] italic text-[#F5E5A8]">L.</span>
              <div className="min-w-0 flex-1">
                <p className="w-fit max-w-[90%] bg-[#F8F1E6] px-5 py-3.5 text-[17px] leading-relaxed text-[#3D2C29]">{recommendations[reply].note}</p>
                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {recommendations[reply].ids.map((id) => { const item = product(id); return <article key={id} className="grid min-w-0 grid-cols-[112px_1fr] border border-[#F5E5A8]/30 bg-[#F8F1E6]/10 sm:block">
                    <img src={`${root}lora-v2-burgundy-${item.image}`} alt={item.name} className="h-full min-h-[118px] w-full object-cover sm:aspect-[4/3] sm:h-auto"/>
                    <div className="flex min-w-0 flex-col justify-center p-3"><p className="text-sm leading-snug">{item.name}</p><div className="mt-2 flex items-center justify-between gap-2"><span className="text-xs text-[#F8F1E6]/80">{price(item)}</span><button onClick={() => add(id)} className="min-h-10 text-xs text-[#F5E5A8] underline underline-offset-4">{added === id ? "Added" : "Add to bag"}</button></div></div>
                  </article>; })}
                </div>
              </div>
            </div>}
          </div>
        </div>
      </section>

      <section id="story" className="grid gap-10 px-5 py-20 md:grid-cols-[1.2fr_.8fr] md:items-end md:px-[9vw] md:py-32">
        <div>
          <p className="mb-4 text-[10px] uppercase tracking-[.2em] text-[#66364D]">A note from Lora</p>
          <blockquote className="max-w-5xl font-['Playfair_Display'] text-[clamp(3rem,7.2vw,7.4rem)] italic leading-[.89] tracking-[-.055em] text-[#3D2C29]">“Wear what feels like <span className="text-[#66364D]">you.</span> The rest can wait.”</blockquote>
          <p className="mt-5 text-sm text-[#3D2C29]/75">— Lora</p>
        </div>
        <form onSubmit={(event) => { event.preventDefault(); setEmailSent(true); }} className="border-t border-[#66364D]/25 pt-5 md:justify-self-end md:w-full md:max-w-md">
          <p className="font-['Playfair_Display'] text-2xl">Letters from Lora</p>
          <p className="mt-2 text-sm text-[#3D2C29]/75">A small note from me, now and then.</p>
          {emailSent ? <p role="status" className="mt-5 text-sm text-[#66364D]">Preview only. Your email wasn’t saved or sent.</p> : <div className="mt-3 flex items-center border-b border-[#66364D]/45">
            <label htmlFor="v2-email" className="sr-only">Your email address</label>
            <input id="v2-email" type="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Your email address" className="min-w-0 flex-1 bg-transparent py-3 text-sm outline-none placeholder:text-[#3D2C29]/55"/>
            <button className="inline-flex min-h-11 items-center gap-2 px-1 text-sm text-[#66364D]">Join <ArrowRight size={14}/></button>
          </div>}
          <p className="mt-2 text-[10px] text-[#3D2C29]/55">A preview for now · nothing is saved or sent.</p>
        </form>
      </section>

      <footer className="border-t border-[#F5E5A8]/20 bg-[#66364D] text-[#F8F1E6]">
        <div className="mx-auto grid max-w-[1500px] gap-9 px-5 py-12 sm:grid-cols-2 md:px-[8vw] lg:grid-cols-4">
          <div><img src={`${root}lora-v2-burgundy-logo-stacked-ivory.svg`} alt="Lora & Me" className="h-16 w-auto"/><p className="mt-4 max-w-xs text-sm leading-relaxed text-[#F8F1E6]/80">Little pieces, everyday you. For Malaysia and Singapore.</p><p className="mt-3 max-w-xs text-xs leading-relaxed text-[#F8F1E6]/65">Sample policies: free MY shipping over RM150, ships to Singapore, 7-day exchange. Not confirmed.</p></div>
          <div><p className="mb-4 font-['Playfair_Display'] text-xl">Find your piece</p><div className="flex flex-col gap-3 text-sm text-[#F8F1E6]/85"><a href="#picks">Shop all pieces</a><a href="#picks">Lora's picks</a><button onClick={() => setGiftOpen(true)} className="text-left">Gift guide</button><a href="#story">Our story</a></div></div>
          <div><p className="mb-4 font-['Playfair_Display'] text-xl">A hand, if you need one</p><div className="flex flex-col items-start gap-3 text-sm text-[#F8F1E6]/85"><button onClick={() => setFaqOpen(true)}>Shipping &amp; returns</button><button onClick={() => setFaqOpen(true)}>Care guide</button><button onClick={() => setFaqOpen(true)}>Contact</button><a href="https://www.instagram.com/loraandme/" target="_blank" rel="noreferrer">Instagram <ArrowUpRight className="inline" size={12}/></a></div></div>
          <div><p className="mb-4 font-['Playfair_Display'] text-xl">Payments planned</p><div className="flex flex-wrap gap-2 text-[10px]"><span className="bg-[#F8F1E6] px-2.5 py-2 font-bold italic text-[#1a1f71]">VISA</span><span className="bg-[#F8F1E6] px-2.5 py-2 font-bold text-[#3D2C29]">Mastercard</span><span className="bg-[#F8F1E6] px-2.5 py-2 font-bold text-[#3D2C29]">FPX</span><span className="bg-[#F8F1E6] px-2.5 py-2 font-bold text-[#005abb]">Touch 'n Go</span><span className="bg-[#F8F1E6] px-2.5 py-2 font-bold text-[#00a957]">GrabPay</span><span className="bg-[#F8F1E6] px-2.5 py-2 font-bold text-[#7b1e7a]">PayNow</span></div><p className="mt-3 text-xs text-[#F8F1E6]/65">Payment options shown as a preview. Checkout isn’t live.</p></div>
        </div>
        <div className="border-t border-[#F5E5A8]/25 px-5 py-4 text-xs text-[#F8F1E6]/70 md:px-[8vw]"><div className="mx-auto flex max-w-[1500px] flex-col justify-between gap-2 sm:flex-row"><span>SSM business registration: placeholder, pending</span><span>Design preview. Products, prices and policies are samples.</span></div></div>
      </footer>

      {(giftOpen || faqOpen) && <div className="fixed inset-0 z-50 grid place-items-center bg-[#3D2C29]/70 p-4" role="presentation" onClick={() => { setGiftOpen(false); setFaqOpen(false); }}>
        <section id="gift-guide" role="dialog" aria-modal="true" aria-labelledby="v2-dialog-title" className="relative max-h-[85svh] w-full max-w-xl overflow-y-auto border border-[#66364D]/20 bg-[#F8F1E6] p-7 text-[#3D2C29] shadow-2xl md:p-10" onClick={(event) => event.stopPropagation()}>
          <button className="absolute right-4 top-4 grid h-10 w-10 place-items-center" aria-label="Close" onClick={() => { setGiftOpen(false); setFaqOpen(false); }}><X size={17}/></button>
          <p className="text-[10px] uppercase tracking-[.19em] text-[#66364D]">{giftOpen ? "A thoughtful place to start" : "The useful bits"}</p>
          <h2 id="v2-dialog-title" className="mt-3 font-['Playfair_Display'] text-4xl">{giftOpen ? "The Gift Guide" : "A few useful things"}</h2>
          <p className="mt-3 max-w-lg text-sm leading-relaxed text-[#3D2C29]/75">{giftOpen ? "For the person who already has her own point of view. A few pieces Lora would choose, wrapped and ready to give." : "This is a shopping preview. Prices, product materials and policies are samples pending confirmation; checkout is not live."}</p>
          {giftOpen && <div className="mt-6 grid grid-cols-2 gap-3">{products.slice(0, 4).map((item) => <button key={item.id} onClick={() => { setGiftOpen(false); setActiveSpot(item.id); document.getElementById("drawer")?.scrollIntoView({ behavior: "smooth" }); }} className="text-left"><img src={`${root}lora-v2-burgundy-${item.image}`} alt="" className="aspect-[4/3] w-full object-cover"/><span className="mt-2 block text-sm">{item.name}</span><span className="mt-1 block text-xs text-[#3D2C29]/70">{price(item)}</span></button>)}</div>}
          <button onClick={() => { setGiftOpen(false); setFaqOpen(false); }} className="mt-7 inline-flex min-h-11 items-center gap-2 border-b border-[#66364D]/50 text-sm text-[#66364D]">Back to my drawer <ArrowRight size={14}/></button>
        </section>
      </div>}
    </main>
  );
}
