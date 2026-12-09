export function BrandLogo({
  footer = false,
  inverse = false,
  colourway = true,
  compactMobile = false,
}: {
  footer?: boolean;
  inverse?: boolean;
  colourway?: boolean;
  compactMobile?: boolean;
}) {
  const logoColour = colourway ? (footer ? "butter" : inverse ? "ivory" : "wine") : footer || inverse ? "ivory" : "olive";
  const src = `${import.meta.env.BASE_URL}brand/logo-stacked-${logoColour}.svg`;

  if (compactMobile && !footer) {
    // Crop only the supplied wordmark's 41px transparent edges on mobile so the
    // visible artwork is geometrically centred at ~74px wide inside a 62px header.
    return (
      <>
        <span
          className="relative block h-[38.2px] w-[74px] shrink-0 overflow-hidden md:hidden"
          aria-hidden="false"
        >
          <img
            src={src}
            alt="Lora & Me"
            className="absolute block h-[44.15px] w-[79.96px] max-w-none -translate-x-[3.72727%] -translate-y-[6.74342%]"
          />
        </span>
        <span className="hidden shrink-0 md:inline-flex md:p-[31.2px]">
          <img
            src={src}
            alt="Lora & Me"
            className="block h-[62.4px] w-auto max-w-none"
          />
        </span>
      </>
    );
  }

  return (
    <span className={`${footer ? "inline-flex shrink-0 bg-[#582D40] p-10" : "inline-flex shrink-0 p-6 md:p-[31.2px]"} ${colourway && footer ? "brand-logo-burgundy-footer" : ""}`}>
      <img
        src={src}
        alt="Lora & Me"
        className={footer ? "block h-20 w-auto max-w-none" : "block h-12 w-auto max-w-none md:h-[62.4px]"}
      />
    </span>
  );
}
