import { useEffect, useState } from "react";

export const loraPortraits = {
  welcome: "lora-01-welcome.webp",
  wink: "lora-02-wink.webp",
  thinking: "lora-03-thinking.webp",
  laugh: "lora-04-laugh.webp",
  idea: "lora-05-idea.webp",
  delighted: "lora-06-delighted.webp",
} as const;

export type LoraExpression = keyof typeof loraPortraits;
const portraitUrl = (expression: LoraExpression) =>
  `${import.meta.env.BASE_URL}images/lora/${loraPortraits[expression]}`;

export function usePrepareLoraPortraits() {
  useEffect(() => {
    let cancelled = false;
    const prepare = () => {
      if (cancelled) return;
      for (const expression of Object.keys(loraPortraits) as LoraExpression[]) {
        if (expression === "welcome") continue;
        const portrait = new Image();
        portrait.decoding = "async";
        portrait.src = portraitUrl(expression);
      }
    };
    if (typeof window.requestIdleCallback === "function") {
      const idle = window.requestIdleCallback(prepare);
      return () => { cancelled = true; window.cancelIdleCallback(idle); };
    }
    const frame = window.requestAnimationFrame(prepare);
    return () => { cancelled = true; window.cancelAnimationFrame(frame); };
  }, []);
}

export function LoraAvatar({ expression, testId }: { expression: LoraExpression; testId?: string }) {
  return <LoraPortrait key={expression} expression={expression} testId={testId}/>;
}

function LoraPortrait({ expression, testId }: { expression: LoraExpression; testId?: string }) {
  const [fallback, setFallback] = useState<0 | 1 | 2>(0);
  const renderedExpression = fallback === 1 ? "welcome" : expression;
  return <span className="home-lora-avatar mt-1 shrink-0" data-expression={expression} data-fallback={fallback} data-testid={testId}>
    {fallback === 2
      ? <span className="home-lora-initial" role="img" aria-label="Lora, virtual jewellery guide">L</span>
      : <img
          className="home-lora-portrait"
          src={portraitUrl(renderedExpression)}
          alt={`Lora, virtual jewellery guide — ${renderedExpression} expression`}
          width="48"
          height="48"
          decoding="async"
          onError={() => setFallback((current) => current === 0 && expression !== "welcome" ? 1 : 2)}
        />}
  </span>;
}
