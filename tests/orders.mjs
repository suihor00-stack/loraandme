import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
const db = new PGlite();
const uid = crypto.randomUUID(),
  member = crypto.randomUUID();
await db.exec(`create role anon; create role authenticated; create schema auth;
create table auth.users(id uuid primary key); insert into auth.users values ('${uid}'),('${member}');
create function auth.uid() returns uuid language sql as $$select nullif(current_setting('test.uid',true),'')::uuid$$;
grant usage on schema auth to authenticated;`);
for (const name of ["001_lora", "003_variants", "004_order_preview"])
  await db.exec(readFileSync("supabase/migrations/" + name + ".sql", "utf8"));
const bridge = (
  await db.query(readFileSync("supabase/stripe_test_bridge.sql", "utf8"))
).rows[0].lora_order_token;
const variant = crypto.randomUUID();
await db.exec(`insert into lora_admins values ('${uid}');
update lora_products set variants='[{"id":"${variant}","color":"Gold","size":"40","sku":"LO-G","stock":3,"myr_cents":5900,"sgd_cents":1900,"photo":0}]' where id='little-heart';
set role anon;`);
const rpc = async (op, args = {}) =>
  (
    await db.query("select lora_order_preview($1,$2::jsonb) as val", [
      op,
      JSON.stringify(args),
    ])
  ).rows[0].val;
const as = async (user = "") =>
  db.exec(
    `set role ${user ? "authenticated" : "anon"}; set test.uid='${user}'`,
  );
const line = { id: "little-heart:" + variant, qty: 2, price: 5900 };
const input = {
  id: crypto.randomUUID(),
  provider: "simulation",
  receipt: crypto.randomUUID(),
  lines: [line],
  market: "MY",
  customer: { name: "Buyer" },
};
await assert.rejects(rpc("create", input), /access_denied/);
await assert.rejects(rpc("list"), /access_denied/);
await assert.rejects(db.query("select * from lora_preview.orders"));
await as(uid);
await assert.rejects(
  rpc("create", { ...input, lines: [{ ...line, price: 1 }] }),
  /price_changed/,
);
await assert.rejects(
  rpc("create", { ...input, lines: [{ ...line, id: "pearl-drop" }] }),
  /uncounted/,
);
const first = await rpc("create", input);
assert.equal(first.total, 11800);
assert.equal(first.items[0].available_after, 1);
assert.equal((await rpc("create", input)).id, first.id);
const sg = {
  ...input,
  id: crypto.randomUUID(),
  market: "SG",
  member,
  lines: [{ ...line, price: 1900 }],
};
await assert.rejects(rpc("create", sg), /insufficient_stock/);
await as();
await assert.rejects(
  rpc("receipt", { id: first.id, receipt: "wrong" }),
  /access_denied/,
);
const guest = await rpc("receipt", { id: first.id, receipt: input.receipt });
assert.equal(guest.is_member, false);
assert(!("sku" in guest.items[0] || "receipt_hash" in guest));
await as(uid);
await rpc("cancel", { id: first.id });
const order = await rpc("create", sg);
assert.equal(order.total, 3800);
const pay = { id: sg.id, payment: "pi_mock", currency: "sgd", amount: 3800 };
await assert.rejects(rpc("paid", { ...pay, amount: 1 }), /invalid_transition/);
await rpc("paid", pay);
await rpc("paid", pay);
await assert.rejects(rpc("deliver", pay), /invalid_transition/);
await rpc("ship", { id: sg.id, carrier: "Mail", tracking: "ABC" });
await rpc("deliver", pay);
await as(member);
assert.equal((await rpc("mine"))[0].tracking, "ABC");
await assert.rejects(rpc("list"), /access_denied/);
await as(uid);
await rpc("refund", pay);
await rpc("refund_result", { ...pay, refund: "re1", status: "succeeded" });
await assert.rejects(
  rpc("create", { ...sg, id: crypto.randomUUID() }),
  /insufficient_stock/,
);
assert.equal((await rpc("list")).length, 2);
assert.equal(
  (await db.query("select stock from lora_products where id='little-heart'"))
    .rows[0].stock,
  3,
);
console.log(
  "Order permissions, stock isolation, pricing, guest receipts, member history, fulfillment, refund OK",
);
// Exercise the actual Pages Function against the same database with fake external services.
import { onRequest } from "../functions/api/orders.js";
import { createHmac } from "node:crypto";
const site = "https://feature-catalog-admin.loraandme.pages.dev";
const cfg = {
  SUPABASE_PUBLISHABLE_KEY: "test",
  SUPABASE_URL: "https://store.invalid",
};
const stripe = {
  ...cfg,
  LORA_ORDER_TOKEN: bridge,
  STRIPE_TEST_KEY: "sk_test_demo",
  STRIPE_TEST_WEBHOOK_SECRET: "whsec_demo",
};
const userCookie = "__Host-lora_admin=staff";
const fetchOriginal = global.fetch;
let session;
const mock = async (url, opts) => {
  const auth = opts.headers.Authorization;
  if (url.startsWith(cfg.SUPABASE_URL)) {
    if (url.includes("/lora_admins"))
      return Response.json(auth === "Bearer staff" ? [{ user_id: uid }] : []);
    if (url.includes("/auth/v1/")) {
      if (url.endsWith("/user"))
        return Response.json({ id: member, email: "member@example.com" });
      return Response.json({
        access_token: "buyer",
        user: { id: member, email: "member@example.com" },
      });
    }
    await as(
      auth === "Bearer staff" ? uid : auth === "Bearer buyer" ? member : "",
    );
    const { op, args } = JSON.parse(opts.body);
    try {
      return Response.json(await rpc(op, args));
    } catch (e) {
      return Response.json({ message: e.message }, { status: 400 });
    }
  }
  if (url.startsWith("https://api.stripe.com/")) {
    assert.equal(auth, "Bearer sk_test_demo");
    if (url.endsWith("/refunds"))
      return Response.json({
        payment_intent: "pi_testing",
        amount: 5900,
        status: "succeeded",
        id: "re123",
        currency: "myr",
      });
    if (url.endsWith("/checkout/sessions")) {
      const params = new URLSearchParams(opts.body);
      const currency = params.get("line_items[0][price_data][currency]");
      const amount_total = currency === "sgd" ? 1900 : 5900;
      assert.equal(
        params.get("line_items[0][price_data][unit_amount]"),
        String(amount_total),
      );
      session = {
        id: "cs_test_fake_" + currency,
        url: "https://checkout.stripe.com/test",
        amount_total,
        currency,
        client_reference_id: params.get("client_reference_id"),
        livemode: false,
        status: "open",
        metadata: { lora_order: params.get("client_reference_id") },
      };
    }
    return Response.json(session);
  }
  throw Error("Unexpected URL");
};
global.fetch = mock;
const run = (data, cookie = userCookie, env = cfg, origin = site) =>
  onRequest({
    request: new Request(site + "/api/orders", {
      method: "POST",
      headers: {
        Origin: origin,
        Cookie: cookie,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    }),
    env,
  });
const customer = {
  city: "Test",
  address: "Test",
  name: "Test",
  email: "example@example.com",
  phone: "00000000",
  postcode: "00000",
  gift: "",
};
const test = {
  ...input,
  customer,
  action: "create",
  id: crypto.randomUUID(),
  receipt: crypto.randomUUID(),
  lines: [{ ...line, qty: 1 }],
};
assert.equal((await run(test, "")).status, 403);
assert.equal(
  (await run(test, userCookie, cfg, "https://invalid.example")).status,
  403,
);
assert.equal(
  (
    await run(test, userCookie, {
      ...stripe,
      STRIPE_TEST_KEY: "sk_live_invalid",
    })
  ).status,
  503,
);
const placed = await run(test);
assert.equal(placed.status, 200);
const guestCookie = placed.headers.get("Set-Cookie").split(";")[0];
assert.equal((await run({ action: "receipt", id: test.id }, "")).status, 403);
assert.equal(
  (await run({ action: "receipt", id: test.id }, guestCookie)).status,
  200,
);
assert.equal((await run({ action: "simulate", id: test.id })).status, 200);
assert.equal((await run({ action: "refund", id: test.id })).status, 200);
const sid = crypto.randomUUID();
const ss = await run(
  { ...test, id: sid, provider: "stripe_test" },
  userCookie,
  stripe,
);
assert.equal((await ss.json()).redirect, "https://checkout.stripe.com/test");
assert.equal(
  (await run({ action: "simulate", id: sid }, userCookie, stripe)).status,
  400,
);
const event = () =>
  JSON.stringify({
    type: "checkout.session.completed",
    livemode: false,
    data: { object: session },
  });
const webhook = async (bad = false) => {
  const raw = event(),
    stamp = Math.floor(Date.now() / 1000);
  const sig = createHmac(
    "sha256",
    bad ? "invalid" : stripe.STRIPE_TEST_WEBHOOK_SECRET,
  )
    .update(stamp + "." + raw)
    .digest("hex");
  return onRequest({
    request: new Request(site + "/api/orders?webhook=stripe", {
      method: "POST",
      body: raw,
      headers: { "Stripe-Signature": "t=" + stamp + ",v1=" + sig },
    }),
    env: stripe,
  });
};
session = {
  ...session,
  status: "complete",
  payment_status: "paid",
  payment_intent: "pi_testing",
};
assert.equal((await webhook(true)).status, 400);
assert.equal((await webhook()).status, 200);
assert.equal((await webhook()).status, 200);
assert.equal(
  (await run({ action: "refund", id: sid }, userCookie, stripe)).status,
  200,
);
const batch = await (await run({ action: "list" })).json();
assert.equal(batch.orders.find((o) => o.id === sid).state, "refunded");
const second = crypto.randomUUID();
const sgCheckout = await run(
  {
    ...test,
    id: second,
    customer: { ...customer, postcode: "000000" },
    lines: [{ ...line, price: 1900, qty: 1 }],
    market: "SG",
    provider: "stripe_test",
  },
  userCookie,
  stripe,
);
assert.equal(sgCheckout.status, 200);
assert.equal(session.currency, "sgd");
session = {
  ...session,
  status: "complete",
  payment_status: "paid",
  payment_intent: "pi_sg",
  amount_total: 5900,
};
assert.equal((await webhook()).status, 502);
session.amount_total = 1900;
assert.equal((await webhook()).status, 200);
assert.equal(
  (await (await run({ action: "list" })).json()).orders.find(
    (o) => o.id === second,
  ).state,
  "paid",
);
console.log(
  "Order API permissions, MYR & SGD Stripe test signatures, wrong amounts, webhook replay and full refunds OK",
);
global.fetch = fetchOriginal;
await db.close();
