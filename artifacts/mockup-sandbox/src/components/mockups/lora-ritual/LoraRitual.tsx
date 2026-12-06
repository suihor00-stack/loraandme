import { useState } from "react";
import { ArrowDownRight, ArrowRight, Bookmark, Check, Menu, Plus } from "lucide-react";

const looks = [
  {
    id: "desk",
    label: "Desk to dinner",
    note: "A little polish, no second thought.",
    mood: "WORK DAYS · THEN WHATEVER",
    title: "The in-between",
    detail: "A clean line at your collar, a soft glint when you tuck your hair back. These are the pieces that move with the day.",
    hero: "lora-ritual-wide.jpg",
    pieces: [
      { name: "Two-Layer Chain Set", price: "RM 69", image: "lora-ritual-neck.jpg" },
      { name: "Mini Huggie Hoops", price: "RM 29", image: "lora-ritual-ear.jpg" },
      { name: "Soft Dome Ring", price: "RM 38", image: "lora-ritual-hand.jpg" },
    ],
  },
  {
    id: "slow",
    label: "A slower Sunday",
    note: "Sun on your hands. Nothing urgent.",
    mood: "OFF DUTY · ALL DAY",
    title: "Easy company",
    detail: "Barely-there shapes with just enough warmth. Wear them from your first coffee to the last little errand.",
    hero: "lora-ritual-bracelet.jpg",
    pieces: [
      { name: "Fine Chain Bracelet", price: "RM 35", image: "lora-ritual-bracelet.jpg" },
      { name: "Stacking Ring Trio", price: "RM 45", image: "lora-ritual-rings.jpg" },
      { name: "Pearl Drop Earrings", price: "RM 39", image: "lora-ritual-ear.jpg" },
    ],
  },
  {
    id: "occasion",
    label: "A little occasion",
    note: "One detail that changes everything.",
    mood: "AFTER HOURS · YOUR WAY",
    title: "Soft entrance",
    detail: "A glimmer beside your face and a little movement at the neckline. Nothing too dressed up; just unmistakably you.",
    hero: "lora-ritual-neck.jpg",
    pieces: [
      { name: "Pearl Drop Earrings", price: "RM 39", image: "lora-ritual-ear.jpg" },
      { name: "Two-Layer Chain Set", price: "RM 69", image: "lora-ritual-neck.jpg" },
      { name: "Single Pearl Ring", price: "RM 32", image: "lora-ritual-rings.jpg" },
    ],
  },
];

export default function LoraRitual() {
  const [active, setActive] = useState("desk");
  const [selected, setSelected] = useState<string[]>(["Two-Layer Chain Set", "Mini Huggie Hoops"]);
  const [saved, setSaved] = useState(false);
  const [added, setAdded] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const look = looks.find((item) => item.id === active) ?? looks[0];

  const changeLook = (id: string) => {
    const next = looks.find((item) => item.id === id);
    if (!next) return;
    setActive(id);
    setSelected(next.pieces.slice(0, 2).map((piece) => piece.name));
    setAdded(false);
  };
  const togglePiece = (name: string) => {
    setSelected((items) => items.includes(name) ? items.filter((item) => item !== name) : [...items, name]);
    setAdded(false);
  };

  return (
    <main className="min-h-[100dvh] bg-[#f3f0e8] text-[#292b22]" style={{ fontFamily: "'Satoshi', 'Avenir Next', sans-serif" }}>
      <header className="relative z-20 flex h-[74px] items-center justify-between border-b border-[#333525]/15 px-5 sm:px-9 lg:px-[5.2vw]">
        <button onClick={() => setMenuOpen(!menuOpen)} className="flex items-center gap-3 text-[11px] uppercase tracking-[.14em] text-[#4b5037] hover:text-[#9b644b]" aria-label="Toggle menu">
          <Menu size={17} strokeWidth={1.4} /><span className="hidden sm:inline">The edit</span>
        </button>
        <a href="#start" className="absolute left-1/2 flex -translate-x-1/2 items-center no-underline" aria-label="Lora & Me home">
          <img src="/__mockup/images/lora-ritual-logo-olive.svg" alt="Lora & Me" className="h-auto w-[116px] sm:w-[132px]" />
        </a>
        <button onClick={() => setSaved(!saved)} aria-label={saved ? "Remove saved edit" : "Save this edit"} className="flex items-center gap-2 text-[11px] uppercase tracking-[.13em] text-[#4b5037]">
          <span className="hidden sm:inline">{saved ? "Saved" : "Save edit"}</span><Bookmark size={17} strokeWidth={1.4} fill={saved ? "#4A4D32" : "none"} />
        </button>
      </header>

      {menuOpen && <nav className="absolute left-5 top-[66px] z-30 w-56 border border-[#333525]/15 bg-[#f8f6f0] p-5 shadow-xl sm:left-9">
        <p className="mb-4 text-[9px] uppercase tracking-[.2em] text-[#898b75]">A small way in</p>
        {["Your daily edit", "The whole collection", "A gift, perhaps"].map((label) => <button key={label} onClick={() => setMenuOpen(false)} className="block w-full border-t border-[#333525]/10 py-3 text-left text-sm hover:text-[#a8765a]">{label}</button>)}
      </nav>}

      <section id="start" className="mx-auto grid max-w-[1580px] lg:min-h-[calc(100dvh-74px)] lg:grid-cols-[minmax(390px,.88fr)_minmax(500px,1.12fr)]">
        <div className="flex flex-col px-6 pb-10 pt-10 sm:px-10 lg:justify-center lg:px-[7vw] lg:py-14">
          <div className="mb-10 flex items-center gap-3 text-[10px] uppercase tracking-[.19em] text-[#73765e]">
            <span className="grid h-7 w-7 place-items-center rounded-full border border-[#74775d]/45 font-serif text-[14px] italic text-[#a8765a]">01</span>
            <span>A personal edit, by Lora</span>
          </div>
          <p className="mb-4 text-[10px] uppercase tracking-[.2em] text-[#a8765a]">Tell me about today</p>
          <h1 className="max-w-[560px] font-serif text-[clamp(3.7rem,7.3vw,7.2rem)] font-normal leading-[.83] tracking-[-.065em]">
            What’s<br />on <i className="font-normal text-[#707456]">your</i><br />agenda?
          </h1>
          <p className="mt-7 max-w-[370px] text-[14px] leading-[1.75] text-[#5f6052]">Not a trend report. Just a few pieces that might feel right for the day you’re having.</p>
          <div className="mt-9 space-y-2" role="group" aria-label="Choose your day">
            {looks.map((option, index) => <button key={option.id} onClick={() => changeLook(option.id)} aria-pressed={active === option.id} className={`group flex w-full items-center gap-4 border-b py-4 text-left transition-colors ${active === option.id ? "border-[#74775d] text-[#292b22]" : "border-[#333525]/15 text-[#858675] hover:text-[#292b22]"}`}>
              <span className={`font-serif text-[15px] italic ${active === option.id ? "text-[#a8765a]" : "text-[#a8a998]"}`}>0{index + 1}</span>
              <span className="min-w-0 flex-1">
                <span className="block text-[17px] tracking-[-.02em]">{option.label}</span>
                <span className="mt-1 block text-[11px] text-[#77796b]">{option.note}</span>
              </span>
              <ArrowRight size={16} strokeWidth={1.2} className={`transition-transform ${active === option.id ? "translate-x-0 text-[#a8765a]" : "-translate-x-1 opacity-0 group-hover:translate-x-0 group-hover:opacity-100"}`} />
            </button>)}
          </div>
          <p className="mt-8 text-[10px] uppercase tracking-[.15em] text-[#73765e]">A considered little starting point</p>
        </div>

        <div className="relative min-h-[680px] overflow-hidden bg-[#d9d5c8] lg:min-h-[calc(100dvh-74px)]">
          <img key={look.hero} src={`/__mockup/images/${look.hero}`} alt="A close, softly lit view of jewellery worn in an everyday moment" className="absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-500" />
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(31,34,25,.26),transparent_34%,transparent_61%,rgba(31,34,25,.48))]" />
          <div className="absolute left-6 top-6 flex items-center gap-2 text-[9px] uppercase tracking-[.2em] text-[#fffaf0] sm:left-10 sm:top-9">
            <span className="h-px w-7 bg-[#fffaf0]/80" /> {look.mood}
          </div>
          <button onClick={() => setSaved(!saved)} className="absolute right-6 top-6 grid h-10 w-10 place-items-center rounded-full border border-white/65 text-white backdrop-blur-sm transition-colors hover:bg-white/20 sm:right-10 sm:top-9" aria-label={saved ? "Unsave this look" : "Save this look"}>
            <Bookmark size={17} strokeWidth={1.4} fill={saved ? "#fffaf0" : "none"} />
          </button>
          <div className="absolute bottom-0 left-0 right-0 px-6 pb-7 pt-16 text-[#fffaf0] sm:px-10 sm:pb-10">
            <div className="flex flex-col justify-between gap-7 xl:flex-row xl:items-end">
              <div className="max-w-[420px]">
                <p className="mb-3 text-[9px] uppercase tracking-[.2em] text-white/75">Lora’s note · edit no. 04</p>
                <h2 className="font-serif text-[clamp(2.7rem,5vw,5.1rem)] leading-[.88] tracking-[-.055em]">{look.title}</h2>
                <p className="mt-4 max-w-[350px] text-[13px] leading-[1.65] text-white/85">{look.detail}</p>
              </div>
              <div className="flex shrink-0 items-center gap-3">
                <span className="mr-1 text-[10px] uppercase tracking-[.17em] text-white/80">{selected.length} pieces in your edit</span>
                <button onClick={() => setAdded(true)} className="inline-flex min-h-12 items-center gap-7 border border-[#f7f3eb] bg-[#f7f3eb] px-5 text-[11px] uppercase tracking-[.12em] text-[#36392a] transition-colors hover:bg-transparent hover:text-white">
                  {added ? <><Check size={14} /> Edit saved</> : <>Keep this edit <ArrowDownRight size={15} /></>}
                </button>
              </div>
            </div>
          </div>
          <div className="absolute bottom-[215px] right-6 hidden w-[210px] border border-white/65 bg-[#f4f1e9]/95 p-3 text-[#292b22] backdrop-blur-sm sm:block xl:right-10">
            <div className="flex items-center justify-between border-b border-[#333525]/15 pb-2">
              <span className="text-[9px] uppercase tracking-[.16em] text-[#74765e]">In the edit</span>
              <span className="font-serif text-[13px] italic text-[#a8765a]">L.</span>
            </div>
            <div className="mt-2 space-y-1">
              {look.pieces.map((piece) => <button key={piece.name} onClick={() => togglePiece(piece.name)} className={`flex w-full items-center gap-2 py-1.5 text-left ${selected.includes(piece.name) ? "opacity-100" : "opacity-45"}`}>
                <span className="relative h-9 w-9 shrink-0 overflow-hidden bg-[#e2ded1]"><img src={`/__mockup/images/${piece.image}`} alt="" className="h-full w-full object-cover" />{selected.includes(piece.name) && <span className="absolute inset-0 grid place-items-center bg-[#292b22]/35 text-white"><Check size={12} /></span>}</span>
                <span className="min-w-0 flex-1"><span className="block truncate text-[10px]">{piece.name}</span><span className="text-[9px] text-[#77796b]">{piece.price}</span></span>
                <span className="grid h-6 w-6 place-items-center text-[#a8765a]">{selected.includes(piece.name) ? <Check size={13} /> : <Plus size={13} />}</span>
              </button>)}
            </div>
          </div>
          <div className="absolute right-6 top-1/2 -translate-y-1/2 rotate-90 text-[9px] uppercase tracking-[.28em] text-white/85 [writing-mode:vertical-rl] sm:right-10">A little more you</div>
        </div>
      </section>
      <footer className="flex items-center justify-between border-t border-[#333525]/15 px-5 py-4 text-[9px] uppercase tracking-[.17em] text-[#77796b] sm:px-9 lg:px-[5.2vw]">
        <span>Made for your everyday</span>
        <span className="hidden sm:inline">Malaysia · Singapore</span>
        <button onClick={() => changeLook(looks[(looks.findIndex((item) => item.id === active) + 1) % looks.length].id)} className="inline-flex items-center gap-2 text-[#4b5037] hover:text-[#a8765a]">Another day <ArrowRight size={13} /></button>
      </footer>
    </main>
  );
}
