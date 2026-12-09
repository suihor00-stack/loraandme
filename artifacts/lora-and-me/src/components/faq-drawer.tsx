import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "wouter";
import { ChevronDown, Minus, Plus, X } from "lucide-react";
import { FAQ_COPY, getVisibleFaqCategories } from "@/data/faq";
import { useFaqDrawer } from "@/hooks/use-faq-drawer";
import { useCareGuideDrawer } from "@/hooks/use-care-guide-drawer";
import { usePolicyDrawer } from "@/hooks/use-policy-drawer";
import { FaqContactSection } from "@/components/faq-contact-section";
import "./faq-drawer.css";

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

export function FaqDrawer() {
  const { isOpen, closeImmediate, closeFaq, restoreFocus } = useFaqDrawer();
  const { openCareGuide } = useCareGuideDrawer();
  const { openPolicy } = usePolicyDrawer();
  const categories = useMemo(() => getVisibleFaqCategories(), []);

  const [mounted, setMounted] = useState(false);
  const [phase, setPhase] = useState<"closed" | "open" | "closing">("closed");
  const [openCategoryId, setOpenCategoryId] = useState<string | null>(
    FAQ_COPY.defaultOpenCategoryId,
  );
  const [openQuestionId, setOpenQuestionId] = useState<string | null>(null);

  const panelRef = useRef<HTMLDivElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const savedScrollYRef = useRef<number>(0);

  // Mount/unmount + opening/closing transitions
  useEffect(() => {
    if (isOpen) {
      // Reset to default drawer state on every open
      const defaultCat =
        categories.find((c) => c.id === FAQ_COPY.defaultOpenCategoryId)?.id ??
        categories[0]?.id ??
        null;

      let initialCategory = defaultCat;
      let initialQuestion: string | null = null;
      let scrollToContact = false;

      if (import.meta.env.DEV) {
        const params = new URLSearchParams(window.location.search);
        const preview = params.get("faqPreview");
        if (preview === "expanded") {
          const catParam = params.get("faqCat");
          const qParam = params.get("faqQ");
          const matchedCat =
            (catParam && categories.find((c) => c.id === catParam)) ||
            categories[0];
          if (matchedCat) {
            initialCategory = matchedCat.id;
            initialQuestion =
              (qParam && matchedCat.items.find((i) => i.id === qParam)?.id) ||
              matchedCat.items[0]?.id ||
              null;
          }
        } else if (preview === "contact") {
          scrollToContact = true;
        }
      }

      setOpenCategoryId(initialCategory);
      setOpenQuestionId(initialQuestion);
      setMounted(true);

      const frame = requestAnimationFrame(() => {
        setPhase("open");
        if (scrollContainerRef.current) {
          scrollContainerRef.current.scrollTop = scrollToContact
            ? scrollContainerRef.current.scrollHeight
            : 0;
        }
      });
      return () => cancelAnimationFrame(frame);
    }

    if (!mounted) return;

    if (closeImmediate) {
      setPhase("closed");
      setMounted(false);
      return;
    }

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
  }, [isOpen, closeImmediate, categories, mounted, restoreFocus]);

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
        closeFaq();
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
  }, [mounted, closeFaq]);

  if (!mounted) return null;

  const handleToggleCategory = (categoryId: string) => {
    setOpenQuestionId(null);
    setOpenCategoryId((current) => (current === categoryId ? null : categoryId));
  };

  const handleToggleQuestion = (questionId: string) => {
    setOpenQuestionId((current) => (current === questionId ? null : questionId));
  };

  const stateClass =
    phase === "open" ? "is-open" : phase === "closing" ? "is-closing" : "";

  return createPortal(
    <div className={`faq-drawer-root ${stateClass}`}>
      <div
        className="faq-drawer-backdrop"
        aria-hidden="true"
        onClick={() => closeFaq()}
      />

      <div
        ref={panelRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="faq-drawer-title"
        aria-describedby="faq-drawer-subtitle"
        className="faq-drawer-panel"
        data-testid="faq-drawer"
      >
        <div ref={scrollContainerRef} className="faq-drawer-scroll">
          <div className="faq-drawer-topbar">
            <button
              ref={closeButtonRef}
              type="button"
              className="faq-drawer-close"
              onClick={() => closeFaq()}
              aria-label="Close FAQ drawer"
              data-testid="faq-drawer-close"
            >
              <X size={21} strokeWidth={1.4} aria-hidden="true" />
            </button>
          </div>

          <header className="faq-drawer-header">
            <p className="faq-eyebrow">{FAQ_COPY.eyebrow}</p>
            <h1 id="faq-drawer-title" className="faq-heading">
              {FAQ_COPY.headingLead}{" "}
              <span className="faq-heading-accent">{FAQ_COPY.headingAccent}</span>
            </h1>
            <p id="faq-drawer-subtitle" className="faq-supporting">
              {FAQ_COPY.supporting}
            </p>
          </header>

          {categories.length > 0 ? (
            <div className="faq-categories">
              {categories.map((category) => {
                const catOpen = openCategoryId === category.id;
                const catPanelId = `faq-drawer-cat-${category.id}`;

                return (
                  <section key={category.id} className="faq-category">
                    <h2 className="faq-category-heading-wrap">
                      <button
                        type="button"
                        className="faq-category-trigger"
                        aria-expanded={catOpen}
                        aria-controls={catPanelId}
                        onClick={() => handleToggleCategory(category.id)}
                        data-testid={`faq-category-${category.id}`}
                      >
                        <span>{category.title}</span>
                        <span className="faq-category-indicator" aria-hidden="true">
                          {catOpen ? (
                            <Minus size={16} strokeWidth={1.5} />
                          ) : (
                            <Plus size={16} strokeWidth={1.5} />
                          )}
                        </span>
                      </button>
                    </h2>

                    <div
                      id={catPanelId}
                      className={`faq-collapse ${catOpen ? "is-expanded" : ""}`}
                      inert={!catOpen}
                      aria-hidden={!catOpen}
                    >
                      <div className="faq-collapse-inner">
                        <ul className="faq-question-list">
                          {category.items.map((item) => {
                            const qOpen = catOpen && openQuestionId === item.id;
                            const qPanelId = `faq-drawer-q-${item.id}`;

                            return (
                              <li key={item.id} className="faq-question-item">
                                <button
                                  type="button"
                                  className="faq-question-trigger"
                                  aria-expanded={qOpen}
                                  aria-controls={qPanelId}
                                  onClick={() => handleToggleQuestion(item.id)}
                                  data-testid={`faq-question-${item.id}`}
                                >
                                  <span>{item.question}</span>
                                  <ChevronDown
                                    size={16}
                                    strokeWidth={1.5}
                                    className="faq-question-chevron"
                                    aria-hidden="true"
                                  />
                                </button>

                                <div
                                  id={qPanelId}
                                  className={`faq-collapse ${qOpen ? "is-expanded" : ""}`}
                                  inert={!qOpen}
                                  aria-hidden={!qOpen}
                                >
                                  <div className="faq-collapse-inner">
                                    <div className="faq-answer-body">
                                      <p>{item.answer}</p>
                                      {item.relatedLink && (
                                        item.relatedLink.href === "/care-guide" ? (
                                          <a
                                            href={`${import.meta.env.BASE_URL}care-guide`}
                                            className="faq-answer-link"
                                            onClick={(event) => {
                                              if (!event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey && event.button === 0) {
                                                event.preventDefault();
                                                openCareGuide(event.currentTarget);
                                              } else {
                                                closeFaq();
                                              }
                                            }}
                                          >
                                            {item.relatedLink.label}
                                          </a>
                                        ) : item.relatedLink.href === "/shipping-delivery" ||
                                          item.relatedLink.href === "/returns-exchanges" ? (
                                          <a
                                            href={`${import.meta.env.BASE_URL}${item.relatedLink.href.slice(1)}`}
                                            className="faq-answer-link"
                                            onClick={(event) => {
                                              if (!event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey && event.button === 0) {
                                                event.preventDefault();
                                                openPolicy(
                                                  item.relatedLink!.href === "/shipping-delivery"
                                                    ? "shipping"
                                                    : "returns",
                                                  event.currentTarget,
                                                );
                                              } else {
                                                closeFaq();
                                              }
                                            }}
                                            data-testid={`faq-policy-link-${item.id}`}
                                          >
                                            {item.relatedLink.label}
                                          </a>
                                        ) : (
                                          <Link
                                            href={item.relatedLink.href}
                                            className="faq-answer-link"
                                            onClick={() => closeFaq()}
                                          >
                                            {item.relatedLink.label}
                                          </Link>
                                        )
                                      )}
                                    </div>
                                  </div>
                                </div>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    </div>
                  </section>
                );
              })}
            </div>
          ) : (
            <div className="faq-empty-state">
              <p>Our full FAQ is on its way. In the meantime, feel free to message me directly.</p>
            </div>
          )}

          <FaqContactSection />
        </div>
      </div>
    </div>,
    document.body,
  );
}
