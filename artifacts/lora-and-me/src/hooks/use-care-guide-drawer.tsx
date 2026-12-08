import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useFaqDrawer } from "@/hooks/use-faq-drawer";

interface CareGuideDrawerContextValue {
  isOpen: boolean;
  openCareGuide: (trigger?: HTMLElement | null) => void;
  closeCareGuide: () => void;
  restoreFocus: () => void;
}

const CareGuideDrawerContext = createContext<CareGuideDrawerContextValue | null>(null);

function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

export function CareGuideDrawerProvider({ children }: { children: ReactNode }) {
  const { isOpen: isFaqOpen, closeFaq } = useFaqDrawer();
  const [isOpen, setIsOpen] = useState(false);
  const triggerRef = useRef<HTMLElement | null>(null);
  const handoffTimerRef = useRef<number | null>(null);

  const clearHandoffTimer = useCallback(() => {
    if (handoffTimerRef.current !== null) {
      window.clearTimeout(handoffTimerRef.current);
      handoffTimerRef.current = null;
    }
  }, []);

  const openCareGuide = useCallback(
    (trigger?: HTMLElement | null) => {
      clearHandoffTimer();

      if (trigger) {
        triggerRef.current = trigger;
      } else if (document.activeElement instanceof HTMLElement) {
        triggerRef.current = document.activeElement;
      }

      // Avoid stacking multiple modal overlays: close FAQ first if open
      if (isFaqOpen) {
        closeFaq();
        const delay = prefersReducedMotion() ? 0 : 260;
        handoffTimerRef.current = window.setTimeout(() => {
          handoffTimerRef.current = null;
          setIsOpen(true);
        }, delay);
        return;
      }

      setIsOpen(true);
    },
    [clearHandoffTimer, closeFaq, isFaqOpen],
  );

  const closeCareGuide = useCallback(() => {
    clearHandoffTimer();
    setIsOpen(false);
  }, [clearHandoffTimer]);

  const restoreFocus = useCallback(() => {
    const trigger = triggerRef.current;
    triggerRef.current = null;
    if (trigger && document.contains(trigger)) {
      trigger.focus({ preventScroll: true });
    }
  }, []);

  // If FAQ opens while Care Guide is open, close Care Guide to prevent stacking
  useEffect(() => {
    if (isFaqOpen && isOpen) {
      setIsOpen(false);
    }
  }, [isFaqOpen, isOpen]);

  useEffect(() => clearHandoffTimer, [clearHandoffTimer]);

  // Development-only query param helper so automated visual checks can inspect
  // Care Guide drawer states directly without affecting production builds.
  useEffect(() => {
    if (!import.meta.env.DEV) return;
    const params = new URLSearchParams(window.location.search);
    if (params.has("careGuidePreview")) {
      setIsOpen(true);
    }
  }, []);

  return (
    <CareGuideDrawerContext.Provider
      value={{ isOpen, openCareGuide, closeCareGuide, restoreFocus }}
    >
      {children}
    </CareGuideDrawerContext.Provider>
  );
}

export function useCareGuideDrawer() {
  const ctx = useContext(CareGuideDrawerContext);
  if (!ctx) {
    throw new Error("useCareGuideDrawer must be used inside CareGuideDrawerProvider");
  }
  return ctx;
}
