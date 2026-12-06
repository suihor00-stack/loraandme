import type { ReactNode } from "react";

export function Sparkle({ className = "", size = 18 }: { className?: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden className={className}>
      <path d="M12 2c.6 4.8 2.6 7.6 9 10-6.4 2.4-8.4 5.2-9 10-.6-4.8-2.6-7.6-9-10 6.4-2.4 8.4-5.2 9-10z" fill="currentColor" />
    </svg>
  );
}

export function Heart({ className = "", size = 16, filled = false }: { className?: string; size?: number; filled?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden className={className}>
      <path d="M12 20.5c-1-1-8.5-5.6-8.5-11.1C3.5 6.3 5.6 4 8.2 4c1.7 0 3 .9 3.8 2.3C12.8 4.9 14.1 4 15.8 4c2.6 0 4.7 2.3 4.7 5.4 0 5.5-7.5 10.1-8.5 11.1z"
        fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Wraps a word with a hand-drawn underline doodle. */
export function Doodle({ children, color = "#C9A66B" }: { children: ReactNode; color?: string }) {
  return (
    <span className="relative inline-block whitespace-nowrap">
      {children}
      <svg viewBox="0 0 200 14" preserveAspectRatio="none" aria-hidden className="absolute left-0 -bottom-1.5 w-full h-3">
        <path d="M3 9c30-6 70-7 110-4 28 2 52 1 84-4" fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" />
      </svg>
    </span>
  );
}

export function Scribble({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 90 40" aria-hidden className={className}>
      <path d="M4 30c14-18 30-24 46-14 8 5 4 14-4 10-6-3 2-16 18-16 8 0 14 4 20 10" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M78 14l6 6-8 2" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Hand({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <span className={`font-[family-name:var(--font-hand)] ${className}`}>{children}</span>;
}
