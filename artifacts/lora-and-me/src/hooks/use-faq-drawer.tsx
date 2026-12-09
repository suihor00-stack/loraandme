import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

interface FaqDrawerContextValue {
  isOpen: boolean;
  closeImmediate: boolean;
  openFaq: (trigger?: HTMLElement | null) => void;
  closeFaq: (options?: { immediate?: boolean }) => void;
  restoreFocus: () => void;
}

const FaqDrawerContext = createContext<FaqDrawerContextValue | null>(null);

export function FaqDrawerProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [closeImmediate, setCloseImmediate] = useState(false);
  const triggerRef = useRef<HTMLElement | null>(null);

  const openFaq = useCallback((trigger?: HTMLElement | null) => {
    if (trigger) {
      triggerRef.current = trigger;
    } else if (document.activeElement instanceof HTMLElement) {
      triggerRef.current = document.activeElement;
    }
    setCloseImmediate(false);
    setIsOpen(true);
  }, []);

  const closeFaq = useCallback((options?: { immediate?: boolean }) => {
    setCloseImmediate(options?.immediate === true);
    setIsOpen(false);
  }, []);

  const restoreFocus = useCallback(() => {
    const trigger = triggerRef.current;
    triggerRef.current = null;
    if (trigger && document.contains(trigger)) {
      trigger.focus({ preventScroll: true });
    }
  }, []);

  // Development-only query param helper so automated visual checks can inspect
  // drawer states directly without affecting production builds.
  useEffect(() => {
    if (!import.meta.env.DEV) return;
    const params = new URLSearchParams(window.location.search);
    if (params.has("faqPreview")) {
      setIsOpen(true);
    }
  }, []);

  return (
    <FaqDrawerContext.Provider
      value={{ isOpen, closeImmediate, openFaq, closeFaq, restoreFocus }}
    >
      {children}
    </FaqDrawerContext.Provider>
  );
}

export function useFaqDrawer() {
  const ctx = useContext(FaqDrawerContext);
  if (!ctx) throw new Error("useFaqDrawer must be used inside FaqDrawerProvider");
  return ctx;
}
