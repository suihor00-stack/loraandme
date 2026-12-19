import { orderPreview, money } from "../orders/common";
import { useRates, type Zone } from "../orders/shipping";
import { useEffect, useId, useState } from "react";
import { ArrowUpRight, Clock, Mail, Minus, Plus, RefreshCw, Sparkles } from "lucide-react";
import { SiWhatsapp } from "react-icons/si";
import {
  POLICY_CONFIG,
  RETURNS_POLICY_COPY,
  SHIPPING_POLICY_COPY,
  type PolicyAccordionItem,
  type ShippingRegionTab,
} from "@/data/policies";
import { CONTACT_EMAIL, WHATSAPP_URL } from "@/data/site-links";
import { useBag } from "@/hooks/use-bag";
import "./faq-drawer.css";
import "./policy-drawer.css";

function isValidUrl(value: string | null | undefined): value is string {
  return typeof value === "string" && /^https?:\/\/.+/.test(value.trim());
}

function isValidEmail(value: string | null | undefined): value is string {
  return typeof value === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

function HandwrittenTabUnderline() {
  return (
    <svg
      className="policy-tab-underline"
      viewBox="0 0 120 10"
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M2 6.8 C 28 3.6, 74 8.0, 118 4.4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

function PolicyAccordionList({
  items,
  prefix,
}: {
  items: readonly PolicyAccordionItem[];
  prefix: string;
}) {
  const [openId, setOpenId] = useState<string | null>(null);

  return (
    <div className="policy-accordion-list">
      {items.map((item) => {
        const isOpen = openId === item.id;
        const panelId = `${prefix}-panel-${item.id}`;

        return (
          <div key={item.id} className="policy-accordion-item">
            <button
              type="button"
              className="policy-accordion-trigger"
              aria-expanded={isOpen}
              aria-controls={panelId}
              onClick={() => setOpenId((cur) => (cur === item.id ? null : item.id))}
              data-testid={`policy-accordion-${prefix}-${item.id}`}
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
                <div className="policy-accordion-body">
                  {item.paragraphs?.map((paragraph, index) => (
                    <p key={index}>{paragraph}</p>
                  ))}
                  {item.bullets && item.bullets.length > 0 && (
                    <ul className="policy-accordion-bullets">
                      {item.bullets.map((bullet, index) => (
                        <li key={index}>{bullet}</li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

interface PolicyContentProps {
  titleId?: string;
  subtitleId?: string;
}

export function ShippingPolicyContent({
  titleId,
  subtitleId,
}: PolicyContentProps) {
  const { region } = useBag();
  const defaultTab: ShippingRegionTab = region === "SG" ? "SG" : "MY";
  const [selectedTab, setSelectedTab] = useState<ShippingRegionTab>(defaultTab);
  const tabListId = useId();

  // Keep local default aligned when the active market changes before user toggles
  useEffect(() => {
    setSelectedTab(region === "SG" ? "SG" : "MY");
  }, [region]);

  const activeRegionConfig = POLICY_CONFIG.shipping.regions[selectedTab];
  const {settings,error} = useRates(orderPreview);
  const rateRows = activeRegionConfig.rows.map(row => {
    const zone = ({ "west-my":"WM", "east-my":"EM", "sg-rate":"SG" } as Record<string,Zone>)[row.id];
    if (!orderPreview || !zone) return row;
    const rate = settings?.rates[zone];
    if (!rate) return {...row,confirmed:false,value:error?"Delivery rates unavailable":"Checking rates…"};
    return {...row,confirmed:true,value:rate.fee && rate.threshold
      ? money(selectedTab,rate.fee) + " per order · Free from " + money(selectedTab,rate.threshold) + " after discounts"
      : "Free delivery"};
  });
  const hasWhatsApp = isValidUrl(WHATSAPP_URL);
  const hasEmail = isValidEmail(CONTACT_EMAIL);

  return (
    <div data-testid="policy-content-shipping">
      <header className="policy-header">
        <p className="faq-eyebrow">{SHIPPING_POLICY_COPY.eyebrow}</p>
        <h1 id={titleId} className="policy-heading">
          {SHIPPING_POLICY_COPY.headingLead}{" "}
          <span className="faq-heading-accent">
            {SHIPPING_POLICY_COPY.headingAccent}
          </span>
        </h1>
        <p id={subtitleId} className="faq-supporting">
          {SHIPPING_POLICY_COPY.subtitle}
        </p>
      </header>

      <section aria-label="Delivery region and shipping rates">
        <div
          className="policy-region-tabs"
          role="tablist"
          aria-label="Delivery region"
        >
          {(["MY", "SG"] as const).map((code) => {
            const isSelected = selectedTab === code;
            return (
              <button
                key={code}
                id={`${tabListId}-tab-${code}`}
                type="button"
                role="tab"
                aria-selected={isSelected}
                aria-controls={`${tabListId}-panel-${code}`}
                className="policy-region-tab"
                onClick={() => setSelectedTab(code)}
                data-testid={`shipping-region-tab-${code}`}
              >
                <span>{POLICY_CONFIG.shipping.regions[code].label}</span>
                <HandwrittenTabUnderline />
              </button>
            );
          })}
        </div>

        <div
          id={`${tabListId}-panel-${selectedTab}`}
          role="tabpanel"
          aria-labelledby={`${tabListId}-tab-${selectedTab}`}
          data-testid={`shipping-region-panel-${selectedTab}`}
        >
          <ul className="policy-rate-list">
            {rateRows.map((row) => (
              <li key={row.id} className="policy-rate-row">
                <div className="policy-rate-label-group">
                  <span className="policy-rate-label">{row.label}</span>
                  {row.sublabel && (
                    <span className="policy-rate-sublabel">{row.sublabel}</span>
                  )}
                </div>
                <span
                  className={`policy-rate-value ${row.confirmed ? "" : "is-pending"}`}
                >
                  {row.value}
                  {import.meta.env.DEV && !row.confirmed && (
                    <span className="policy-draft-badge">Draft</span>
                  )}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div
          className="policy-processing-block"
          aria-label="Order processing time"
        >
          <Clock
            size={18}
            strokeWidth={1.5}
            className="policy-processing-icon"
            aria-hidden="true"
          />
          <div>
            <p className="policy-processing-text">
              {POLICY_CONFIG.shipping.processingTime.statement}
            </p>
            <p className="policy-processing-sub">
              {POLICY_CONFIG.shipping.processingTime.supporting}
            </p>
          </div>
        </div>
      </section>

      <section
        className="policy-accordion-section"
        aria-label="Shipping and delivery questions"
      >
        <PolicyAccordionList
          items={SHIPPING_POLICY_COPY.accordions}
          prefix="shipping"
        />
      </section>

      <section className="policy-closing-section" aria-label="Contact Lora">
        <h2 className="faq-contact-heading">
          {SHIPPING_POLICY_COPY.closingHeading}
        </h2>
        <p className="faq-contact-supporting">
          {SHIPPING_POLICY_COPY.closingSupporting}
        </p>
        {(hasWhatsApp || hasEmail) && (
          <div className="faq-contact-icons">
            {hasWhatsApp && (
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="faq-contact-icon-link"
                aria-label="Message Lora on WhatsApp, opens in a new tab"
                data-testid="shipping-contact-whatsapp"
              >
                <SiWhatsapp aria-hidden="true" />
              </a>
            )}
            {hasEmail && (
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="faq-contact-icon-link"
                aria-label="Email Lora"
                data-testid="shipping-contact-email"
              >
                <Mail strokeWidth={1.5} aria-hidden="true" />
              </a>
            )}
          </div>
        )}
      </section>
    </div>
  );
}

export function ReturnsPolicyContent({
  titleId,
  subtitleId,
}: PolicyContentProps) {
  const hasWhatsApp = isValidUrl(WHATSAPP_URL);
  const hasEmail = isValidEmail(CONTACT_EMAIL);

  return (
    <div data-testid="policy-content-returns">
      <header className="policy-header">
        <p className="faq-eyebrow">{RETURNS_POLICY_COPY.eyebrow}</p>
        <h1 id={titleId} className="policy-heading">
          {RETURNS_POLICY_COPY.headingLead}{" "}
          <span className="faq-heading-accent">
            {RETURNS_POLICY_COPY.headingAccent}
          </span>
        </h1>
        <p id={subtitleId} className="faq-supporting">
          {RETURNS_POLICY_COPY.subtitle}
        </p>
      </header>

      <section aria-label="Returns and exchanges overview">
        <div className="policy-returns-highlight">
          <p className="policy-highlight-stat">
            <span className="policy-highlight-number">
              {RETURNS_POLICY_COPY.highlightNumber}
            </span>{" "}
            {RETURNS_POLICY_COPY.highlightUnit}
          </p>
          <p className="policy-highlight-desc">
            {RETURNS_POLICY_COPY.highlightSupporting}
          </p>
        </div>

        <div className="policy-options-grid">
          {RETURNS_POLICY_COPY.options.map((option) => (
            <div key={option.id} className="policy-option-card">
              <div className="policy-option-head">
                {option.id === "exchange" ? (
                  <RefreshCw size={16} strokeWidth={1.5} aria-hidden="true" />
                ) : (
                  <Sparkles size={16} strokeWidth={1.5} aria-hidden="true" />
                )}
                <h2 className="policy-option-title">{option.title}</h2>
              </div>
              <p className="policy-option-desc">{option.description}</p>
            </div>
          ))}
        </div>

        <p className="policy-condition-notice">
          {RETURNS_POLICY_COPY.changeOfMindNotice}
        </p>
      </section>

      <section
        className="policy-accordion-section"
        aria-label="Returns and exchanges policy details"
      >
        <PolicyAccordionList
          items={RETURNS_POLICY_COPY.accordions}
          prefix="returns"
        />
      </section>

      <section
        className="policy-process-section"
        aria-labelledby="returns-process-heading"
      >
        <h2 id="returns-process-heading" className="policy-process-heading">
          {RETURNS_POLICY_COPY.processHeading}
        </h2>
        <ol className="policy-process-list">
          {RETURNS_POLICY_COPY.processSteps.map((step) => (
            <li key={step.number} className="policy-process-step">
              <span className="policy-step-num" aria-hidden="true">
                {step.number}
              </span>
              <div>
                <h3 className="policy-step-title">{step.title}</h3>
                <p className="policy-step-desc">{step.description}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section
        className="policy-closing-section"
        aria-label="Request a return or exchange"
      >
        <p className="policy-statutory-note">
          {RETURNS_POLICY_COPY.statutoryClosing}
        </p>
        {hasWhatsApp && (
          <a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="policy-request-link"
            aria-label="Request a return or exchange on WhatsApp, opens in a new tab"
            data-testid="returns-request-link"
          >
            <span>{RETURNS_POLICY_COPY.requestLinkLabel}</span>
            <ArrowUpRight size={15} strokeWidth={1.5} aria-hidden="true" />
          </a>
        )}
        {!hasWhatsApp && hasEmail && (
          <a
            href={`mailto:${CONTACT_EMAIL}`}
            className="policy-request-link"
            data-testid="returns-request-link"
          >
            <span>{RETURNS_POLICY_COPY.requestLinkLabel}</span>
            <ArrowUpRight size={15} strokeWidth={1.5} aria-hidden="true" />
          </a>
        )}
      </section>
    </div>
  );
}
