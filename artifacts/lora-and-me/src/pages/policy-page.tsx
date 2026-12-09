import { useEffect } from "react";
import {
  RETURNS_POLICY_COPY,
  SHIPPING_POLICY_COPY,
  hasPendingPolicyDetails,
  type PolicyKind,
} from "@/data/policies";
import { SiteHeader, BagPanel } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import {
  ReturnsPolicyContent,
  ShippingPolicyContent,
} from "@/components/policy-content";

export default function PolicyPage({ kind }: { kind: PolicyKind }) {
  const isShipping = kind === "shipping";
  const copy = isShipping ? SHIPPING_POLICY_COPY : RETURNS_POLICY_COPY;
  const hasPending = hasPendingPolicyDetails(kind);

  useEffect(() => {
    const previousColourway =
      document.documentElement.getAttribute("data-colourway");
    document.documentElement.setAttribute("data-colourway", "burgundy");

    const previousTitle = document.title;
    document.title = copy.seoTitle;

    const descMeta = document.querySelector('meta[name="description"]');
    const previousDesc = descMeta?.getAttribute("content") ?? null;
    descMeta?.setAttribute("content", copy.seoDescription);

    const robotsMeta = document.querySelector('meta[name="robots"]');
    const previousRobots = robotsMeta?.getAttribute("content") ?? null;
    if (robotsMeta) {
      robotsMeta.setAttribute(
        "content",
        hasPending ? "noindex, nofollow" : "index, follow",
      );
    }

    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });

    return () => {
      if (previousColourway === null) {
        document.documentElement.removeAttribute("data-colourway");
      } else {
        document.documentElement.setAttribute(
          "data-colourway",
          previousColourway,
        );
      }
      document.title = previousTitle;
      if (descMeta && previousDesc !== null) {
        descMeta.setAttribute("content", previousDesc);
      }
      if (robotsMeta && previousRobots !== null) {
        robotsMeta.setAttribute("content", previousRobots);
      }
    };
  }, [copy.seoDescription, copy.seoTitle, hasPending]);

  return (
    <div className="home-burgundy-colorway policy-page">
      <SiteHeader />
      <main className="policy-page-main">
        {isShipping ? (
          <ShippingPolicyContent />
        ) : (
          <ReturnsPolicyContent />
        )}
      </main>
      <SiteFooter />
      <BagPanel />
    </div>
  );
}
