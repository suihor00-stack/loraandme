export function BrandLogo({ footer = false, inverse = false }: { footer?: boolean; inverse?: boolean }) {
  return (
    <span className={footer ? "inline-flex shrink-0 bg-[#4A4D32] p-10" : "inline-flex shrink-0 p-6 md:p-[31.2px]"}>
      <img
        src={`${import.meta.env.BASE_URL}brand/logo-stacked-${footer || inverse ? "ivory" : "olive"}.svg`}
        alt="Lora & Me"
        className={footer ? "block h-20 w-auto max-w-none" : "block h-12 w-auto max-w-none md:h-[62.4px]"}
      />
    </span>
  );
}
