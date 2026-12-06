import { useId } from "react";
import "./hero-wordmark.css";

// Centre-line guides reveal the supplied, unmodified filled SVG. These strokes
// are only a mask: they never draw or replace any of the visible brand artwork.
const penStrokes = [
  { name: "l", start: 0, duration: .46, d: "M54 288 C124 296 248 206 250 115 C260 54 214 30 178 78 C142 120 130 179 146 254 C153 323 184 340 219 334 C264 334 277 286 290 247" },
  { name: "o", start: .46, duration: .24, d: "M290 247 C294 195 341 166 375 196 C416 219 404 275 374 288 C339 301 300 279 296 252" },
  { name: "r", start: .7, duration: .24, d: "M398 245 L451 217 L453 294 L451 218 C459 179 495 174 539 205" },
  { name: "a", start: .94, duration: .36, d: "M604 168 C639 128 681 165 683 213 C698 278 654 305 615 293 C578 285 584 241 608 229 C633 213 662 214 684 225 C678 260 686 277 722 291 C754 310 781 292 795 267" },
  { name: "ampersand", start: 1.3, duration: .4, d: "M367 430 C365 466 332 499 305 507 C268 520 249 500 256 466 C258 434 290 415 314 391 C334 375 331 350 311 351 C294 349 286 366 289 385 C293 414 326 447 350 472 C379 508 414 524 448 503" },
  { name: "m", start: 1.7, duration: .36, d: "M448 503 C477 480 469 438 493 417 C535 375 569 427 583 485 C581 430 610 397 639 404 C693 392 687 455 718 484 C740 510 773 505 802 491" },
  { name: "e", start: 2.06, duration: .29, d: "M802 491 C760 463 776 407 805 390 C848 352 886 405 851 441 C825 470 782 482 792 490 C829 531 898 505 923 466" },
  { name: "period", start: 2.35, duration: .15, d: "M963 497 L975 497" },
];

export function HeroWordmark() {
  const maskId = `hero-pen-${useId().replaceAll(":", "")}`;
  return <svg
    className="home-hero-logo hero-handwriting block origin-left"
    viewBox="0 0 1100 608"
    role="img"
    aria-label="Lora & Me"
    data-testid="img-hero-logo"
  >
    <title>Lora &amp; Me</title>
    <defs>
      <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width="1100" height="608" style={{ maskType: "alpha" }}>
        <g transform="scale(1.07421875)" fill="none" stroke="white" strokeWidth="56" strokeLinecap="round" strokeLinejoin="round">
          {penStrokes.map((stroke) => <path
            key={stroke.name}
            data-pen={stroke.name}
            className="hero-pen-stroke"
            d={stroke.d}
            pathLength="1"
            strokeDasharray="1"
            strokeDashoffset="1"
            style={{ animationDuration: `${stroke.duration}s`, animationDelay: `${stroke.start}s` }}
          />)}
        </g>
      </mask>
    </defs>
    <image
      href={`${import.meta.env.BASE_URL}brand/logo-stacked-warm-ivory.svg`}
      width="1100"
      height="608"
      preserveAspectRatio="xMidYMid meet"
      mask={`url(#${maskId})`}
    />
  </svg>;
}
