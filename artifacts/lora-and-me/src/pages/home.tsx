import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowRight, Instagram, Menu, MessageCircle, Minus, Plus, ShoppingBag, X } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { Doodle, Hand, Heart, Scribble, Sparkle } from "@/components/doodles";
import { INSTAGRAM_URL, moods, products, rm, type Mood, type Product } from "@/data/products";
import { useBag } from "@/hooks/use-bag";

const base = import.meta.env.BASE_URL;

/* ---------- small helpers ---------- */
function Reveal({ children, className = "", delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (setShown(true), io.disconnect()), { threshold: 0.15 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={`${className} transition-all duration-1000 ease-out motion-reduce:transition-none ${shown ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6 motion-reduce:opacity-100 motion-reduce:translate-y-0"}`} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </div>
  );
}

const btn = "inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-medium transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A66B] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF6F1]";
const btnCocoa = `${btn} bg-[#4A3B34] text-[#FAF6F1] hover:-translate-y-0.5 hover:shadow-[0_10px_24px_-10px_rgba(74,59,52,.6)]`;
const btnSoft = `${btn} border border-[#4A3B34]/20 text-[#4A3B34] hover:bg-[#F2D7D0]/60`;

type PreviewKey = "shop" | "story" | "care" | "checkout" | "questions";
const previews: Record<PreviewKey, { title: string; body: string }> = {
  shop: { title: "The full shop is next", body: "I'm still laying out the whole drawer: filters for necklaces, earrings, rings and bracelets, plus a price range. For now, every sample piece lives right here on the homepage." },
  story: { title: "Our Story page is coming", body: "The longer version of how Lora & Me started is being written. The short version is in \"A note from Lora\" just below." },
  care: { title: "Care & FAQ is coming", body: "Jewelry care, shipping within Malaysia and returns will live here once the details are confirmed. Nothing is published yet, so please don't rely on this preview for policies." },
  checkout: { title: "Checkout isn't open yet", body: "This is a design preview. Your bag is saved in this browser only, and no order or payment can be placed from this page." },
  questions: { title: "Chat with Lora, soon", body: "WhatsApp contact is still being set up, so there's no number to message yet. Meanwhile you can say hi on Instagram." },
};

/* ---------- page ---------- */
export default function Home() {
  const bag = useBag();
  const [menu, setMenu] = useState(false);
  const [quick, setQuick] = useState<Product | null>(null);
  const [preview, setPreview] = useState<PreviewKey | null>(null);
  const [mood, setMood] = useState<Mood>("everyday");
  const [email, setEmail] = useState("");
  const [noted, setNoted] = useState(false);

  const nav: { label: string; href?: string; preview?: PreviewKey }[] = [
    { label: "Lora's picks", href: "#picks" },
    { label: "Shop by mood", href: "#moods" },
    { label: "Moments", href: "#moments" },
    { label: "Our story", href: "#story" },
    { label: "Care & FAQ", preview: "care" },
  ];
  const featured = products.filter((p) => p.featured).slice(0, 6);
  const moodItems = products.filter((p) => p.moods.includes(mood));
  const activeMood = moods.find((m) => m.id === mood)!;

  const NavItem = ({ n, onDone }: { n: (typeof nav)[number]; onDone?: () => void }) =>
    n.href ? (
      <a href={n.href} onClick={onDone} data-testid={`link-nav-${n.label}`} className="hover:text-[#C9A66B] transition-colors">{n.label}</a>
    ) : (
      <button onClick={() => { onDone?.(); setPreview(n.preview!); }} data-testid={`button-nav-${n.label}`} className="hover:text-[#C9A66B] transition-colors">{n.label}</button>
    );

  return (
    <div className="min-h-[100dvh] bg-[#FAF6F1] text-[#4A3B34] overflow-x-hidden">
      {/* preview ribbon */}
      <div className="bg-[#F2D7D0] text-center text-xs py-2 px-4 tracking-wide">
        Homepage design preview <Sparkle size={10} className="inline mx-1 text-[#C9A66B]" /> sample products, nothing is for sale yet
      </div>

      {/* header */}
      <header className="sticky top-0 z-40 bg-[#FAF6F1]/85 backdrop-blur-md border-b border-[#4A3B34]/8">
        <div className="mx-auto max-w-6xl px-5 h-16 flex items-center justify-between">
          <a href="#top" className="font-serif text-2xl tracking-tight flex items-center gap-1" data-testid="link-logo">
            Lora <span className="italic text-[#C9A66B]">&amp;</span> Me
            <Heart size={12} filled className="text-[#F2D7D0] -mt-3" />
          </a>
          <nav className="hidden md:flex items-center gap-7 text-sm">
            {nav.map((n) => <NavItem key={n.label} n={n} />)}
          </nav>
          <div className="flex items-center gap-1">
            <a href={INSTAGRAM_URL} target="_blank" rel="noreferrer" aria-label="Instagram @loraandme" className="p-2.5 rounded-full hover:bg-[#F2D7D0]/60 transition" data-testid="link-instagram-header"><Instagram size={19} /></a>
            <button onClick={() => bag.setOpen(true)} aria-label="Open bag" className="relative p-2.5 rounded-full hover:bg-[#F2D7D0]/60 transition" data-testid="button-open-bag">
              <ShoppingBag size={19} />
              {bag.count > 0 && <span className="absolute -top-0.5 -right-0.5 grid place-items-center min-w-5 h-5 px-1 rounded-full bg-[#C9A66B] text-[10px] font-semibold text-white" data-testid="text-bag-count">{bag.count}</span>}
            </button>
            <button onClick={() => setMenu(true)} aria-label="Open menu" className="md:hidden p-2.5 rounded-full hover:bg-[#F2D7D0]/60" data-testid="button-menu"><Menu size={20} /></button>
          </div>
        </div>
      </header>

      <Sheet open={menu} onOpenChange={setMenu}>
        <SheetContent side="right" className="bg-[#FAF6F1] border-[#4A3B34]/10 w-[82vw] max-w-sm">
          <SheetTitle className="font-serif text-2xl font-normal">Hi, Me <Heart size={14} filled className="inline text-[#F2D7D0]" /></SheetTitle>
          <SheetDescription><Hand className="text-xl text-[#C9A66B]">where shall we look first?</Hand></SheetDescription>
          <nav className="mt-8 flex flex-col items-start gap-5 font-serif text-2xl">
            {nav.map((n) => <NavItem key={n.label} n={n} onDone={() => setMenu(false)} />)}
          </nav>
        </SheetContent>
      </Sheet>

      <main id="top">
        {/* HERO */}
        <section className="relative mx-auto max-w-6xl px-5 pt-10 pb-20 md:pt-16 md:pb-28 grid md:grid-cols-[1.05fr_1fr] gap-12 items-center">
          <div className="relative z-10">
            <Hand className="rise block text-2xl text-[#C9A66B] -rotate-2">hey you, it's Lora</Hand>
            <h1 className="rise mt-3 text-[2.6rem] leading-[1.05] sm:text-6xl md:text-[4.3rem] font-light tracking-tight" style={{ animationDelay: "120ms" }}>
              Little pieces for your <Doodle><em className="italic">everyday</em></Doodle>.
            </h1>
            <p className="rise mt-6 text-lg max-w-md text-[#4A3B34]/80" style={{ animationDelay: "240ms" }}>
              Picked by Lora, worn by you. Dainty gold, soft pearls and small sparkles from RM19, chosen like I'd choose for my little sister.
            </p>
            <div className="rise mt-9 flex flex-wrap items-center gap-3" style={{ animationDelay: "360ms" }}>
              <a href="#picks" className={btnCocoa} data-testid="button-shop-picks">Shop Lora's picks <ArrowRight size={16} /></a>
              <a href="#moods" className={btnSoft} data-testid="button-hero-moods">Pick by mood</a>
            </div>
            <p className="rise mt-10 font-serif italic text-[#4A3B34]/60" style={{ animationDelay: "480ms" }}>Little pieces, everyday you.</p>
          </div>

          <div className="relative">
            <div className="absolute -inset-4 md:-inset-6 rounded-[2.5rem] bg-[#F2D7D0] rotate-3" aria-hidden />
            <div className="relative rounded-[2rem] overflow-hidden aspect-[4/5] shadow-[0_30px_60px_-30px_rgba(74,59,52,.5)]">
              <img src={`${base}images/hero.jpg`} alt="Hands holding an open blush jewelry box with dainty gold pieces" className="w-full h-full object-cover" data-testid="img-hero" />
            </div>
            <div className="floaty absolute -bottom-6 -left-4 md:-left-10 bg-[#FAF6F1] rounded-2xl px-4 py-3 shadow-lg rotate-[-4deg] max-w-[190px]">
              <Hand className="text-xl leading-tight block">opened my drawer for you <Heart size={13} filled className="inline text-[#E8B4A8]" /></Hand>
            </div>
            <Sparkle size={26} className="twinkle absolute -top-8 right-6 text-[#C9A66B]" />
            <Sparkle size={14} className="twinkle absolute top-10 -right-5 text-[#C9A66B]" />
          </div>
        </section>

        {/* PICKS */}
        <section id="picks" className="scroll-mt-20 bg-[#F2D7D0]/35 py-20 md:py-28">
          <div className="mx-auto max-w-6xl px-5">
            <Reveal className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
              <div>
                <Hand className="text-2xl text-[#C9A66B]">fresh out of my drawer</Hand>
                <h2 className="text-4xl md:text-5xl font-light mt-1">Lora's Picks <em className="italic">this week</em></h2>
              </div>
              <p className="max-w-xs text-[#4A3B34]/70">Six things I keep reaching for. Tap one and I'll tell you why.</p>
            </Reveal>
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 md:gap-7">
              {featured.map((p, i) => (
                <Reveal key={p.id} delay={(i % 3) * 110}>
                  <ProductCard p={p} i={i} onOpen={() => setQuick(p)} onAdd={() => bag.add(p.id)} />
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* MOODS */}
        <section id="moods" className="scroll-mt-20 py-20 md:py-28 mx-auto max-w-6xl px-5">
          <Reveal className="text-center max-w-xl mx-auto mb-12">
            <h2 className="text-4xl md:text-5xl font-light">What's the <Doodle>mood</Doodle> today?</h2>
            <p className="mt-5 text-[#4A3B34]/70">Tell me where you're going. I'll tell you what to wear.</p>
          </Reveal>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-5" role="tablist">
            {moods.map((m, i) => (
              <Reveal key={m.id} delay={i * 90}>
                <button role="tab" aria-selected={mood === m.id} onClick={() => setMood(m.id)} data-testid={`button-mood-${m.id}`}
                  className={`group w-full text-left rounded-[1.6rem] p-2.5 transition-all duration-500 ${mood === m.id ? "bg-[#4A3B34] text-[#FAF6F1] -translate-y-1 shadow-xl" : "hover:-translate-y-1"}`} style={mood === m.id ? undefined : { background: m.tint }}>
                  <div className="aspect-square rounded-[1.2rem] overflow-hidden">
                    <img src={m.image} alt="" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                  </div>
                  <div className="px-2 pt-3 pb-1.5">
                    <div className="font-serif text-xl">{m.label}</div>
                    <div className={`text-sm ${mood === m.id ? "text-[#FAF6F1]/70" : "text-[#4A3B34]/65"}`}>{m.line}</div>
                  </div>
                </button>
              </Reveal>
            ))}
          </div>
          <div className="mt-10 rounded-[2rem] border border-dashed border-[#C9A66B]/60 p-5 md:p-8" aria-live="polite">
            <div className="flex items-center gap-3 mb-5">
              <Hand className="text-2xl">for {activeMood.label.toLowerCase()}, try...</Hand>
              <Scribble className="w-14 text-[#C9A66B]" />
            </div>
            <div key={mood} className="flex gap-4 overflow-x-auto pb-2 snap-x">
              {moodItems.map((p, i) => (
                <button key={p.id} onClick={() => setQuick(p)} className="rise snap-start shrink-0 w-40 md:w-48 text-left group" style={{ animationDelay: `${i * 60}ms` }} data-testid={`button-mood-product-${p.id}`}>
                  <div className="fabric rounded-2xl overflow-hidden aspect-square p-2"><img src={p.image} alt={p.name} className="w-full h-full object-cover rounded-xl transition-transform duration-500 group-hover:scale-[1.04]" /></div>
                  <div className="mt-2 text-sm font-medium">{p.name}</div>
                  <div className="text-sm text-[#4A3B34]/65">{rm(p.price)}</div>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* MOMENTS */}
        <section id="moments" className="scroll-mt-20 py-20 md:py-28 bg-[#4A3B34] text-[#FAF6F1] relative">
          <div className="mx-auto max-w-6xl px-5">
            <Reveal className="flex flex-col md:flex-row justify-between md:items-end gap-5 mb-12">
              <div>
                <Hand className="text-2xl text-[#F2D7D0]">you, wearing them</Hand>
                <h2 className="text-4xl md:text-5xl font-light mt-1">Lora <em className="italic text-[#C9A66B]">&amp;</em> Me moments</h2>
                <p className="mt-3 text-sm text-[#FAF6F1]/60">Sample photos for this preview. Real customer moments will appear here once shared.</p>
              </div>
              <a href={INSTAGRAM_URL} target="_blank" rel="noreferrer" className={`${btn} bg-[#FAF6F1] text-[#4A3B34] hover:-translate-y-0.5`} data-testid="link-instagram-moments"><Instagram size={16} /> @loraandme</a>
            </Reveal>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-5">
              {["m1", "m2", "m3", "m4", "drawer", "hero"].map((m, i) => (
                <Reveal key={m} delay={i * 80} className={i === 4 ? "col-span-2 md:col-span-2" : i === 5 ? "hidden md:block md:col-span-2" : ""}>
                  <div className={`group relative overflow-hidden rounded-2xl bg-[#FAF6F1] p-2 pb-7 ${i % 2 ? "rotate-[1.5deg]" : "-rotate-[1.5deg]"} hover:rotate-0 transition-transform duration-500`}>
                    <img src={`${base}images/${m}.jpg`} alt={`Sample styling photo ${i + 1}`} className={`w-full object-cover rounded-xl ${i >= 4 ? "aspect-[2/1]" : "aspect-square"}`} />
                    <span className="absolute bottom-1.5 left-3 font-[family-name:var(--font-hand)] text-[#4A3B34]/60">sample photo</span>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* STORY */}
        <section id="story" className="scroll-mt-20 py-20 md:py-32 mx-auto max-w-6xl px-5 grid md:grid-cols-2 gap-14 items-center">
          <Reveal className="relative order-2 md:order-1">
            <div className="rounded-[2rem] overflow-hidden aspect-[5/4] -rotate-2 shadow-[0_30px_60px_-30px_rgba(74,59,52,.45)]">
              <img src={`${base}images/drawer.jpg`} alt="An open drawer lined with blush linen, full of dainty jewelry" className="w-full h-full object-cover" />
            </div>
            <Sparkle size={30} className="twinkle absolute -top-5 -right-3 text-[#C9A66B]" />
          </Reveal>
          <Reveal className="order-1 md:order-2" delay={120}>
            <Hand className="text-2xl text-[#C9A66B]">a note from Lora</Hand>
            <h2 className="text-4xl md:text-5xl font-light mt-1 leading-tight">Every big sister has <Doodle>a drawer</Doodle>.</h2>
            <div className="mt-6 space-y-4 text-[#4A3B34]/80 text-lg leading-relaxed">
              <p>You know the one. Your sister opens it, digs around, and says "here, this would look so nice on you."</p>
              <p>That's Lora &amp; Me. I'm Lora. You're Me. I pick small, wearable pieces you'll actually put on every morning, at prices that don't need a second thought.</p>
            </div>
            <Hand className="block mt-6 text-3xl">love, Lora <Heart size={18} filled className="inline text-[#E8B4A8]" /></Hand>
            <button onClick={() => setPreview("story")} className={`${btnSoft} mt-7`} data-testid="button-full-story">Read the full story</button>
          </Reveal>
        </section>

        {/* NEWSLETTER */}
        <section className="px-5 pb-24">
          <Reveal className="relative mx-auto max-w-3xl fabric rounded-[2.5rem] px-6 py-14 md:px-16 text-center overflow-hidden">
            <Sparkle size={18} className="twinkle absolute top-8 left-10 text-[#C9A66B]" />
            <Heart size={20} className="absolute bottom-10 right-10 text-[#C9A66B] rotate-12" />
            <h2 className="text-3xl md:text-4xl font-light">Get a little note from <em className="italic">Lora</em> every week</h2>
            <p className="mt-4 text-[#4A3B34]/75">New picks, how I'm styling them, and the odd story. Short and sweet, promise.</p>
            {noted ? (
              <div className="mt-8 rounded-2xl bg-[#FAF6F1]/80 p-5" role="status" data-testid="status-newsletter">
                <Hand className="text-2xl">thank you for wanting in!</Hand>
                <p className="text-sm mt-1 text-[#4A3B34]/75">This is a preview, so the newsletter isn't connected yet and your email wasn't saved or sent anywhere.</p>
              </div>
            ) : (
              <form onSubmit={(e) => { e.preventDefault(); if (email.includes("@")) setNoted(true); }} className="mt-8 flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
                <label htmlFor="nl" className="sr-only">Email</label>
                <input id="nl" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="your@email.com" className="flex-1 rounded-full bg-[#FAF6F1] px-5 py-3 text-sm outline-none ring-1 ring-[#4A3B34]/10 focus:ring-2 focus:ring-[#C9A66B]" data-testid="input-newsletter-email" />
                <button className={btnCocoa} data-testid="button-newsletter">Send me notes</button>
              </form>
            )}
            <p className="mt-4 text-xs text-[#4A3B34]/55">Preview only: signup is not connected yet.</p>
          </Reveal>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="border-t border-[#4A3B34]/10">
        <div className="mx-auto max-w-6xl px-5 py-12 grid md:grid-cols-3 gap-8 items-start">
          <div>
            <div className="font-serif text-3xl">Lora <span className="italic text-[#C9A66B]">&amp;</span> Me</div>
            <Hand className="text-xl text-[#4A3B34]/70">Little pieces, everyday you.</Hand>
          </div>
          <div className="flex flex-col gap-2 text-sm">
            {nav.map((n) => <NavItem key={n.label} n={n} />)}
          </div>
          <div className="text-sm text-[#4A3B34]/70 space-y-2">
            <p>Everyday jewelry from Malaysia, priced in RM.</p>
            <a href={INSTAGRAM_URL} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 hover:text-[#C9A66B]" data-testid="link-instagram-footer"><Instagram size={15} /> @loraandme</a>
          </div>
        </div>
      </footer>

      {/* floating questions */}
      <button onClick={() => setPreview("questions")} className="fixed bottom-5 right-5 z-40 flex items-center gap-2 rounded-full bg-[#4A3B34] text-[#FAF6F1] pl-4 pr-5 py-3 shadow-[0_14px_30px_-12px_rgba(74,59,52,.7)] hover:-translate-y-1 transition-transform" data-testid="button-questions">
        <MessageCircle size={18} /> <span className="text-sm">Ask Lora</span>
      </button>

      {/* quick view */}
      <Dialog open={!!quick} onOpenChange={(o) => !o && setQuick(null)}>
        <DialogContent className="bg-[#FAF6F1] border-none rounded-[2rem] p-0 overflow-hidden max-w-3xl sm:rounded-[2rem]">
          {quick && (
            <div className="grid md:grid-cols-2">
              <div className="fabric p-4"><img src={quick.image} alt={quick.name} className="w-full aspect-square object-cover rounded-2xl" /></div>
              <div className="p-7 flex flex-col">
                <DialogTitle className="font-serif text-3xl font-light">{quick.name}</DialogTitle>
                <div className="text-xl mt-2" data-testid="text-quick-price">{rm(quick.price)}</div>
                <DialogDescription asChild>
                  <div className="mt-5 rounded-2xl bg-[#F2D7D0]/50 p-4 -rotate-1">
                    <Hand className="text-sm uppercase tracking-widest text-[#C9A66B] block">Lora says</Hand>
                    <Hand className="text-2xl text-[#4A3B34] leading-tight">{quick.note} <Heart size={14} filled className="inline text-[#E8B4A8]" /></Hand>
                  </div>
                </DialogDescription>
                <p className="mt-5 text-sm text-[#4A3B34]/70">{quick.material}</p>
                <p className="text-sm text-[#4A3B34]/70 capitalize">Good for: {quick.moods.map((m) => m.replace("-", " ")).join(", ")}</p>
                <button onClick={() => { bag.add(quick.id); setQuick(null); bag.setOpen(true); }} className={`${btnCocoa} mt-auto pt-3`} data-testid="button-quick-add">Add to my bag (preview)</button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* preview dialogs */}
      <Dialog open={!!preview} onOpenChange={(o) => !o && setPreview(null)}>
        <DialogContent className="bg-[#FAF6F1] border-none rounded-[2rem] sm:rounded-[2rem] max-w-md text-center p-8">
          {preview && (
            <>
              <Sparkle size={22} className="mx-auto text-[#C9A66B] twinkle" />
              <DialogTitle className="font-serif text-2xl font-light">{previews[preview].title}</DialogTitle>
              <DialogDescription className="text-[#4A3B34]/75 leading-relaxed">{previews[preview].body}</DialogDescription>
              {preview === "questions" && (
                <a href={INSTAGRAM_URL} target="_blank" rel="noreferrer" className={`${btnCocoa} mx-auto`} data-testid="link-instagram-dialog"><Instagram size={16} /> Say hi on Instagram</a>
              )}
              <Hand className="text-xl">talk soon, Lora</Hand>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* bag */}
      <Sheet open={bag.open} onOpenChange={bag.setOpen}>
        <SheetContent side="right" className="bg-[#FAF6F1] border-[#4A3B34]/10 w-[90vw] max-w-md flex flex-col">
          <SheetTitle className="font-serif text-2xl font-light">Your drawer</SheetTitle>
          <SheetDescription className="text-xs">Saved in this browser only. Preview, not a real cart.</SheetDescription>
          {bag.lines.length === 0 ? (
            <div className="flex-1 grid place-items-center text-center">
              <div>
                <Heart size={40} className="mx-auto text-[#C9A66B]" />
                <Hand className="block text-2xl mt-4 max-w-[240px]">Your drawer is still empty, let me help you pick something?</Hand>
                <a href="#picks" onClick={() => bag.setOpen(false)} className={`${btnCocoa} mt-6`} data-testid="button-empty-picks">See Lora's picks</a>
              </div>
            </div>
          ) : (
            <>
              <ul className="flex-1 overflow-y-auto mt-4 space-y-4">
                {bag.lines.map((l) => (
                  <li key={l.id} className="flex gap-3 items-center" data-testid={`row-bag-${l.id}`}>
                    <img src={l.product.image} alt="" className="w-16 h-16 rounded-xl object-cover" />
                    <div className="flex-1">
                      <div className="text-sm font-medium">{l.product.name}</div>
                      <div className="text-sm text-[#4A3B34]/65">{rm(l.product.price)}</div>
                    </div>
                    <div className="flex items-center gap-1 rounded-full ring-1 ring-[#4A3B34]/15 px-1">
                      <button aria-label="Decrease" onClick={() => bag.setQty(l.id, l.qty - 1)} className="p-1.5" data-testid={`button-dec-${l.id}`}>{l.qty === 1 ? <X size={13} /> : <Minus size={13} />}</button>
                      <span className="text-sm w-4 text-center">{l.qty}</span>
                      <button aria-label="Increase" onClick={() => bag.setQty(l.id, l.qty + 1)} className="p-1.5" data-testid={`button-inc-${l.id}`}><Plus size={13} /></button>
                    </div>
                  </li>
                ))}
              </ul>
              <div className="border-t border-[#4A3B34]/10 pt-4">
                <div className="flex justify-between text-lg"><span>Subtotal</span><span data-testid="text-bag-total">{rm(bag.total)}</span></div>
                <button onClick={() => { bag.setOpen(false); setPreview("checkout"); }} className={`${btnCocoa} w-full mt-4`} data-testid="button-checkout">Checkout (coming soon)</button>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}

function ProductCard({ p, i, onOpen, onAdd }: { p: Product; i: number; onOpen: () => void; onAdd: () => void }) {
  const [added, setAdded] = useState(false);
  return (
    <article className="lift group rounded-[1.6rem] bg-[#FAF6F1] p-2.5 md:p-3 h-full flex flex-col" data-testid={`card-product-${p.id}`}>
      <button onClick={onOpen} className="relative fabric rounded-[1.2rem] p-2 md:p-3 overflow-hidden text-left" data-testid={`button-quick-${p.id}`} aria-label={`Quick look at ${p.name}`}>
        <img src={p.image} alt={p.name} className="w-full aspect-square object-cover rounded-xl transition-transform duration-700 group-hover:scale-[1.04]" />
        <span className={`absolute top-4 left-4 bg-[#FAF6F1]/90 rounded-full px-3 py-0.5 ${i % 2 ? "rotate-2" : "-rotate-3"}`}>
          <Hand className="text-base md:text-lg">Lora's pick <Heart size={11} filled className="inline text-[#E8B4A8]" /></Hand>
        </span>
      </button>
      <div className="px-1.5 pt-3 flex-1 flex flex-col">
        <Hand className="text-lg md:text-xl leading-tight text-[#4A3B34]/75 block">"{p.note}"</Hand>
        <div className="mt-2 flex items-end justify-between gap-2 mt-auto pt-2">
          <div>
            <h3 className="font-serif text-base md:text-lg leading-tight">{p.name}</h3>
            <div className="text-sm text-[#4A3B34]/70" data-testid={`text-price-${p.id}`}>{rm(p.price)}</div>
          </div>
          <button onClick={() => { onAdd(); setAdded(true); setTimeout(() => setAdded(false), 1400); }} aria-label={`Add ${p.name} to bag`}
            className={`shrink-0 grid place-items-center w-9 h-9 rounded-full transition-all duration-300 ${added ? "bg-[#C9A66B] text-white scale-110" : "bg-[#F2D7D0] hover:bg-[#4A3B34] hover:text-[#FAF6F1]"}`} data-testid={`button-add-${p.id}`}>
            {added ? <Heart size={15} filled /> : <Plus size={16} />}
          </button>
        </div>
      </div>
    </article>
  );
}
