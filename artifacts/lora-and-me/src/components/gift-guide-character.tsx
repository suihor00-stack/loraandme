import { useEffect, useRef, useState } from "react";
import { GIFT_PORTRAITS, type GiftExpression, type GiftReaction } from "@/lib/gift-guide-interaction";

const expressions = Object.keys(GIFT_PORTRAITS) as GiftExpression[];

export function GiftGuideCharacter({ reaction }: { reaction: GiftReaction }) {
  const images = useRef<Partial<Record<GiftExpression, HTMLImageElement>>>({});
  const requestIdRef = useRef(0);
  const [displayed, setDisplayed] = useState(reaction);

  useEffect(() => {
    const requestId = ++requestIdRef.current;

    const commit = () => {
      if (requestIdRef.current !== requestId) return;
      setDisplayed((prev) =>
        prev.expression === reaction.expression && prev.message === reaction.message
          ? prev
          : reaction,
      );
    };

    // If the mapped expression is unchanged, update only the response text immediately.
    if (displayed.expression === reaction.expression) {
      commit();
      return;
    }

    const image = images.current[reaction.expression];
    // All four real images preload on mount without blocking initial paint.
    // Ensure the incoming portrait is decoded before switching, and guard against
    // stale resolutions during rapid selection changes.
    if (image?.complete && image.naturalWidth > 0) {
      commit();
    } else if (image) {
      void image.decode().then(commit).catch(() => {
        // Keep browser image error visible rather than substituting artwork.
        commit();
      });
    } else {
      commit();
    }
  }, [reaction.expression, reaction.message, displayed.expression]);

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
