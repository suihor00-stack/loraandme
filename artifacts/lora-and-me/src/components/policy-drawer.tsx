import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import {
  RETURNS_POLICY_COPY,
  SHIPPING_POLICY_COPY,
  type PolicyKind,
} from "@/data/policies";
import { usePolicyDrawer } from "@/hooks/use-policy-drawer";
import {
  ReturnsPolicyContent,
  ShippingPolicyContent,
} from "@/components/policy-content";
import "./faq-drawer.css";
import "./policy-drawer.css";

const FOCUSABLE_SELECTOR = [
  'a[href]:not([tabindex="-1"])',
  'button:not([disabled]):not([tabindex="-1"])',
  'input:not([disabled]):not([tabindex="-1"])',
  'select:not([disabled]):not([tabindex="-1"])',
  'textarea:not([disabled]):not([tabindex="-1"])',
  '[tabindex]:not([tabindex="-1"])',
].join(",");

function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

export function PolicyDrawer() {
  const { activePolicy, instantOpen, closePolicy, restoreFocus } =
    usePolicyDrawer();

  const [mountedPolicy, setMountedPolicy] = useState<PolicyKind | null>(null);
  const [phase, setPhase] = useState<"closed" | "open" | "closing">("closed");
  const [scrolled, setScrolled] = useState(false);

  const panelRef = useRef<HTMLDivElement | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const savedScrollYRef = useRef<number>(0);

  useEffect(() => {
    if (activePolicy !== null) {
      setMountedPolicy(activePolicy);
      setScrolled(false);

      if (instantOpen || prefersReducedMotion()) {
        setPhase("open");
        const frame = requestAnimationFrame(() => {
          if (scrollContainerRef.current) {
            scrollContainerRef.current.scrollTop = 0;
          }
        });
        return () => cancelAnimationFrame(frame);
      }

      const frame = requestAnimationFrame(() => {
        setPhase("open");
        if (scrollContainerRef.current) {
          scrollContainerRef.current.scrollTop = 0;
        }
      });
      return () => cancelAnimationFrame(frame);
    }

    if (mountedPolicy === null) return;

    if (prefersReducedMotion()) {
      setPhase("closed");
      setMountedPolicy(null);
      restoreFocus();
      return;
    }

    setPhase("closing");
    const timer = window.setTimeout(() => {
      setPhase("closed");
      setMountedPolicy(null);
      restoreFocus();
    }, 250);
    return () => window.clearTimeout(timer);
  }, [activePolicy, instantOpen, mountedPolicy, restoreFocus]);

  // Lock background scroll and restore exact scroll position on close
  useEffect(() => {
    if (mountedPolicy === null) return;

    const scrollY = window.scrollY;
    savedScrollYRef.current = scrollY;
    const scrollbarWidth =
      window.innerWidth - document.documentElement.clientWidth;

    const prevBodyStyle = {
      position: document.body.style.position,
      top: document.body.style.top,
      left: document.body.style.left,
      right: document.body.style.right,
      width: document.body.style.width,
      overflow: document.body.style.overflow,
      paddingRight: document.body.style.paddingRight,
    };

    document.body.style.position = "fixed";
    document.body.style.top = `-${scrollY}px`;
    document.body.style.left = "0";
    document.body.style.right = "0";
    document.body.style.width = "100%";
    document.body.style.overflow = "hidden";
    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    }

    return () => {
      document.body.style.position = prevBodyStyle.position;
      document.body.style.top = prevBodyStyle.top;
      document.body.style.left = prevBodyStyle.left;
      document.body.style.right = prevBodyStyle.right;
      document.body.style.width = prevBodyStyle.width;
      document.body.style.overflow = prevBodyStyle.overflow;
      document.body.style.paddingRight = prevBodyStyle.paddingRight;
      window.scrollTo({
        top: savedScrollYRef.current,
        behavior: "instant" as ScrollBehavior,
      });
    };
  }, [mountedPolicy]);

  // Move focus into drawer when opened, trap Tab, close on Escape
  useEffect(() => {
    if (mountedPolicy === null) return;

    const focusTimer = window.setTimeout(() => {
      panelRef.current?.focus({ preventScroll: true });
    }, 20);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closePolicy();
        return;
      }

      if (event.key !== "Tab" || !panelRef.current) return;

      const focusables = Array.from(
        panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
      ).filter((el) => {
        if (el.offsetParent === null && el !== document.activeElement) {
          return false;
        }
        return !el.closest("[inert]");
      });

      if (focusables.length === 0) {
        event.preventDefault();
        return;
      }

      const first = focusables[0];
      const last = focusables[focusables.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [mountedPolicy, closePolicy]);

  if (mountedPolicy === null) return null;

  const isShipping = mountedPolicy === "shipping";
  const topbarLabel = isShipping
    ? SHIPPING_POLICY_COPY.eyebrow
    : RETURNS_POLICY_COPY.eyebrow;
  const titleId = `policy-drawer-${mountedPolicy}-title`;
  const subtitleId = `policy-drawer-${mountedPolicy}-subtitle`;
  const stateClass =
    phase === "open" ? "is-open" : phase === "closing" ? "is-closing" : "";

  return createPortal(
    <div
      className={`faq-drawer-root policy-drawer-root ${stateClass} ${instantOpen ? "is-instant" : ""}`}
    >
      <div
        className="faq-drawer-backdrop"
        aria-hidden="true"
        onClick={closePolicy}
      />

      <div
        ref={panelRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={subtitleId}
        className="faq-drawer-panel policy-drawer-panel"
        data-testid={`policy-drawer-${mountedPolicy}`}
      >
        <div
          ref={scrollContainerRef}
          className="faq-drawer-scroll"
          onScroll={(event) => {
            setScrolled(event.currentTarget.scrollTop > 18);
          }}
        >
          <div
            className={`faq-drawer-topbar policy-drawer-topbar ${scrolled ? "is-scrolled" : ""}`}
          >
            <span className="policy-topbar-label" aria-hidden="true">
              {topbarLabel}
            </span>
            <button
              type="button"
              className="faq-drawer-close"
              onClick={closePolicy}
              aria-label={
                isShipping
                  ? "Close Shipping & Delivery drawer"
                  : "Close Returns & Exchanges drawer"
              }
              data-testid={`policy-drawer-close-${mountedPolicy}`}
            >
              <X size={21} strokeWidth={1.4} aria-hidden="true" />
            </button>
          </div>

          {isShipping ? (
            <ShippingPolicyContent titleId={titleId} subtitleId={subtitleId} />
          ) : (
            <ReturnsPolicyContent titleId={titleId} subtitleId={subtitleId} />
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}
