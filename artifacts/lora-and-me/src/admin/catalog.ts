import { products, type Product, type ProductOption } from "../data/products";
import { PRODUCT_MARKET_PRICING } from "../config/product-pricing";

export type Listing = Omit<Product, "price" | "sgd" | "featured"> & {
  myr_cents: number;
  sgd_cents: number;
  featured: boolean;
};
export type Variant = Omit<ProductOption, "available"> & {
  sku: string;
  stock: number;
};
export type RecordRow = Listing & {
  variants?: Variant[];
  sku: string;
  stock: number | null;
  published: boolean;
  revision: number;
};

// Bootstrap before rendering so existing filters, bag and recommendation logic
// all use the same snapshot. Never restore demo items after a remote failure.
export async function loadShop() {
  const res = await fetch("/api/catalog", {
    cache: "no-store",
    signal: AbortSignal.timeout(10000),
  });
  if (!res.ok) throw Error();
  const rows: Listing[] = await res.json();
  const catalog = rows.map(({ myr_cents, sgd_cents, ...item }) => ({
    ...item,
    price: myr_cents / 100,
    sgd: sgd_cents / 100,
  }));
  products.splice(0, products.length, ...catalog);
  for (const key of Object.keys(PRODUCT_MARKET_PRICING))
    delete PRODUCT_MARKET_PRICING[key];
  for (const item of products) {
    PRODUCT_MARKET_PRICING[item.id] = {
      MY: { amount: item.price, available: true, status: "confirmed" },
      SG: { amount: item.sgd, available: true, status: "confirmed" },
      INTL: { amount: null, available: true, status: "unconfirmed" },
    };
    for (const v of item.specs.options ?? []) {
      PRODUCT_MARKET_PRICING[item.id + ":" + v.id] = {
        MY: {
          amount: v.myr_cents / 100,
          available: v.available,
          status: "confirmed",
        },
        SG: {
          amount: v.sgd_cents / 100,
          available: v.available,
          status: "confirmed",
        },
        INTL: { amount: null, available: v.available, status: "unconfirmed" },
      };
    }
  }
}
