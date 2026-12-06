export function BrandLogo({ footer = false, inverse = false, colourway = false }: { footer?: boolean; inverse?: boolean; colourway?: boolean }) {
  const logoColour = colourway ? (footer ? "soft-butter" : inverse ? "ivory" : "wine") : footer || inverse ? "ivory" : "olive";
  return (
    <span className={`${footer ? "inline-flex shrink-0 bg-[#4A4D32] p-10" : "inline-flex shrink-0 p-6 md:p-[31.2px]"} ${colourway && footer ? "brand-logo-burgundy-footer" : ""}`}>
      <img
        src={`${import.meta.env.BASE_URL}brand/logo-stacked-${logoColour}.svg`}
        alt="Lora & Me"
        className={footer ? "block h-20 w-auto max-w-none" : "block h-12 w-auto max-w-none md:h-[62.4px]"}
      />
    </span>
  );
}
