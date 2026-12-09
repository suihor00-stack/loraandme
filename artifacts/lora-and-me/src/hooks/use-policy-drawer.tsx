import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { PolicyKind } from "@/data/policies";
import { useFaqDrawer } from "@/hooks/use-faq-drawer";
import { useCareGuideDrawer } from "@/hooks/use-care-guide-drawer";

interface PolicyDrawerContextValue {
  activePolicy: PolicyKind | null;
  instantOpen: boolean;
  openPolicy: (kind: PolicyKind, trigger?: HTMLElement | null) => void;
  closePolicy: () => void;
  restoreFocus: () => void;
}

const PolicyDrawerContext = createContext<PolicyDrawerContextValue | null>(null);

export function PolicyDrawerProvider({ children }: { children: ReactNode }) {
  const { isOpen: isFaqOpen, closeFaq } = useFaqDrawer();
  const { isOpen: isCareGuideOpen, closeCareGuide } = useCareGuideDrawer();
  const [activePolicy, setActivePolicy] = useState<PolicyKind | null>(null);
  const [instantOpen, setInstantOpen] = useState(false);
  const triggerRef = useRef<HTMLElement | null>(null);

  const openPolicy = useCallback(
    (kind: PolicyKind, trigger?: HTMLElement | null) => {
      if (trigger) {
        triggerRef.current = trigger;
      } else if (document.activeElement instanceof HTMLElement) {
        triggerRef.current = document.activeElement;
      }

      // Reuse the right-side drawer position cleanly when navigating from FAQ or Care Guide
      // instead of stacking multiple overlays.
      if (isFaqOpen) {
        closeFaq({ immediate: true });
        setInstantOpen(true);
        setActivePolicy(kind);
        return;
      }

      if (isCareGuideOpen) {
        closeCareGuide();
        setInstantOpen(true);
        setActivePolicy(kind);
        return;
      }

      setInstantOpen(false);
      setActivePolicy(kind);
    },
    [closeCareGuide, closeFaq, isCareGuideOpen, isFaqOpen],
  );

  const closePolicy = useCallback(() => {
    setInstantOpen(false);
    setActivePolicy(null);
  }, []);

  const restoreFocus = useCallback(() => {
    const trigger = triggerRef.current;
    triggerRef.current = null;
    if (trigger && document.contains(trigger)) {
      trigger.focus({ preventScroll: true });
    }
  }, []);

  // Prevent stacking if FAQ or Care Guide opens while a policy drawer is active
  useEffect(() => {
    if ((isFaqOpen || isCareGuideOpen) && activePolicy !== null) {
      setInstantOpen(false);
      setActivePolicy(null);
    }
  }, [activePolicy, isCareGuideOpen, isFaqOpen]);

  // Development-only query param helper so automated visual checks can inspect
  // policy drawer states directly without affecting production builds.
  useEffect(() => {
    if (!import.meta.env.DEV) return;
    const params = new URLSearchParams(window.location.search);
    const preview = params.get("policyPreview");
    if (preview === "shipping" || preview === "returns") {
      setActivePolicy(preview);
    }
  }, []);

  return (
    <PolicyDrawerContext.Provider
      value={{ activePolicy, instantOpen, openPolicy, closePolicy, restoreFocus }}
    >
      {children}
    </PolicyDrawerContext.Provider>
  );
}

export function usePolicyDrawer() {
  const ctx = useContext(PolicyDrawerContext);
  if (!ctx) {
    throw new Error("usePolicyDrawer must be used inside PolicyDrawerProvider");
  }
  return ctx;
}
