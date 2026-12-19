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
const migration = readFileSync("supabase/migrations/005_shipping.sql", "utf8");
await db.exec("reset role");
await db.exec(migration);
const shipping = async (op, args = {}) =>
  (
    await db.query("select lora_shipping($1,$2::jsonb) as val", [
      op,
      JSON.stringify(args),
    ])
  ).rows[0].val;
await as();
const defaults = await shipping("rates");
assert.deepEqual(defaults.rates, {
  WM: { fee: 800, threshold: 25000 },
  EM: { fee: 1500, threshold: 30000 },
  SG: { fee: 800, threshold: 9000 },
});
await assert.rejects(shipping("save", defaults), /access_denied/);
await as(member);
await assert.rejects(shipping("save", defaults), /access_denied/);
await as(uid);
assert.equal((await rpc("list")).find((o) => o.id === sg.id).total, 3800);
for (const fee of [-1, 0.1, null, "800", 100000000]) {
  const bad = structuredClone(defaults);
  bad.rates.EM.fee = fee;
  await assert.rejects(shipping("save", bad), /invalid_shipping/);
}
const draft = structuredClone(defaults);
draft.rates.WM = { fee: 925, threshold: 5900 };
const edited = await shipping("save", draft);
await assert.rejects(shipping("save", draft), /shipping_changed/);
await db.exec("reset role");
await db.exec(migration);
await as(uid);
assert.deepEqual(await shipping("rates"), edited);
const example = {
  ...input,
  id: crypto.randomUUID(),
  lines: [{ ...line, qty: 1 }],
  customer: {
    country: "MY",
    zone: "WM",
    postcode: "50450",
    revision: 1,
    fee: 0,
  },
};
await assert.rejects(shipping("checkout", example), /shipping_changed/);
example.customer.revision = edited.revision;
const free = await shipping("checkout", example);
assert.equal(free.total, 5900);
assert.equal(free.shipping.fee, 0);
const current = await shipping("save", { ...edited, rates: defaults.rates });
assert.deepEqual((await rpc("get", { id: free.id })).shipping, free.shipping);
await rpc("cancel", { id: free.id });
await assert.rejects(
  rpc("create", {
    ...example,
    id: crypto.randomUUID(),
    customer: { ...example.customer, revision: current.revision },
  }),
  /shipping_changed/,
);
for (const [zone, postcode, price] of [
  ["WM", "01000", 25000],
  ["EM", "87000", 30000],
  ["EM", "93200", 30000],
  ["SG", "018956", 9000],
]) {
  const market = zone === "SG" ? "SG" : "MY";
  for (const cents of [price - 1, price, price + 1]) {
    await db.exec(
      "reset role; update lora_products set stock=4,myr_cents=" +
        cents +
        ",sgd_cents=" +
        cents +
        " where id='pearl-drop'",
    );
    await as(uid);
    const fee = cents >= price ? 0 : defaults.rates[zone].fee;
    const sample = {
      ...example,
      market,
      id: crypto.randomUUID(),
      customer: {
        country: market,
        zone,
        postcode,
        revision: current.revision,
        fee,
      },
      lines: [{ id: "pearl-drop", qty: 1, price: cents }],
    };
    const o = await shipping("checkout", sample);
    assert.equal(o.total, cents + fee);
    assert.equal(o.shipping.subtotal, cents);
    assert.deepEqual(await shipping("checkout", sample), o);
    await rpc("cancel", { id: o.id });
  }
}
console.log(
  "Rates, stale writes, permissions, snapshots, legacy totals and all shipping thresholds passed",
);
await db.exec("reset role");
const offersSql = readFileSync(
  "supabase/migrations/006_promotions.sql",
  "utf8",
);
await db.exec(offersSql);
const offers = async (op, args = {}) =>
  (
    await db.query("select lora_promotions($1,$2::jsonb) as val", [
      op,
      JSON.stringify(args),
    ])
  ).rows[0].val;
await as();
await assert.rejects(offers("config"), /permission denied/);
await as(member);
await assert.rejects(offers("config"), /access_denied/);
await as(uid);
const rule = {
  active: true,
  percent: 1000,
  kind: "percent",
  start: "",
  end: "",
  zones: ["WM", "EM", "SG"],
  exclude: [],
  stack: true,
  limit: 2,
  perEmail: 1,
  minMY: 0,
  minSG: 0,
  capMY: 0,
  capSG: 0,
  fixedMY: 0,
  fixedSG: 0,
};
const promo = { code: "TEST10", rule, revision: 0 };
await offers("save", promo);
await assert.rejects(offers("save", promo), /edit_conflict/);
const forecast = (fields = {}, price = 29000, zone = "WM") =>
  offers("forecast", {
    ...promo,
    rule: { ...rule, ...fields },
    zone,
    lines: [{ ...line, price, qty: 1 }],
  });
assert.equal((await forecast()).quote.fee, 0);
assert.equal((await forecast({ stack: false })).quote.fee, 800);
assert.equal((await forecast({ capMY: 2000 })).quote.discount, 2000);
assert.equal(
  (await forecast({ kind: "fixed", fixedMY: 500, fixedSG: 299 }, 1900, "SG"))
    .quote.discount,
  299,
);
assert.equal((await forecast({ kind: "delivery" }, 5900)).quote.fee, 0);
await assert.rejects(forecast({ percent: 100 }, 25000), /promo_no_saving/);
await assert.rejects(forecast({ minMY: 30000 }), /promo_min/);
await assert.rejects(forecast({ exclude: ["little-heart"] }), /promo_excluded/);
await assert.rejects(forecast({ zones: ["EM"] }), /promo_zone/);
assert.equal((await forecast()).estimate.goods, null);
await offers("costs", {
  revision: 1,
  amounts: {
    ["unitMY:" + line.id]: 3221,
    packMY: 100,
    shipWM: 820,
    pctMY: 300,
    baseMY: 100,
    warning: 1500,
  },
});
assert.deepEqual((await forecast()).estimate, {
  goods: 3221,
  packing: 100,
  delivery: 820,
  stripe: 883,
  warning: 1500,
});
const exampleOffer = {
  zone: "WM",
  lines: [{ ...line, qty: 1 }],
  code: "TEST10",
  email: "a@example.com",
};
const discount = await offers("quote", exampleOffer);
assert.equal(discount.discount, 590);
const trial = {
  ...example,
  id: crypto.randomUUID(),
  customer: {
    ...example.customer,
    email: exampleOffer.email,
    revision: current.revision,
    fee: 800,
    promo: discount,
  },
};
await assert.rejects(
  shipping("checkout", {
    ...trial,
    customer: { ...trial.customer, promo: { ...discount, discount: 800 } },
  }),
  /promo_changed/,
);
const placedPromo = await shipping("checkout", trial);
assert.equal(placedPromo.total, 6110);
await assert.rejects(
  offers("quote", { ...exampleOffer, email: "A@EXAMPLE.COM" }),
  /promo_limit/,
);
assert.equal(
  (await offers("detail", { orderId: trial.id })).estimate.goods,
  3221,
);
await offers("actual", {
  orderId: trial.id,
  revision: 1,
  amounts: { delivery: 912 },
});
await as();
const publicOrder = await rpc("receipt", {
  id: trial.id,
  receipt: trial.receipt,
});
assert.ok(!/packing|estimate|actual|warning/.test(JSON.stringify(publicOrder)));
await as(uid);
await rpc("cancel", { id: trial.id });
await offers("quote", exampleOffer);
console.log(
  "Coupon eligibility, limits, discount caps, anti-tamper, private cost snapshots OK",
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
let expectedFee = 800,
  expectedOff = 0;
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
      return Response.json(
        await (
          url.endsWith("/lora_promotions")
            ? offers
            : url.endsWith("/lora_shipping")
              ? shipping
              : rpc
        )(op, args),
      );
    } catch (e) {
      return Response.json({ message: e.message }, { status: 400 });
    }
  }
  if (url.startsWith("https://api.stripe.com/")) {
    assert.equal(auth, "Bearer sk_test_demo");
    if (url.endsWith("/refunds"))
      return Response.json({
        payment_intent: "pi_testing",
        amount: 6700,
        status: "succeeded",
        id: "re123",
        currency: "myr",
      });
    if (url.endsWith("/checkout/sessions")) {
      const params = new URLSearchParams(opts.body);
      const currency = params.get("line_items[0][price_data][currency]");
      const item = (currency === "sgd" ? 1900 : 5900) - expectedOff;
      if (expectedFee) {
        assert.equal(
          params.get("line_items[1][price_data][currency]"),
          currency,
        );
        assert.equal(
          params.get("line_items[1][price_data][unit_amount]"),
          String(expectedFee),
        );
        assert.equal(params.get("line_items[1][quantity]"), "1");
      } else
        assert.ok(
          !Array.from(params.keys()).some((k) => k.startsWith("line_items[1]")),
        );
      const amount_total = item + expectedFee;
      assert.equal(
        params.get("line_items[0][price_data][unit_amount]"),
        String(item),
      );
      session = {
        id: "cs_test_fake_" + params.get("client_reference_id"),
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
  postcode: "50450",
  gift: "",
};
const test = {
  ...input,
  customer,
  action: "create",
  revision: current.revision,
  fee: 800,
  zone: "WM",
  country: "MY",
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
assert.deepEqual(await (await run({ action: "shipping" }, "")).json(), current);
assert.equal(
  (await run({ action: "saveShipping", ...current }, "")).status,
  403,
);
for (const patch of [
  { country: "SG" },
  { zone: "SG" },
  { customer: { ...customer, postcode: "88000" } },
  { customer: { ...customer, postcode: "018956" } },
  { fee: 0 },
  { revision: 1 },
]) {
  const res = await run({ ...test, ...patch });
  assert.ok([400, 409].includes(res.status));
}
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
for (const fee of [1500, 0]) {
  const edited = structuredClone(current);
  if (!fee) edited.rates.EM.threshold = 5900;
  const rates = await (await run({ action: "saveShipping", ...edited })).json();
  expectedFee = fee;
  const orderId = crypto.randomUUID();
  const checkout = await run(
    {
      ...test,
      id: orderId,
      provider: "stripe_test",
      zone: "EM",
      customer: { ...customer, postcode: "88000" },
      fee,
      revision: rates.revision,
    },
    userCookie,
    stripe,
  );
  assert.equal(checkout.status, 200);
  assert.equal(session.amount_total, 5900 + fee);
  await as(uid);
  await rpc("expire", { id: orderId, session: session.id });
  Object.assign(
    current,
    await (
      await run({
        action: "saveShipping",
        rates: defaults.rates,
        revision: rates.revision,
      })
    ).json(),
  );
  test.revision = current.revision;
}
expectedFee = 800;
assert.equal(
  (await run({ action: "promotions", op: "config" }, "")).status,
  403,
);
for (const [market, zone, price, postcode] of [
  ["MY", "WM", 5900, "50450"],
  ["SG", "SG", 1900, "018956"],
]) {
  const args = {
    ...exampleOffer,
    zone,
    email: customer.email,
    lines: [{ ...line, price, qty: 1 }],
  };
  const q = await (
    await run({ action: "promotions", op: "quote", args })
  ).json();
  expectedOff = price / 10;
  assert.equal(q.discount, expectedOff);
  const body = {
    ...test,
    id: crypto.randomUUID(),
    market,
    country: market,
    zone,
    provider: "stripe_test",
    lines: args.lines,
    customer: { ...customer, postcode },
    promo: q,
  };
  assert.equal(
    (await run({ ...body, promo: { ...q, fee: 0 } }, userCookie, stripe))
      .status,
    409,
  );
  assert.equal((await run(body, userCookie, stripe)).status, 200);
  assert.equal(session.amount_total, price - expectedOff + 800);
  await as(uid);
  await rpc("expire", { id: body.id, session: session.id });
}
expectedOff = 0;
await offers("save", {
  ...promo,
  revision: 1,
  rule: { ...rule, active: false },
});
await assert.rejects(offers("quote", exampleOffer), /promo_unavailable/);
await offers("save", {
  ...promo,
  revision: 2,
  rule: { ...rule, end: "2020-12-31" },
});
await assert.rejects(offers("quote", exampleOffer), /promo_unavailable/);
await db.exec("reset role");
await db.exec(offersSql);
await as(uid);
assert.equal((await offers("config")).promos[0].revision, 3);
console.log(
  "Discounted MYR/SGD Stripe requests, inactive/expired codes, migration replay OK",
);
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
    customer: { ...customer, postcode: "018956" },
    country: "SG",
    zone: "SG",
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
session.amount_total = 2700;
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
