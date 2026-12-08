import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Mail, Minus, Plus, X } from "lucide-react";
import { SiWhatsapp } from "react-icons/si";
import {
  CARE_GUIDE_COPY,
  EVERYDAY_CARE_STEPS,
  getVisibleCareMaterials,
  type EverydayCareStep,
} from "@/data/care-guide";
import { CONTACT_EMAIL, WHATSAPP_URL } from "@/data/site-links";
import { useCareGuideDrawer } from "@/hooks/use-care-guide-drawer";
import "./faq-drawer.css";
import "./care-guide-drawer.css";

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

function isValidUrl(value: string | null | undefined): value is string {
  return typeof value === "string" && /^https?:\/\/.+/.test(value.trim());
}

function isValidEmail(value: string | null | undefined): value is string {
  return typeof value === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

function CareStepIcon({ icon }: { icon: EverydayCareStep["icon"] }) {
  if (icon === "perfume") {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="6.5" y="9" width="11" height="12" rx="1.5" />
        <path d="M9.5 9V6.8h5V9" />
        <path d="M10.5 4h3v2.8h-3z" />
        <path d="M16.8 5.2h1.7" />
        <path d="M18.6 3.5l1.2-.7" />
        <path d="M18.6 6.9l1.2.7" />
      </svg>
    );
  }

  if (icon === "droplet") {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 3.2C12 3.2 6.2 10.1 6.2 14.5a5.8 5.8 0 0 0 11.6 0C17.8 10.1 12 3.2 12 3.2Z" />
        <path d="M9.6 15.2a2.6 2.6 0 0 0 2.4 2.4" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3.5" y="9" width="17" height="11" rx="1" />
      <path d="M4.5 9l1.7-4h11.6l1.7 4" />
      <path d="M10.2 13.2h3.6" />
    </svg>
  );
}

export function CareGuideDrawer() {
  const { isOpen, closeCareGuide, restoreFocus } = useCareGuideDrawer();
  const materials = useMemo(() => getVisibleCareMaterials(), []);

  const [mounted, setMounted] = useState(false);
  const [phase, setPhase] = useState<"closed" | "open" | "closing">("closed");
  const [openMaterialId, setOpenMaterialId] = useState<string | null>(null);

  const panelRef = useRef<HTMLDivElement | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const savedScrollYRef = useRef<number>(0);

  // Mount/unmount + opening/closing transitions (matching FAQ Side Drawer)
  useEffect(() => {
    if (isOpen) {
      let initialMaterial: string | null = null;
      let scrollTarget: string | null = null;

      if (import.meta.env.DEV) {
        const params = new URLSearchParams(window.location.search);
        const expandParam = params.get("careGuideExpand");
        if (expandParam) {
          initialMaterial =
            materials.find((m) => m.id === expandParam)?.id ?? materials[0]?.id ?? null;
        }
        scrollTarget = params.get("careGuideScroll");
      }

      setOpenMaterialId(initialMaterial);
      setMounted(true);

      const frame = requestAnimationFrame(() => {
        setPhase("open");
        if (scrollContainerRef.current) {
          if (scrollTarget === "bottom") {
            scrollContainerRef.current.scrollTop = scrollContainerRef.current.scrollHeight;
          } else {
            scrollContainerRef.current.scrollTop = 0;
          }
        }
      });
      return () => cancelAnimationFrame(frame);
    }

    if (!mounted) return;

    if (prefersReducedMotion()) {
      setPhase("closed");
      setMounted(false);
      restoreFocus();
      return;
    }

    setPhase("closing");
    const timer = window.setTimeout(() => {
      setPhase("closed");
      setMounted(false);
      restoreFocus();
    }, 250);
    return () => window.clearTimeout(timer);
  }, [isOpen, materials, mounted, restoreFocus]);

  // Lock background scroll and restore exact scroll position on close
  useEffect(() => {
    if (!mounted) return;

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
  }, [mounted]);

  // Move focus into drawer when opened, trap Tab, close on Escape
  useEffect(() => {
    if (!mounted) return;

    const focusTimer = window.setTimeout(() => {
      panelRef.current?.focus({ preventScroll: true });
    }, 20);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeCareGuide();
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
  }, [mounted, closeCareGuide]);

  if (!mounted) return null;

  const handleToggleMaterial = (materialId: string) => {
    setOpenMaterialId((current) => (current === materialId ? null : materialId));
  };

  const stateClass =
    phase === "open" ? "is-open" : phase === "closing" ? "is-closing" : "";
  const hasWhatsApp = isValidUrl(WHATSAPP_URL);
  const hasEmail = isValidEmail(CONTACT_EMAIL);
  const signatureSrc = `${import.meta.env.BASE_URL}brand/signature-lora-with-heart-wine.svg`;

  return createPortal(
    <div className={`faq-drawer-root ${stateClass}`}>
      <div
        className="faq-drawer-backdrop"
        aria-hidden="true"
        onClick={closeCareGuide}
      />

      <div
        ref={panelRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="care-guide-drawer-title"
        aria-describedby="care-guide-drawer-subtitle"
        className="faq-drawer-panel"
        data-testid="care-guide-drawer"
      >
        <div ref={scrollContainerRef} className="faq-drawer-scroll">
          <div className="faq-drawer-topbar">
            <button
              type="button"
              className="faq-drawer-close"
              onClick={closeCareGuide}
              aria-label="Close Care Guide drawer"
              data-testid="care-guide-drawer-close"
            >
              <X size={21} strokeWidth={1.4} aria-hidden="true" />
            </button>
          </div>

          <header className="faq-drawer-header">
            <p className="faq-eyebrow">{CARE_GUIDE_COPY.eyebrow}</p>
            <h1 id="care-guide-drawer-title" className="faq-heading">
              <span className="care-guide-heading-line">
                {CARE_GUIDE_COPY.headingLead}
              </span>
              <span className="care-guide-heading-line faq-heading-accent">
                {CARE_GUIDE_COPY.headingAccent}
              </span>
            </h1>
            <p id="care-guide-drawer-subtitle" className="faq-supporting">
              {CARE_GUIDE_COPY.supporting}
            </p>
          </header>

          {/* Everyday jewellery care */}
          <section aria-label="Everyday jewellery care">
            <ol className="care-guide-steps">
              {EVERYDAY_CARE_STEPS.map((step) => (
                <li key={step.id} className="care-guide-step">
                  <span className="care-guide-step-icon">
                    <CareStepIcon icon={step.icon} />
                  </span>
                  <div className="care-guide-step-body">
                    <p className="care-guide-step-eyebrow">{step.eyebrow}</p>
                    <h2 className="care-guide-step-heading">{step.heading}</h2>
                    <p className="care-guide-step-desc">{step.description}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          {/* Material-specific care (provisional categories hidden in production until approved) */}
          {materials.length > 0 && (
            <section
              className="care-guide-materials"
              aria-labelledby="care-guide-materials-title"
            >
              <div className="care-guide-materials-header">
                <h2
                  id="care-guide-materials-title"
                  className="care-guide-materials-heading"
                >
                  {CARE_GUIDE_COPY.materialsHeadingLead}{" "}
                  <span className="care-guide-materials-heading-accent">
                    {CARE_GUIDE_COPY.materialsHeadingAccent}
                  </span>
                </h2>
                <p className="care-guide-materials-supporting">
                  {CARE_GUIDE_COPY.materialsSupporting}
                </p>
              </div>

              <div className="care-guide-material-list">
                {materials.map((material) => {
                  const isExpanded = openMaterialId === material.id;
                  const panelId = `care-guide-material-${material.id}`;

                  return (
                    <div key={material.id} className="care-guide-material-item">
                      <button
                        type="button"
                        className="care-guide-material-trigger"
                        aria-expanded={isExpanded}
                        aria-controls={panelId}
                        onClick={() => handleToggleMaterial(material.id)}
                        data-testid={`care-guide-material-${material.id}`}
                      >
                        <span>{material.title}</span>
                        <span className="faq-category-indicator" aria-hidden="true">
                          {isExpanded ? (
                            <Minus size={16} strokeWidth={1.5} />
                          ) : (
                            <Plus size={16} strokeWidth={1.5} />
                          )}
                        </span>
                      </button>

                      <div
                        id={panelId}
                        className={`faq-collapse ${isExpanded ? "is-expanded" : ""}`}
                        inert={!isExpanded}
                        aria-hidden={!isExpanded}
                      >
                        <div className="faq-collapse-inner">
                          <div className="care-guide-material-body">
                            <p>{material.guidance}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Lora's personal reminder */}
          <aside className="care-guide-reminder" aria-label="A little reminder from Lora">
            <p className="care-guide-reminder-eyebrow">
              {CARE_GUIDE_COPY.reminderEyebrow}
            </p>
            <p className="care-guide-reminder-statement">
              {CARE_GUIDE_COPY.reminderStatement}
            </p>
            <p className="care-guide-reminder-text">
              <span>{CARE_GUIDE_COPY.reminderLine1}</span>
              <span>{CARE_GUIDE_COPY.reminderLine2}</span>
            </p>
            <div className="care-guide-reminder-signoff">
              <span className="care-guide-reminder-love">Love,</span>
              <img
                src={signatureSrc}
                alt="Lora. ♡"
                width={118}
                height={42}
                className="care-guide-reminder-signature"
              />
            </div>
          </aside>

          {/* Compact contact section */}
          {(hasWhatsApp || hasEmail) && (
            <section className="care-guide-contact" aria-label="Contact Lora">
              <h2 className="care-guide-contact-heading">
                {CARE_GUIDE_COPY.contactHeading}
              </h2>
              <div className="faq-contact-icons">
                {hasWhatsApp && (
                  <a
                    href={WHATSAPP_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="faq-contact-icon-link"
                    aria-label="Message Lora on WhatsApp, opens in a new tab"
                  >
                    <SiWhatsapp aria-hidden="true" />
                  </a>
                )}
                {hasEmail && (
                  <a
                    href={`mailto:${CONTACT_EMAIL}`}
                    className="faq-contact-icon-link"
                    aria-label="Email Lora"
                  >
                    <Mail strokeWidth={1.5} aria-hidden="true" />
                  </a>
                )}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}
