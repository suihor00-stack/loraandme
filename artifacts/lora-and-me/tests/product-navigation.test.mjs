import assert from "node:assert/strict";
import test from "node:test";
import {
  isSafeInternalRoute,
  resolveProductBackNav,
  createProductLinkState,
} from "../src/lib/product-navigation.ts";

test("isSafeInternalRoute accepts internal application routes and rejects external/unsafe URLs", () => {
  assert.equal(isSafeInternalRoute("/"), true);
  assert.equal(isSafeInternalRoute("/#loras-picks"), true);
  assert.equal(isSafeInternalRoute("/#drawer"), true);
  assert.equal(isSafeInternalRoute("/shop"), true);
  assert.equal(isSafeInternalRoute("/shop?category=rings"), true);
  assert.equal(isSafeInternalRoute("/shop?q=pearl"), true);
  assert.equal(isSafeInternalRoute("/gift-guide"), true);
  assert.equal(isSafeInternalRoute("/products/pearl-ring"), true);

  assert.equal(isSafeInternalRoute("https://evil.example/shop"), false);
  assert.equal(isSafeInternalRoute("//evil.example/shop"), false);
  assert.equal(isSafeInternalRoute("javascript:alert(1)"), false);
  assert.equal(isSafeInternalRoute("/unknown-external-path"), false);
  assert.equal(isSafeInternalRoute(""), false);
  assert.equal(isSafeInternalRoute(null), false);
});

test("resolveProductBackNav returns expected labels and validated routes for all sources", () => {
  assert.deepEqual(
    resolveProductBackNav({ source: "gift-guide", returnTo: "/gift-guide" }),
    { source: "gift-guide", label: "Back to gift guide", returnTo: "/gift-guide" },
  );

  assert.deepEqual(
    resolveProductBackNav({ source: "collection", returnTo: "/shop?category=rings" }),
    { source: "collection", label: "Back to the collection", returnTo: "/shop?category=rings" },
  );

  assert.deepEqual(
    resolveProductBackNav({ source: "loras-picks", returnTo: "/#loras-picks" }),
    { source: "loras-picks", label: "Back to Lora's picks", returnTo: "/#loras-picks" },
  );

  assert.deepEqual(
    resolveProductBackNav({ source: "drawer", returnTo: "/#drawer" }),
    { source: "drawer", label: "Back to my drawer", returnTo: "/#drawer" },
  );

  assert.deepEqual(
    resolveProductBackNav({ source: "search", returnTo: "/shop?q=pearl" }),
    { source: "search", label: "Back to search results", returnTo: "/shop?q=pearl" },
  );
});

test("resolveProductBackNav falls back safely for direct URLs, unknown sources, or unsafe returnTo", () => {
  assert.deepEqual(resolveProductBackNav(null), {
    source: "collection",
    label: "Back to the collection",
    returnTo: "/shop",
  });

  assert.deepEqual(resolveProductBackNav({ source: "external-site", returnTo: "https://google.com" }), {
    source: "collection",
    label: "Back to the collection",
    returnTo: "/shop",
  });

  assert.deepEqual(
    resolveProductBackNav({ source: "gift-guide", returnTo: "https://evil.example" }),
    {
      source: "gift-guide",
      label: "Back to gift guide",
      returnTo: "/gift-guide",
    },
  );
});

test("createProductLinkState wraps resolved navigation context", () => {
  assert.deepEqual(createProductLinkState({ source: "loras-picks" }), {
    productNav: {
      source: "loras-picks",
      label: "Back to Lora's picks",
      returnTo: "/#loras-picks",
    },
  });
});
