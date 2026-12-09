import { useEffect, useRef, useState } from "react";
import { GIFT_PORTRAITS, type GiftExpression, type GiftReaction } from "@/lib/gift-guide-interaction";

const expressions = Object.keys(GIFT_PORTRAITS) as GiftExpression[];

export function GiftGuideCharacter({ reaction }: { reaction: GiftReaction }) {
  const images = useRef<Partial<Record<GiftExpression, HTMLImageElement>>>({});
  const [displayed, setDisplayed] = useState(reaction);

  useEffect(() => {
    let cancelled = false;
    const image = images.current[reaction.expression];
    const showReaction = () => {
      if (!cancelled) setDisplayed(reaction);
    };
    // All four real images preload on mount. Keep the previous image and speech
    // visible until the next image has decoded, including during rapid choices.
    if (image?.complete && image.naturalWidth > 0) showReaction();
    else if (image) void image.decode().then(showReaction).catch(() => {
      // A failed asset remains a visible browser image error, not a substitute.
      showReaction();
    });
    return () => { cancelled = true; };
  }, [reaction.expression, reaction.message]);

  return (
    <div className="gift-guide-character-col">
      <div className="gift-guide-listening-portrait">
        {expressions.map((expression) => {
          const active = displayed.expression === expression;
          return (
            <img
              key={expression}
              ref={(image) => {
                if (image) images.current[expression] = image;
              }}
              src={`${import.meta.env.BASE_URL}images/lora/${GIFT_PORTRAITS[expression]}`}
              alt={active ? `Lora looking ${expression}, leaning out of her oval cameo frame` : ""}
              aria-hidden={!active}
              width={960}
              height={1200}
              loading="eager"
              fetchPriority={expression === "listening" ? "high" : "auto"}
              decoding="async"
              data-testid={active ? "gift-lora-intro-portrait" : undefined}
              data-expression={expression}
              className={`gift-guide-expression${active ? " is-active" : ""}`}
            />
          );
        })}
      </div>
      <p
        className="gift-guide-character-copy"
        aria-live="polite"
        aria-atomic="true"
        data-testid="gift-lora-intro-message"
      >
        <span key={displayed.message} className="gift-guide-message-fade">
          “{displayed.message}”
        </span>
      </p>
    </div>
  );
}
