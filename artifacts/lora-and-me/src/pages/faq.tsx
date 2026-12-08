import { useEffect, useMemo, useState } from "react";
import { Link } from "wouter";
import { Minus, Plus } from "lucide-react";
import {
  FAQ_COPY,
  getVisibleFaqCategories,
  isFaqContentComplete,
} from "@/data/faq";
import { SiteHeader, BagPanel } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { FaqContactSection } from "@/components/faq-contact-section";
import { useCareGuideDrawer } from "@/hooks/use-care-guide-drawer";
import "@/components/faq-drawer.css";

export default function FaqPage() {
  const { openCareGuide } = useCareGuideDrawer();
  const categories = useMemo(() => getVisibleFaqCategories(), []);
  const contentComplete = useMemo(() => isFaqContentComplete(), []);
  const [openQuestionId, setOpenQuestionId] = useState<string | null>(null);

  useEffect(() => {
    const previousColourway = document.documentElement.getAttribute("data-colourway");
    document.documentElement.setAttribute("data-colourway", "burgundy");

    const previousTitle = document.title;
    document.title = FAQ_COPY.seoTitle;

    const descMeta = document.querySelector('meta[name="description"]');
    const previousDesc = descMeta?.getAttribute("content") ?? null;
    descMeta?.setAttribute("content", FAQ_COPY.seoDescription);

    // Keep /faq out of search engine indexing until all answers are approved
    const robotsMeta = document.querySelector('meta[name="robots"]');
    const previousRobots = robotsMeta?.getAttribute("content") ?? null;
    if (robotsMeta) {
      robotsMeta.setAttribute(
        "content",
        contentComplete ? "index, follow" : "noindex, nofollow",
      );
    }

    // Inject FAQPage structured data ONLY for approved customer-facing answers
    const approvedItems = categories
      .flatMap((c) => c.items)
      .filter((item) => !item.isDraft);
    let jsonLdScript: HTMLScriptElement | null = null;
    if (approvedItems.length > 0) {
      jsonLdScript = document.createElement("script");
      jsonLdScript.type = "application/ld+json";
      jsonLdScript.textContent = JSON.stringify({
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: approvedItems.map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: item.answer,
          },
        })),
      });
      document.head.appendChild(jsonLdScript);
    }

    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });

    return () => {
      if (previousColourway === null) {
        document.documentElement.removeAttribute("data-colourway");
      } else {
        document.documentElement.setAttribute("data-colourway", previousColourway);
      }
      document.title = previousTitle;
      if (descMeta && previousDesc !== null) {
        descMeta.setAttribute("content", previousDesc);
      }
      if (robotsMeta && previousRobots !== null) {
        robotsMeta.setAttribute("content", previousRobots);
      }
      jsonLdScript?.remove();
    };
  }, [categories, contentComplete]);

  const handleToggleQuestion = (questionId: string) => {
    setOpenQuestionId((current) => (current === questionId ? null : questionId));
  };

  return (
    <div className="home-burgundy-colorway faq-page">
      <SiteHeader />
      <main className="faq-page-main">
        <header className="faq-page-header">
          <p className="faq-eyebrow">{FAQ_COPY.eyebrow}</p>
          <h1 className="faq-heading">
            {FAQ_COPY.headingLead}{" "}
            <span className="faq-heading-accent">{FAQ_COPY.headingAccent}</span>
          </h1>
          <p className="faq-supporting">{FAQ_COPY.supporting}</p>
        </header>

        {categories.length > 0 ? (
          <div>
            {categories.map((category) => (
              <section key={category.id} className="faq-page-section">
                <h2 className="faq-page-category-heading">{category.title}</h2>
                <ul className="faq-page-question-list">
                  {category.items.map((item) => {
                    const isOpen = openQuestionId === item.id;
                    const panelId = `faq-page-q-${item.id}`;

                    return (
                      <li key={item.id} className="faq-page-question-item">
                        <button
                          type="button"
                          className="faq-question-trigger"
                          aria-expanded={isOpen}
                          aria-controls={panelId}
                          onClick={() => handleToggleQuestion(item.id)}
                        >
                          <span>{item.question}</span>
                          <span className="faq-category-indicator" aria-hidden="true">
                            {isOpen ? (
                              <Minus size={16} strokeWidth={1.5} />
                            ) : (
                              <Plus size={16} strokeWidth={1.5} />
                            )}
                          </span>
                        </button>

                        <div
                          id={panelId}
                          className={`faq-collapse ${isOpen ? "is-expanded" : ""}`}
                          inert={!isOpen}
                          aria-hidden={!isOpen}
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
                                      }
                                    }}
                                  >
                                    {item.relatedLink.label}
                                  </a>
                                ) : (
                                  <Link
                                    href={item.relatedLink.href}
                                    className="faq-answer-link"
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
              </section>
            ))}
          </div>
        ) : (
          <div className="faq-empty-state">
            <p>Our full FAQ is on its way. In the meantime, feel free to message me directly.</p>
          </div>
        )}

        <FaqContactSection />
      </main>
      <SiteFooter />
      <BagPanel />
    </div>
  );
}
