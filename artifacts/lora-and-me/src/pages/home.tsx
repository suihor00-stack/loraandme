import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowRight, Instagram, Menu, Minus, Plus, ShoppingBag, Star, Trash2 } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { INSTAGRAM_URL, moods, products, type Mood, type Product } from "@/data/products";
import { useBag } from "@/hooks/use-bag";
import { Link } from "wouter";
import { ProductCard } from "@/components/product-card";
import { GiftCardEditor } from "@/components/gift-card-editor";
import { SiteFooter } from "@/components/site-footer";
import { SiWhatsapp } from "react-icons/si";

const base = import.meta.env.BASE_URL;
const im = (f: string) => `${base}images/${f}`;

/* ---------- motion helpers ---------- */
function useReducedMotion() {
  const [r, setR] = useState(false);
  useEffect(() => {
    const m = window.matchMedia("(prefers-reduced-motion: reduce)");
    setR(m.matches);
    const on = () => setR(m.matches);
    m.addEventListener("change", on);
    return () => m.removeEventListener("change", on);
  }, []);
  return r;
}

function Reveal({ children, className = "", delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (setShown(true), io.disconnect()), { threshold: 0.12 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={`${className} transition-all duration-[1400ms] ease-out motion-reduce:transition-none ${shown ? "opacity-100 translate-y-0" : "opacity-0 translate-y-5 motion-reduce:opacity-100 motion-reduce:translate-y-0"}`} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </div>
  );
}

/** Image that drifts slower than the page. Disabled with reduced motion. */
function Parallax({ src, alt, className = "", strength = 0.12 }: { src: string; alt: string; className?: string; strength?: number }) {
  const wrap = useRef<HTMLDivElement>(null);
  const img = useRef<HTMLImageElement>(null);
  const reduced = useReducedMotion();
  useEffect(() => {
    if (reduced) { if (img.current) img.current.style.transform = "scale(1.12)"; return; }
    let raf = 0;
    const tick = () => {
      raf = 0;
      const w = wrap.current, i = img.current;
      if (!w || !i) return;
      const r = w.getBoundingClientRect();
      const off = (r.top + r.height / 2 - window.innerHeight / 2) * -strength;
      i.style.transform = `translate3d(0, ${off.toFixed(1)}px, 0) scale(1.12)`;
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(tick); };
    tick();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => { window.removeEventListener("scroll", on); window.removeEventListener("resize", on); cancelAnimationFrame(raf); };
  }, [reduced, strength]);
  return (
    <div ref={wrap} className={`overflow-hidden ${className}`}>
      <img ref={img} src={src} alt={alt} className="w-full h-full object-cover will-change-transform" style={{ transform: "scale(1.12)" }} />
    </div>
  );
}

const Signature = ({ className = "" }: { className?: string }) => (
  <span className={className} style={{ fontFamily: "'Pinyon Script', cursive" }}>Lora</span>
);

const btn = "inline-flex items-center justify-center gap-2 rounded-[4px] px-7 py-3.5 text-sm font-medium transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8976A] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7F3EE]";
const btnDark = `${btn} bg-[#4A4D32] text-[#F7F3EE] hover:bg-[#6B6E4A]`;
const btnLine = `${btn} border border-[#2E2622]/30 text-[#2E2622] hover:border-[#2E2622] hover:bg-[#E6E4D6]/50`;

type PreviewKey = "shop" | "story" | "care" | "checkout" | "questions" | "shipping" | "contact" | "whatsapp" | "ssm";
const previews: Record<PreviewKey, { title: string; body: string }> = {
  shop: { title: "The full shop is next", body: "Filters by category and price are on the way. For now, all twelve sample pieces are here on the homepage." },
  story: { title: "Our Story, in full, soon", body: "The longer version is being written. The short one is in the note below." },
  care: { title: "Care guide", body: "Draft guidance: keep pieces dry when you can, store them separately, wipe with a soft cloth. A full care guide will be published once product specifications are verified." },
  shipping: { title: "Shipping & returns", body: "The figures shown on this page (free shipping in Malaysia over RM150, shipping to Singapore, 7-day exchange) are sample policies for this design preview. They are not confirmed and are not in operation yet." },
  contact: { title: "Contact", body: "A contact email and form are being set up. Until then, Instagram is the best way to reach me." },
  whatsapp: { title: "WhatsApp, pending", body: "WhatsApp ordering is not set up yet, so there's no number to message. I'll add it here once it's live." },
  ssm: { title: "Business registration", body: "SSM registration details will be listed here. This preview does not display a registration number yet." },
  checkout: { title: "Checkout isn't live", body: "This is a design preview. Your bag is saved in this browser only. No order or payment can be placed from this page." },
  questions: { title: "Questions?", body: "WhatsApp contact is still being set up, so there's no number yet. Meanwhile, message me on Instagram." },
};

const reviews = [
  { name: "Sample reviewer A", place: "Kuala Lumpur", stars: 5, text: "Placeholder review. Would describe wearing the pendant daily for weeks." },
  { name: "Sample reviewer B", place: "Singapore", stars: 5, text: "Placeholder review. Would mention the hoops being light enough to forget." },
  { name: "Sample reviewer C", place: "Penang", stars: 4, text: "Placeholder review. Would comment on the packaging and gifting." },
];

/* ---------- page ---------- */
export default function Home() {
  const bag = useBag();
  const [menu, setMenu] = useState(false);
  const [preview, setPreview] = useState<PreviewKey | null>(null);
  const [mood, setMood] = useState<Mood>("everyday");
  const [email, setEmail] = useState("");
  const [noted, setNoted] = useState(false);
  const [day, setDay] = useState<"Work" | "Date" | "Coffee with friends" | "Gift">("Work");
  const [marqueePaused, setMarqueePaused] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const [recipient, setRecipient] = useState("Partner");
  const [occasion, setOccasion] = useState("Birthday");
  const [giftBudget, setGiftBudget] = useState("80");

  useEffect(() => {
    document.title = "Lora & Me — Everyday gold, made to be worn";
    let meta = document.querySelector('meta[name="description"]');
    if (!meta) {
      meta = document.createElement("meta");
      meta.setAttribute("name", "description");
      document.head.appendChild(meta);
    }
    meta.setAttribute("content", "Everyday gold jewelry, chosen with care for Malaysia and Singapore. A local design preview from Lora & Me.");
    const hash = window.location.hash;
    if (!hash) return;
    const frame = window.requestAnimationFrame(() => {
      const target = document.getElementById(decodeURIComponent(hash.slice(1)));
      target?.scrollIntoView({ behavior: "instant" as ScrollBehavior, block: "start" });
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  const nav: { label: string; href?: string; preview?: PreviewKey }[] = [
    { label: "Lora's picks", href: "#picks" },
    { label: "Find your piece", href: "#today" },
    { label: "Gift finder", href: "#gift-helper" },
    { label: "Moments", href: "#moments" },
    { label: "Our story", href: "#story" },
    { label: "Care & FAQ", preview: "care" },
  ];
  const featured = products.filter((p) => p.featured).slice(0, 6);
  const moodItems = products.filter((p) => p.moods.includes(mood));
  const activeMood = moods.find((m) => m.id === mood)!;
  const price = (p: Product) => bag.fmt(bag.priceOf(p));
  const quizIds: Record<typeof day, string[]> = {
    Work: ["huggie-hoops", "name-bar", "pearl-drop"],
    Date: ["pearl-drop", "layer-set", "pearl-ring"],
    "Coffee with friends": ["stack-trio", "starry-bracelet", "sparkle-studs"],
    Gift: ["little-heart", "pearl-bracelet", "charm-bundle"],
  };
  const quizProducts = quizIds[day].map((id) => products.find((p) => p.id === id)).filter((p): p is Product => !!p);
  const occasionMood: Record<string, Mood> = { Birthday: "gift", "Thank you": "everyday", Anniversary: "date-night", "Just because": "everyday" };
  const recipientCategories: Record<string, string[]> = { Partner: ["necklaces", "earrings"], Friend: ["earrings", "rings"], Mum: ["bracelets", "necklaces"], "For me": ["rings", "earrings"] };
  const giftLimit = Math.max(0, Number(giftBudget) || 0);
  const giftProducts = products.filter((p) => bag.priceOf(p) <= giftLimit).sort((a, b) => {
    const score = (p: Product) => (p.moods.includes(occasionMood[occasion]) ? 3 : 0) + (recipientCategories[recipient].includes(p.category) ? 2 : 0) + (p.featured ? 1 : 0);
    return score(b) - score(a) || a.id.localeCompare(b.id);
  }).slice(0, 3);

  const NavItem = ({ n, onDone, className = "" }: { n: (typeof nav)[number]; onDone?: () => void; className?: string }) =>
    n.href ? (
      <a href={n.href} onClick={onDone} data-testid={`link-nav-${n.label}`} className={`hover:text-[#B8976A] transition-colors ${className}`}>{n.label}</a>
    ) : (
      <button onClick={() => { onDone?.(); setPreview(n.preview!); }} data-testid={`button-nav-${n.label}`} className={`text-left hover:text-[#B8976A] transition-colors ${className}`}>{n.label}</button>
    );

  const CurrencySwitch = ({ className = "" }: { className?: string }) => (
    <div role="group" aria-label="Currency" className={`flex rounded-[4px] border border-[#2E2622]/20 overflow-hidden ${className}`}>
      {(["RM", "SGD"] as const).map((c) => (
        <button key={c} onClick={() => bag.setCurrency(c)} aria-pressed={bag.currency === c} data-testid={`button-currency-${c}`}
          className={`label !text-[10px] px-2.5 py-1.5 transition-colors ${bag.currency === c ? "bg-[#2E2622] text-[#F7F3EE]" : "hover:bg-[#E6E4D6]"}`}>{c}</button>
      ))}
    </div>
  );

  return (
    <div className="min-h-[100dvh] bg-[#F7F3EE] text-[#2E2622] overflow-x-clip">
      {/* preview ribbon */}
      <div className="bg-[#2E2622] text-[#F7F3EE]/80 text-center label !text-[10px] py-2.5 px-4">
        Design preview · Sample products and policies · Nothing is for sale yet
      </div>

      {/* header */}
      <header className="sticky top-0 z-40 bg-[#F7F3EE]/90 backdrop-blur-md border-b border-[#2E2622]/10">
        <div className="mx-auto max-w-7xl px-5 md:px-10 h-[72px] flex items-center justify-between gap-3">
          <a href="#top" className="font-serif text-[1.6rem] tracking-[.04em] font-light whitespace-nowrap" data-testid="link-logo">
            Lora <span className="italic text-[#B8976A]">&amp;</span> Me
          </a>
          <nav className="hidden xl:flex items-center gap-6 text-sm font-medium">
            {nav.map((n) => <NavItem key={n.label} n={n} />)}
          </nav>
          <div className="flex items-center gap-1.5">
            <CurrencySwitch />
            <a href={INSTAGRAM_URL} target="_blank" rel="noreferrer" aria-label="Instagram @loraandme" className="hidden sm:block p-2.5 hover:text-[#B8976A] transition" data-testid="link-instagram-header"><Instagram size={18} strokeWidth={1.5} /></a>
            <button onClick={() => bag.setOpen(true)} aria-label="Open bag" className="relative p-2.5 hover:text-[#B8976A] transition" data-testid="button-open-bag">
              <ShoppingBag size={18} strokeWidth={1.5} />
              {bag.count > 0 && <span className="absolute top-0.5 right-0 grid place-items-center min-w-[18px] h-[18px] px-1 rounded-full bg-[#2E2622] text-[10px] text-[#F7F3EE]" data-testid="text-bag-count">{bag.count}</span>}
            </button>
            <button onClick={() => setMenu(true)} aria-label="Open menu" className="xl:hidden p-2.5" data-testid="button-menu"><Menu size={20} strokeWidth={1.5} /></button>
          </div>
        </div>
      </header>

      <Sheet open={menu} onOpenChange={setMenu}>
        <SheetContent side="right" className="bg-[#F7F3EE] border-[#2E2622]/10 w-[86vw] max-w-sm">
          <SheetTitle className="label text-[#B8976A]">Menu</SheetTitle>
          <SheetDescription className="text-[#2E2622]/60">Where to start.</SheetDescription>
          <nav className="mt-10 flex flex-col items-start gap-6 font-serif text-3xl font-light">
            {nav.map((n) => <NavItem key={n.label} n={n} onDone={() => setMenu(false)} />)}
          </nav>
          <div className="mt-10 space-y-3">
            <div className="label !text-[10px] text-[#2E2622]/60">Currency</div>
            <CurrencySwitch className="w-fit" />
          </div>
        </SheetContent>
      </Sheet>

      <main id="top">
        {/* HERO */}
        <section className="mx-auto max-w-7xl px-5 md:px-10 pt-14 pb-16 md:pt-24 md:pb-24 grid md:grid-cols-[1fr_1fr] gap-12 md:gap-20 items-center">
          <div>
            <div className="rise label text-[#B8976A]">Everyday gold · Malaysia &amp; Singapore</div>
            <h1 className="rise mt-6 text-[3.1rem] leading-[1.02] sm:text-7xl lg:text-[5.6rem] tracking-[.005em]" style={{ animationDelay: "120ms" }}>
              Little pieces, <em className="italic">everyday you.</em>
            </h1>
            <p className="rise mt-8 text-lg md:text-xl max-w-md text-[#2E2622]/75 leading-relaxed" style={{ animationDelay: "240ms" }}>
              Pieces I wear, chosen for women who know what they like.
            </p>
            <div className="rise mt-11 flex flex-wrap items-center gap-3" style={{ animationDelay: "360ms" }}>
              <a href="#picks" className={btnDark} data-testid="button-shop-picks">Shop Lora's picks <ArrowRight size={14} /></a>
              <a href="#moods" className={btnLine} data-testid="button-hero-moods">Shop by mood</a>
            </div>
          </div>
          <div className="rise relative" style={{ animationDelay: "200ms" }}>
            <Parallax src={im("v2-hero.jpg")} alt="Fine gold necklace worn at the collarbone in natural light" className="rounded-[6px] aspect-[4/5]" strength={0.06} />
          </div>
        </section>

        {/* TRUST BAR */}
        <section className="border-y border-[#2E2622]/10 bg-[#E6E4D6]/60" aria-label="Sample store policies">
          <div className="mx-auto max-w-7xl px-5 py-5 text-center md:px-10">
            <p className="label !text-[10.5px] leading-loose" data-testid="text-trust-bar">Free shipping in MY over RM150 · Ships to Singapore · 7-day exchange · Hypoallergenic</p>
            <button onClick={() => setPreview("shipping")} className="mt-1 text-[11px] text-[#2E2622]/55 underline underline-offset-4 hover:text-[#2E2622]" data-testid="button-trust-disclaimer">Sample policies, not yet confirmed</button>
          </div>
        </section>

        <section className={`olive-marquee ${marqueePaused ? "marquee-paused" : ""}`} aria-label="Everyday gold, hypoallergenic, made to be worn">
          <div className="relative flex items-center">
            <div className="marquee-track" aria-hidden="true">
              {Array.from({ length: 4 }).map((_, i) => <span key={i}>EVERYDAY GOLD — HYPOALLERGENIC — MADE TO BE WORN —</span>)}
            </div>
            <button onClick={() => setMarqueePaused((p) => !p)} aria-label={marqueePaused ? "Play collection marquee" : "Pause collection marquee"} aria-pressed={marqueePaused} className="absolute right-0 top-0 z-10 h-full bg-[#4A4D32] px-4 text-xs underline underline-offset-4">{marqueePaused ? "Play" : "Pause"}</button>
          </div>
        </section>

        <section id="today" className="bg-[#4A4D32] py-20 text-[#F7F3EE] md:py-28">
          <div className="mx-auto max-w-7xl px-5 md:px-10">
            <Reveal className="grid gap-8 md:grid-cols-[.9fr_1.1fr] md:items-end">
              <div><p className="text-[#D1BE9D]">A tiny edit, just for today</p><h2 className="mt-3 max-w-xl text-5xl leading-[1.02] md:text-7xl">Where are you going <em>today?</em></h2></div>
              <p className="max-w-md text-lg leading-relaxed text-[#F7F3EE]/75">Tell me the plan. I’ll pull three pieces I’d reach for, no endless scrolling required.</p>
            </Reveal>
            <div className="mt-8 flex flex-wrap gap-2" role="group" aria-label="Choose where you're going">
              {(["Work", "Date", "Coffee with friends", "Gift"] as const).map((choice) => <button key={choice} onClick={() => setDay(choice)} aria-pressed={day === choice} className={`border px-4 py-2.5 text-sm transition-colors ${day === choice ? "border-[#F7F3EE] bg-[#F7F3EE] text-[#4A4D32]" : "border-[#F7F3EE]/35 text-[#F7F3EE] hover:border-[#D1BE9D]"}`}>{choice}</button>)}
            </div>
            <p className="mt-5 text-sm text-[#F7F3EE]/70" aria-live="polite">For {day.toLowerCase()} — three things I’d put on first.</p>
            <div className="mt-7 grid grid-cols-2 gap-5 md:grid-cols-3 md:gap-8">
              {quizProducts.map((p) => <div className="bg-[#F7F3EE] p-4 md:p-5" key={p.id}><ProductCard p={p} price={price(p)} onAdd={() => bag.add(p.id)} /></div>)}
            </div>
          </div>
        </section>

        {/* PICKS */}
        <section id="picks" className="scroll-mt-20 py-24 md:py-36">
          <div className="mx-auto max-w-7xl px-5 md:px-10">
            <Reveal className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14 md:mb-20">
              <div>
                <div className="label text-[#B8976A]">This week</div>
                <h2 className="text-5xl md:text-6xl mt-4 tracking-[.01em]">Lora's Picks</h2>
              </div>
              <p className="max-w-xs text-[#2E2622]/65 leading-relaxed">Six pieces on rotation in my own jewelry box right now.</p>
            </Reveal>
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-x-4 gap-y-12 md:gap-x-8 md:gap-y-16">
              {featured.map((p, i) => (
                <Reveal key={p.id} delay={(i % 3) * 120}>
                  <ProductCard p={p} price={price(p)} onAdd={() => bag.add(p.id)} />
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* MOODS */}
        <section id="moods" className="scroll-mt-20 py-24 md:py-36 bg-[#E6E4D6]">
          <div className="mx-auto max-w-7xl px-5 md:px-10">
            <Reveal className="max-w-xl mb-14">
              <div className="label text-[#B8976A]">Shop by mood</div>
              <h2 className="text-5xl md:text-6xl mt-4">Where are you going?</h2>
            </Reveal>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-6" role="tablist">
              {moods.map((m, i) => (
                <Reveal key={m.id} delay={i * 100}>
                  <button role="tab" aria-selected={mood === m.id} onClick={() => setMood(m.id)} data-testid={`button-mood-${m.id}`} className="group w-full text-left">
                    <div className={`aspect-[3/4] rounded-[6px] overflow-hidden ring-offset-4 ring-offset-[#E6E4D6] transition ${mood === m.id ? "ring-1 ring-[#2E2622]" : ""}`}>
                      <img src={m.image} alt="" className="w-full h-full object-cover transition-transform duration-[1200ms] group-hover:scale-[1.04]" />
                    </div>
                    <div className="pt-4 flex items-baseline justify-between gap-2">
                      <span className="font-serif text-2xl font-light">{m.label}</span>
                      <span className={`h-px flex-1 max-w-10 transition-all ${mood === m.id ? "bg-[#2E2622]" : "bg-transparent"}`} />
                    </div>
                    <div className="text-sm text-[#2E2622]/60 mt-1">{m.line}</div>
                  </button>
                </Reveal>
              ))}
            </div>
            <div className="mt-14 pt-10 border-t border-[#2E2622]/15" aria-live="polite">
              <div className="label mb-8">For {activeMood.label.toLowerCase()} · {moodItems.length} pieces</div>
              <div key={mood} className="flex gap-5 overflow-x-auto pb-3 snap-x">
                {moodItems.map((p, i) => (
                  <div key={p.id} className="rise snap-start w-56 shrink-0 bg-[#F7F3EE] p-4 md:w-64" style={{ animationDelay: `${i * 70}ms` }}>
                    <ProductCard p={p} price={price(p)} onAdd={() => bag.add(p.id)} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* IMMERSIVE */}
        <section className="relative h-[70vh] md:h-[90vh] min-h-[420px]">
          <Parallax src={im("v2-wide.jpg")} alt="Gold huggie hoop and slim rings in soft window light" className="absolute inset-0" strength={0.18} />
          <div className="absolute inset-0 bg-gradient-to-t from-[#2E2622]/60 via-transparent to-transparent" />
          <Reveal className="absolute bottom-10 md:bottom-16 left-5 md:left-10 right-5 text-[#F7F3EE]">
            <div className="label opacity-80">Worn daily</div>
            <p className="font-serif font-light text-4xl md:text-6xl mt-3 max-w-2xl leading-tight">Put it on in the morning. Forget it's there.</p>
          </Reveal>
        </section>

        {/* MOMENTS */}
        <section id="moments" className="scroll-mt-20 py-24 md:py-36 bg-[#2E2622] text-[#F7F3EE]">
          <div className="mx-auto max-w-7xl px-5 md:px-10">
            <Reveal className="flex flex-col md:flex-row justify-between md:items-end gap-6 mb-14">
              <div>
                <div className="label text-[#B8976A]">On you</div>
                <h2 className="text-5xl md:text-6xl mt-4">Lora <em className="italic">&amp;</em> Me moments</h2>
                <p className="mt-5 text-sm text-[#F7F3EE]/55 max-w-md">Sample photos for this preview. Customer photos will appear here once shared.</p>
              </div>
              <a href={INSTAGRAM_URL} target="_blank" rel="noreferrer" className={`${btn} border border-[#F7F3EE]/30 hover:bg-[#F7F3EE] hover:text-[#2E2622]`} data-testid="link-instagram-moments"><Instagram size={14} /> @loraandme</a>
            </Reveal>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-5">
              {[["v2-ear", "md:col-span-2 md:row-span-2"], ["v2-hand", ""], ["v2-wrist", ""], ["v2-neck", "col-span-2"]].map(([m, cls], i) => (
                <Reveal key={m} delay={i * 100} className={cls}>
                  <figure className="relative h-full overflow-hidden rounded-[6px] group">
                    <img src={im(`${m}.jpg`)} alt={`Sample styling photo ${i + 1}`} className={`w-full h-full object-cover transition-transform duration-[1400ms] group-hover:scale-[1.03] ${i === 0 ? "aspect-square" : i === 3 ? "aspect-[2/1]" : "aspect-square"}`} />
                    <figcaption className="absolute bottom-3 left-3 label !text-[9px] bg-[#2E2622]/60 px-2 py-1 rounded-[3px]">Sample photo</figcaption>
                  </figure>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* STORY */}
        <section id="story" className="scroll-mt-20 py-24 md:py-40 mx-auto max-w-7xl px-5 md:px-10 grid md:grid-cols-2 gap-14 md:gap-24 items-center">
          <Reveal className="order-2 md:order-1">
            <Parallax src={im("v2-hand.jpg")} alt="Slim gold rings on a hand resting on knit" className="rounded-[6px] aspect-[4/5]" strength={0.08} />
          </Reveal>
          <Reveal className="order-1 md:order-2" delay={120}>
            <div className="label text-[#B8976A]">A note from Lora</div>
            <h2 className="text-5xl md:text-6xl mt-4 leading-[1.05]">I only sell what I'd wear.</h2>
            <div className="mt-8 space-y-5 text-[#2E2622]/75 text-lg leading-relaxed max-w-lg">
              <p>Lora &amp; Me started with my own jewelry box: a handful of fine, gold pieces I reached for every day, and friends asking where they came from.</p>
              <p>So I edit. Fewer pieces, chosen carefully, priced so you can wear them without thinking twice. You know what you like. This is what I like.</p>
            </div>
            <Signature className="block mt-8 text-5xl text-[#2E2622]" />
            <button onClick={() => setPreview("story")} className={`${btnLine} mt-8`} data-testid="button-full-story">Read the full story</button>
          </Reveal>
        </section>

        {/* GIFT HELPER */}
        <section id="gift-helper" className="scroll-mt-20 bg-[#E6E4D6] py-20 md:py-28">
          <div className="mx-auto grid max-w-7xl gap-12 px-5 md:grid-cols-[.8fr_1.2fr] md:px-10">
            <div>
              <p className="text-sm text-[#6B6E4A]">A good gift, without the guesswork</p>
              <h2 className="mt-3 text-5xl leading-tight md:text-6xl">Tell me a little <em>about her.</em></h2>
              <p className="mt-5 max-w-md leading-relaxed text-[#2E2622]/70">I’ll keep every suggestion within your budget. Nothing’s reserved or ordered in this preview.</p>
              <div className="mt-8 grid gap-5">
                <label className="grid gap-2 text-sm font-medium">Who’s it for?
                  <select value={recipient} onChange={(e) => setRecipient(e.target.value)} className="min-h-12 border border-[#2E2622]/20 bg-[#F7F3EE] px-3 font-normal outline-none focus:border-[#4A4D32]" data-testid="select-gift-recipient">
                    {["Partner", "Friend", "Mum", "For me"].map((item) => <option key={item}>{item}</option>)}
                  </select>
                </label>
                <label className="grid gap-2 text-sm font-medium">What’s the occasion?
                  <select value={occasion} onChange={(e) => setOccasion(e.target.value)} className="min-h-12 border border-[#2E2622]/20 bg-[#F7F3EE] px-3 font-normal outline-none focus:border-[#4A4D32]" data-testid="select-gift-occasion">
                    {["Birthday", "Thank you", "Anniversary", "Just because"].map((item) => <option key={item}>{item}</option>)}
                  </select>
                </label>
                <label className="grid gap-2 text-sm font-medium">Your budget
                  <div className="flex border border-[#2E2622]/20 bg-[#F7F3EE] focus-within:border-[#4A4D32]">
                    <span className="px-3 py-3 text-sm text-[#2E2622]/60">{bag.currency === "SGD" ? "S$" : "RM"}</span>
                    <input type="number" min="0" step="1" value={giftBudget} onChange={(e) => setGiftBudget(e.target.value)} className="min-h-12 w-full bg-transparent px-2 outline-none" aria-label={`Budget in ${bag.currency}`} data-testid="input-gift-budget"/>
                  </div>
                </label>
              </div>
              <div className="mt-6"><GiftCardEditor idPrefix="gift-helper"/></div>
            </div>
            <div className="md:pt-12">
              <div className="flex items-end justify-between gap-5 border-b border-[#2E2622]/15 pb-5"><div><p className="text-sm text-[#6B6E4A]">Chosen with you in mind</p><h3 className="mt-2 text-3xl font-semibold">{giftProducts.length ? `${giftProducts.length} ideas under ${bag.fmt(giftLimit)}` : "A little rethink?"}</h3></div>
                <button onClick={() => { setRecipient("Partner"); setOccasion("Birthday"); setGiftBudget("80"); bag.setGiftCard({ enabled: false, message: "" }); }} className="text-sm underline underline-offset-4" data-testid="button-reset-gift">Reset</button>
              </div>
              {giftProducts.length ? <div className="mt-7 grid grid-cols-2 gap-5 md:grid-cols-3 md:gap-6" aria-live="polite">{giftProducts.map((p) => <ProductCard key={p.id} p={p} price={price(p)} onAdd={() => bag.add(p.id)} />)}</div> :
                <div className="mt-8 border border-[#2E2622]/15 bg-[#F7F3EE]/60 p-7">
                  <p className="text-xl font-semibold">Nothing fits that amount just yet.</p><p className="mt-2 text-sm leading-relaxed text-[#2E2622]/65">Try a little more room in the budget, or reset and start again. I’ll never show something over your limit.</p>
                  <button onClick={() => setGiftBudget("80")} className="mt-5 border-b border-[#4A4D32] pb-1 text-sm font-medium text-[#4A4D32]">Reset budget to {bag.currency === "SGD" ? "S$80" : "RM80"}</button>
                </div>}
            </div>
          </div>
        </section>

        {/* PACKAGING */}
        <section id="packaging" className="scroll-mt-20 bg-[#E6E4D6]">
          <div className="mx-auto max-w-7xl grid md:grid-cols-[1.3fr_1fr] items-stretch">
            <div className="relative min-h-[420px] md:min-h-[640px]">
              <Parallax src={im("v2-giftbox.jpg")} alt="Lora & Me gift box with a gold necklace inside" className="absolute inset-0" strength={0.1} />
              <span className="absolute top-4 left-4 label !text-[9px] bg-[#F7F3EE]/90 px-2 py-1 rounded-[3px]">Sample packaging</span>
            </div>
            <Reveal className="px-5 md:px-14 py-16 md:py-24 flex flex-col justify-center">
              <div className="label text-[#B8976A]">Packaging</div>
              <h2 className="text-5xl md:text-6xl mt-4 leading-[1.05]">Ready to give.</h2>
              <p className="mt-6 text-lg text-[#2E2622]/75 leading-relaxed max-w-md">Every piece arrives boxed. No extra wrapping, no extra cost. Hand it over as it is.</p>
              <p className="mt-4 text-sm text-[#2E2622]/55">Packaging shown is a sample design and may change.</p>
              <a href="#moods" onClick={() => setMood("gift")} className={`${btnDark} mt-9 w-fit`} data-testid="button-packaging-gifts">See gift pieces</a>
            </Reveal>
          </div>
        </section>

        {/* REVIEWS */}
        <section id="reviews" className="scroll-mt-20 py-24 md:py-36 mx-auto max-w-7xl px-5 md:px-10">
          <Reveal className="mb-14">
            <div className="label text-[#B8976A]">Reviews</div>
            <h2 className="text-5xl md:text-6xl mt-4">In your words.</h2>
            <p className="mt-5 text-sm text-[#2E2622]/60 max-w-lg">Placeholder sample reviews for layout only. These are not from real or verified customers.</p>
          </Reveal>
          <div className="grid md:grid-cols-3 border-t border-[#2E2622]/15">
            {reviews.map((r, i) => (
              <Reveal key={r.name} delay={i * 100} className={`py-10 md:px-8 ${i ? "md:border-l border-t md:border-t-0 border-[#2E2622]/15" : "md:pl-0"}`}>
                <div className="flex gap-1 text-[#B8976A]" role="img" aria-label={`${r.stars} out of 5 stars`} data-testid={`rating-review-${i}`}>
                  {Array.from({ length: 5 }).map((_, s) => <Star key={s} size={15} strokeWidth={1.3} fill={s < r.stars ? "currentColor" : "none"} />)}
                </div>
                <p className="font-serif text-2xl font-light leading-snug mt-6">{r.text}</p>
                <div className="mt-6 label !text-[10px] text-[#2E2622]/60">{r.name} · {r.place}</div>
                <div className="mt-2 label !text-[9px] text-[#B8976A]">Placeholder</div>
              </Reveal>
            ))}
          </div>
        </section>

        {/* NEWSLETTER */}
        <section className="px-5 md:px-10 pb-24 md:pb-32">
          <Reveal className="mx-auto max-w-7xl bg-[#2E2622] text-[#F7F3EE] rounded-[6px] px-6 py-16 md:px-20 md:py-20 grid md:grid-cols-2 gap-10 items-center">
            <div>
              <div className="text-[#B8976A]">Letters from Lora</div>
              <h2 className="text-4xl md:text-5xl mt-4 leading-tight">Good things, every so often.</h2>
              <p className="mt-5 text-[#F7F3EE]/65">New pieces, what I’m wearing, and the occasional very good find. No noise.</p>
            </div>
            <div>
              {noted ? (
                <div className="border border-[#F7F3EE]/20 rounded-[6px] p-6" role="status" data-testid="status-newsletter">
                  <div className="font-serif text-2xl font-light">Noted.</div>
                  <p className="text-sm mt-2 text-[#F7F3EE]/65">This is a preview. The newsletter isn't connected, and your email wasn't saved or sent anywhere.</p>
                </div>
              ) : (
                <form onSubmit={(e) => { e.preventDefault(); if (email.includes("@")) setNoted(true); }} className="flex flex-col sm:flex-row gap-3">
                  <label htmlFor="nl" className="sr-only">Email</label>
                  <input id="nl" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email address" className="flex-1 bg-transparent border-b border-[#F7F3EE]/30 px-1 py-3 text-sm outline-none placeholder:text-[#F7F3EE]/40 focus:border-[#B8976A]" data-testid="input-newsletter-email" />
                  <button className={`${btn} bg-[#F7F3EE] text-[#2E2622] hover:bg-[#E6E4D6]`} data-testid="button-newsletter">Subscribe</button>
                </form>
              )}
              <p className="mt-4 text-xs text-[#F7F3EE]/45">Preview only. Signup is not connected yet.</p>
            </div>
          </Reveal>
        </section>
      </main>

      <SiteFooter />

      {/* inline founder sample contact panel */}
      <div className="fixed bottom-5 right-5 z-40 w-[min(340px,calc(100vw-40px))]">
        {contactOpen && <div className="mb-3 border border-[#2E2622]/15 bg-[#F7F3EE] p-5 shadow-lg">
          <div className="flex items-center gap-3">
            <img src={im("lora-portrait-sample.jpg")} alt="Illustrative sample portrait, pending real founder photo" className="h-12 w-12 rounded-full object-cover"/>
            <div><p className="font-semibold">A note from Lora</p><p className="text-xs text-[#2E2622]/55">Illustrative portrait · real photo pending</p></div>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-[#2E2622]/75">Choosing between two? Tell me what you’re wearing and I’ll point you to my pick.</p>
          <p className="mt-3 text-xs text-[#2E2622]/65">WhatsApp isn’t set up yet. I can’t receive messages here just now.</p>
          <a href={INSTAGRAM_URL} target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold underline underline-offset-4" data-testid="link-contact-instagram"><Instagram size={15}/> Message on Instagram</a>
        </div>}
        <button onClick={() => setContactOpen((v) => !v)} aria-expanded={contactOpen} className="ml-auto flex items-center gap-2 rounded-[4px] bg-[#4A4D32] px-3 py-2.5 text-[#F7F3EE] shadow-md hover:bg-[#6B6E4A]" data-testid="button-questions">
          <img src={im("lora-portrait-sample.jpg")} alt="" className="h-7 w-7 rounded-full object-cover"/> <span className="text-sm">{contactOpen ? "Close note" : "Ask me anything"}</span>{!contactOpen && <SiWhatsapp aria-label="WhatsApp, not set up yet" className="text-[#B7C3A5]"/>}
        </button>
      </div>

      {/* preview dialogs */}
      <Dialog open={!!preview} onOpenChange={(o) => !o && setPreview(null)}>
        <DialogContent className="bg-[#F7F3EE] border-none rounded-[6px] sm:rounded-[6px] max-w-md p-9">
          {preview && (
            <>
              <div className="label !text-[10px] text-[#B8976A]">Preview</div>
              <DialogTitle className="font-serif text-3xl font-light">{previews[preview].title}</DialogTitle>
              <DialogDescription className="text-[#2E2622]/70 leading-relaxed">{previews[preview].body}</DialogDescription>
              {(preview === "questions" || preview === "contact" || preview === "whatsapp") && (
                <a href={INSTAGRAM_URL} target="_blank" rel="noreferrer" className={`${btnDark} w-fit`} data-testid="link-instagram-dialog"><Instagram size={14} /> Message on Instagram</a>
              )}
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* bag */}
      <Sheet open={bag.open} onOpenChange={bag.setOpen}>
        <SheetContent side="right" className="bg-[#F7F3EE] border-[#2E2622]/10 w-[92vw] max-w-md flex flex-col">
          <div className="flex items-center justify-between pr-8">
            <SheetTitle className="font-serif text-3xl font-light">Your bag</SheetTitle>
            <CurrencySwitch />
          </div>
          <SheetDescription className="text-xs">Saved in this browser only. A preview, not a real cart.</SheetDescription>
          {bag.lines.length === 0 ? (
            <div className="flex-1 overflow-y-auto pt-6">
              <div className="text-center">
                <p className="font-serif text-2xl font-light max-w-[260px]">Nothing here yet. Start with my picks.</p>
                <a href="#picks" onClick={() => bag.setOpen(false)} className={`${btnDark} mt-7`} data-testid="button-empty-picks">See Lora's picks</a>
              </div>
              <GiftCardEditor idPrefix="home-empty-bag"/>
            </div>
          ) : (
            <>
              <ul className="flex-1 overflow-y-auto mt-4 divide-y divide-[#2E2622]/10">
                {bag.lines.map((l) => (
                  <li key={l.id} className="flex gap-4 py-4" data-testid={`row-bag-${l.id}`}>
                    <img src={l.product.image} alt="" className="w-20 h-20 rounded-[4px] object-cover" />
                    <div className="flex-1 min-w-0">
                      <div className="font-serif text-lg leading-tight">{l.product.name}</div>
                      <div className="text-xs text-[#2E2622]/55 mt-0.5">{l.product.specs.size}</div>
                      <div className="mt-3 flex items-center justify-between">
                        <div className="flex items-center border border-[#2E2622]/20 rounded-[4px]">
                          <button aria-label="Decrease" onClick={() => bag.setQty(l.id, l.qty - 1)} className="p-2" data-testid={`button-dec-${l.id}`}><Minus size={12} /></button>
                          <span className="text-sm w-5 text-center">{l.qty}</span>
                          <button aria-label="Increase" onClick={() => bag.setQty(l.id, l.qty + 1)} className="p-2" data-testid={`button-inc-${l.id}`}><Plus size={12} /></button>
                        </div>
                        <span className="text-sm" data-testid={`text-line-total-${l.id}`}>{bag.fmt(bag.priceOf(l.product) * l.qty)}</span>
                      </div>
                    </div>
                    <button aria-label={`Remove ${l.product.name}`} onClick={() => bag.setQty(l.id, 0)} className="self-start p-1.5 text-[#2E2622]/50 hover:text-[#2E2622]" data-testid={`button-remove-${l.id}`}><Trash2 size={14} /></button>
                  </li>
                ))}
              </ul>
              <GiftCardEditor idPrefix="home-bag"/>
              <div className="border-t border-[#2E2622]/15 pt-5">
                <div className="flex justify-between"><span className="label">Subtotal</span><span className="text-lg" data-testid="text-bag-total">{bag.fmt(bag.total)}</span></div>
                <button onClick={() => { bag.setOpen(false); setPreview("checkout"); }} className={`${btnDark} w-full mt-5`} data-testid="button-checkout">Checkout · not live yet</button>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}

