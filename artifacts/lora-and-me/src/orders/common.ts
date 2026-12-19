import type { Quote } from "./shipping";
export const orderPreview =
  typeof location !== "undefined" &&
  location.hostname === "feature-catalog-admin.loraandme.pages.dev";
export type Market = "MY" | "SG";
export type Mode = "simulation" | "stripe_test" | "incomplete";
export const states = {
  pending: ["待付款", "Awaiting payment"],
  paid: ["已付款", "Paid"],
  shipped: ["已发货", "Shipped"],
  delivered: ["已送达", "Delivered"],
  cancelled: ["已取消", "Cancelled"],
  expired: ["已过期", "Expired"],
  refunding: ["退款中", "Refund pending"],
  refunded: ["已退款", "Refunded"],
} as const;
export type Order = {
  id: string;
  created_at: string;
  expires_at: string;
  member_id?: string;
  is_member?: boolean;
  provider: Mode;
  market: Market;
  state: keyof typeof states;
  total: number;
  shipping?: Quote | null;
  customer: {
    name: string;
    email: string;
    address: string;
    city: string;
    phone: string;
    postcode: string;
    gift: string;
  };
  items: {
    id: string;
    qty: number;
    name: string;
    price: number;
    variant: string;
    sku?: string;
    available_after?: number;
  }[];
  paid_at?: string;
  shipped_at?: string;
  refunded_at?: string;
  carrier?: string;
  tracking?: string;
  history?: { at: string; state: keyof typeof states }[];
};
export const money = (market: Market, value: number) =>
  (market === "MY" ? "RM " : "S$ ") + (value / 100).toFixed(2);
export const numberOf = (o: Order) => "#" + o.id.slice(0, 8).toUpperCase();
export const when = (date: string) =>
  new Date(date).toLocaleString("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Singapore",
  });
export async function call(action: string, data: object = {}) {
  const r = await fetch("/api/orders", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action, ...data }),
    signal: AbortSignal.timeout(35000),
    cache: "no-store",
  });
  const result = await r.json();
  if (!r.ok) throw Error(result.error || "network");
  return result;
}
export const explain = (error: unknown, en = true) => {
  const errors: Record<string, [string, string]> = {
    account_email: [
      "请先填邮箱。",
      "Enter your email before applying the code.",
    ],
    promo_setup: [
      "请先运行 006_promotions.sql。",
      "Promotions require 006_promotions.sql in Supabase.",
    ],
    promo_unavailable: [
      "优惠码无效或已过期。",
      "This code is invalid, inactive or outside its dates.",
    ],
    promo_changed: [
      "折扣有变动，请重新应用。",
      "Discount changed. Remove and reapply your code.",
    ],
    promo_limit: [
      "优惠码已达到使用上限。",
      "This code has reached its usage limit.",
    ],
    promo_excluded: [
      "购物袋内没有符合条件的商品，或免邮码遇到排除商品。",
      "This code does not apply to these items.",
    ],
    promo_zone: [
      "此优惠不适用于所选配送地区。",
      "This code is unavailable for this destination.",
    ],
    promo_min: [
      "符合条件的商品未达到最低消费。",
      "Eligible items are below the minimum spend.",
    ],
    promo_no_saving: [
      "此优惠无法降低总额或会使商品金额归零。请调整购物袋或折扣。",
      "This code would not reduce the total or would leave no merchandise balance. Review your bag or remove the code.",
    ],
    invalid_cost: [
      "请填写有效金额或百分比。",
      "Check cost amounts and percentages.",
    ],
    invalid_promo: [
      "请检查优惠码、日期、地区和折扣金额。",
      "Check the code, dates, destinations and discount amounts.",
    ],
    edit_conflict: [
      "代码重复或资料已更新，请刷新后重试。",
      "Duplicate code or settings changed. Refresh and try again.",
    ],
    shipping_setup: [
      "请在 Supabase 运行 005_shipping.sql。",
      "Delivery setup is pending. Run 005_shipping.sql in Supabase.",
    ],
    shipping_changed: [
      "费率或订单已变，请刷新后重新核对。",
      "Delivery or order details changed. Refresh and review the new total before paying.",
    ],
    invalid_shipping: [
      "请输入非负金额，最多两位小数。",
      "Enter non-negative amounts with up to two decimal places.",
    ],
    shipping_address: [
      "请核对配送地区和邮编。",
      "Check the delivery country, region and postcode.",
    ],
    setup: [
      "请先在 Supabase 运行一次 004_order_preview.sql。",
      "Run 004_order_preview.sql in Supabase to enable test orders.",
    ],
    staff: [
      "请在同一浏览器登录管理后台，再刷新此页。",
      "This checkout is for store testing. Sign in to the store admin in this browser, then refresh.",
    ],
    account: [
      "请检查会员登录资料及邮箱验证状态。",
      "Check your member credentials and email confirmation. Registration must be enabled in Supabase.",
    ],
    uncounted: [
      "有商品尚未盘点。",
      "An item has no stock count yet. Set its stock in Products before testing.",
    ],
    insufficient_stock: [
      "测试可售库存不足，请减少数量。",
      "Not enough test stock. Reduce the quantity or release an existing test order.",
    ],
    price_changed: [
      "价格已变，请刷新。",
      "Prices changed. Refresh and review your bag.",
    ],
    unavailable: [
      "商品已下架或规格已变。",
      "An item is unavailable. Refresh and review your bag.",
    ],
    invalid_transition: [
      "状态已变动或资料不全，请刷新订单。",
      "This action is no longer available. Refresh your order.",
    ],
    address: [
      "请核对地址、邮编及电话。",
      "Check the address, postcode and phone number.",
    ],
    rate_limited: [
      "请求次数过多，请稍后重试。",
      "Too many attempts. Please try again later.",
    ],
    invalid_cart: ["请检查数量及金额。", "Check item quantities and prices."],
    stripe_config: [
      "Stripe 测试配置不完整，已暂停付款。",
      "Stripe test configuration is incomplete. Payments are paused.",
    ],
    stripe: [
      "请检查 Stripe 测试设置，并同步订单状态。",
      "Unable to confirm Stripe test status. Check Orders before retrying.",
    ],
    waiting: [
      "尚未收到付款会话。请稍后同步。",
      "Payment session not ready. Check Orders before retrying.",
    ],
  };
  const pair = errors[error instanceof Error ? error.message : ""] ?? [
    "暂时无法确认。请刷新核对订单，避免重复提交。",
    "Could not confirm the result. Check Orders before trying again.",
  ];
  return pair[en ? 1 : 0];
};
