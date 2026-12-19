// Staff-only checkout rehearsal. Payment secrets are accepted only in test mode.
// No service_role key, no card fields and no browser-supplied payment success flag.
const preview = "https://feature-catalog-admin.loraandme.pages.dev";
const memberKey = "__Host-lora_buyer",
  receiptKey = "__Host-lora_receipt";
const cookie = (name, value, age = 3600) =>
  name +
  "=" +
  value +
  "; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=" +
  age;
const send = (payload, status = 200, extra = {}) =>
  Response.json(payload, {
    status,
    headers: { "Cache-Control": "no-store", ...extra },
  });
const fail = (reason, status = 400) => {
  throw send({ error: reason }, status);
};
const uuid = (s) =>
  typeof s === "string" &&
  /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/.test(s);
const money = (o) => (o.market === "MY" ? "myr" : "sgd");
const encoder = new TextEncoder();
async function signature(raw, header, secret) {
  const list = header.split(","),
    stamp = list.find((s) => s.startsWith("t="))?.slice(2);
  if (!/^\d+$/.test(stamp) || Math.abs(Date.now() / 1000 - Number(stamp)) > 300)
    return false;
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["verify"],
  );
  for (const item of list.filter((s) => /^v1=[a-f0-9]{64}$/.test(s))) {
    const bytes = Uint8Array.from(item.slice(3).match(/../g), (s) =>
      parseInt(s, 16),
    );
    if (
      await crypto.subtle.verify(
        "HMAC",
        key,
        bytes,
        encoder.encode(stamp + "." + raw),
      )
    )
      return true;
  }
  return false;
}
export async function onRequest({ request, env }) {
  const url = new URL(request.url),
    hook = url.searchParams.get("webhook") === "stripe";
  if (url.origin !== preview || request.method !== "POST")
    return send({ error: "disabled" }, 404);
  if (
    !hook &&
    (request.headers.get("Origin") !== url.origin ||
      request.headers.get("Content-Type")?.split(";")[0] !== "application/json")
  )
    return send({ error: "origin" }, 403);
  const cookies = (request.headers.get("Cookie") || "").split(/;\s*/);
  const read = (k) =>
    cookies.find((c) => c.startsWith(k + "="))?.slice(k.length + 1);
  const staff = read("__Host-lora_admin"),
    buyer = read(memberKey);
  const key = env.STRIPE_TEST_KEY,
    token = env.LORA_ORDER_TOKEN,
    wh = env.STRIPE_TEST_WEBHOOK_SECRET;
  const ready =
    key?.startsWith("sk_test_") &&
    wh?.startsWith("whsec_") &&
    token?.length >= 32;
  const mode = ready
    ? "stripe_test"
    : key || wh || token
      ? "incomplete"
      : "simulation";
  async function supa(path, jwt, body) {
    const r = await fetch(env.SUPABASE_URL.replace(/\/$/, "") + path, {
      method: body ? "POST" : "GET",
      redirect: "manual",
      headers: {
        apikey: env.SUPABASE_PUBLISHABLE_KEY,
        "Content-Type": "application/json",
        ...(jwt ? { Authorization: "Bearer " + jwt } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(10000),
    });
    const data = await r.json().catch(() => null);
    if (!r.ok) {
      if (r.status === 429) fail("rate_limited", 429);
      if (data?.code === "PGRST202" && path.endsWith("/lora_promotions"))
        fail("promo_setup", 503);
      if (data?.code === "PGRST202")
        fail(path.endsWith("/lora_shipping") ? "shipping_setup" : "setup", 503);
      if (path.startsWith("/auth/")) fail("account", 401);
      if (r.status === 401 || data?.message === "access_denied")
        fail("staff", 403);
      const problem = data?.message?.split(":")[0];
      if (
        [
          "promo_unavailable",
          "promo_limit",
          "promo_zone",
          "promo_min",
          "promo_excluded",
          "promo_changed",
          "promo_no_saving",
          "invalid_cost",
          "invalid_promo",
          "edit_conflict",
          "price_changed",
          "insufficient_stock",
          "uncounted",
          "unavailable",
          "invalid_transition",
          "invalid_cart",
          "duplicate_order",
          "shipping_address",
          "shipping_changed",
          "invalid_shipping",
        ].includes(problem)
      )
        fail(problem, 409);
      fail("database", 503);
    }
    return data;
  }
  const rpc = (op, args = {}, jwt = staff) =>
    supa("/rest/v1/rpc/lora_order_preview", hook ? null : jwt, {
      op,
      args: hook ? { ...args, token } : args,
    });
  async function stripe(path, fields, idem) {
    if (!ready) fail("stripe_config", 503);
    const response = await fetch("https://api.stripe.com/v1/" + path, {
      method: fields ? "POST" : "GET",
      redirect: "manual",
      headers: {
        Authorization: "Bearer " + key,
        "Stripe-Version": "2024-06-20",
        ...(fields
          ? {
              "Content-Type": "application/x-www-form-urlencoded",
              "Idempotency-Key": idem,
            }
          : {}),
      },
      body: fields ? new URLSearchParams(fields) : undefined,
      signal: AbortSignal.timeout(12000),
    });
    const data = await response.json();
    if (
      !response.ok ||
      data.livemode === true ||
      (path.startsWith("checkout") && data.livemode !== false)
    )
      fail("stripe", 502);
    return data;
  }
  async function sync(o, cancel = false) {
    if (o.provider !== "stripe_test") fail("invalid_transition", 409);
    const id = o.id;
    if (o.state === "refunding") {
      const r = o.refund_id
        ? await stripe("refunds/" + o.refund_id)
        : await stripe(
            "refunds",
            {
              payment_intent: o.payment_id,
              amount: String(o.total),
              "metadata[lora_order]": id,
            },
            "refund-" + id + "-" + o.history.length,
          );
      if (
        r.payment_intent !== o.payment_id ||
        r.amount !== o.total ||
        r.currency !== money(o)
      )
        fail("stripe", 502);
      return rpc("refund_result", {
        id,
        payment: r.payment_intent,
        amount: r.amount,
        status: r.status,
        refund: r.id,
      });
    }
    if (o.state !== "pending") return o;
    if (!o.session_id) fail("waiting", 409);
    const path = "checkout/sessions/" + o.session_id;
    let session = await stripe(path);
    if (cancel && session.status === "open")
      session = await stripe(path + "/expire", {}, "cancel-" + id);
    if (
      session.id !== o.session_id ||
      session.client_reference_id !== id ||
      session.amount_total !== o.total ||
      session.currency !== money(o)
    )
      fail("stripe", 502);
    if (session.status === "expired")
      return rpc("expire", { id, session: session.id, cancel });
    if (
      session.status === "complete" &&
      session.payment_status === "paid" &&
      session.payment_intent
    )
      return rpc("paid", {
        id,
        session: session.id,
        amount: session.amount_total,
        payment: session.payment_intent,
        currency: session.currency,
      });
    return o;
  }
  try {
    const max = hook ? 512000 : 22000;
    if (Number(request.headers.get("Content-Length")) > max)
      fail("invalid", 413);
    const raw = await request.text();
    if (raw.length > max) fail("invalid", 413);
    if (hook) {
      if (
        !ready ||
        !(await signature(
          raw,
          request.headers.get("Stripe-Signature") || "",
          wh,
        ))
      )
        fail("signature", 400);
      const evt = JSON.parse(raw),
        obj = evt.data?.object;
      if (
        evt.livemode !== false ||
        ![
          "checkout.session.completed",
          "checkout.session.expired",
          "refund.updated",
          "refund.created",
          "refund.failed",
        ].includes(evt.type)
      )
        return send({ ignored: true });
      const id = obj?.metadata?.lora_order;
      if (!uuid(id)) return send({ ignored: true });
      let order = await rpc("get", { id });
      if (
        evt.type.startsWith("checkout.") &&
        !order.session_id &&
        order.state === "pending" &&
        obj.client_reference_id === id
      )
        order = await rpc("attach", { id, session: obj.id });
      if (evt.type.startsWith("refund.")) {
        if (
          order.state === "refunding" &&
          order.payment_id === obj.payment_intent &&
          obj.id === order.refund_id
        )
          await sync(order);
      } else await sync(order);
      return send({ received: true });
    }
    const b = JSON.parse(raw),
      { action, id } = b;
    if (action === "logout") {
      if (buyer)
        await supa("/auth/v1/logout?scope=local", buyer, {}).catch(() => {});
      return send({}, 200, { "Set-Cookie": cookie(memberKey, "", 0) });
    }
    if (action === "receipt") {
      if (!uuid(id)) fail("invalid");
      const receipt = read(receiptKey);
      return send(await rpc("receipt", { id, receipt }, buyer || null));
    }
    if (action === "mine") {
      if (!buyer) fail("account", 401);
      return send(await rpc("mine", {}, buyer));
    }
    const shipping = (op, args = {}) =>
      supa("/rest/v1/rpc/lora_shipping", op === "rates" ? null : staff, {
        op,
        args,
      });
    if (action === "shipping") return send(await shipping("rates"));
    if (!staff) fail("staff", 403);
    const access = await supa(
      "/rest/v1/lora_admins?select=user_id&limit=1",
      staff,
    );
    if (!access?.length) fail("staff", 403);
    if (action === "promotions") {
      const { op, args } = b;
      if (
        ![
          "config",
          "save",
          "forecast",
          "quote",
          "costs",
          "actual",
          "detail",
        ].includes(op)
      )
        fail("invalid");
      return send(
        await supa("/rest/v1/rpc/lora_promotions", staff, {
          op,
          args: args ?? {},
        }),
      );
    }
    if (action === "saveShipping")
      return send(
        await shipping("save", { rates: b.rates, revision: b.revision }),
      );
    if (action === "list") return send({ orders: await rpc("list"), mode });
    if (action === "login" || action === "register") {
      if (
        typeof b.email !== "string" ||
        b.email.length > 254 ||
        typeof b.password !== "string" ||
        b.password.length > 512 ||
        b.password.length < (action === "register" ? 10 : 1)
      )
        fail("account");
      const data = await supa(
        action === "login"
          ? "/auth/v1/token?grant_type=password"
          : "/auth/v1/signup",
        null,
        { email: b.email.trim(), password: b.password },
      );
      if (!data.access_token) return send({ confirm: true });
      return send({ email: data.user.email }, 200, {
        "Set-Cookie": cookie(
          memberKey,
          data.access_token,
          Math.min(3600, data.expires_in || 3600),
        ),
      });
    }
    if (action === "status") {
      const u = buyer
        ? await supa("/auth/v1/user", buyer).catch(() => null)
        : null;
      return send({ email: u?.email, mode });
    }
    if (!uuid(id)) fail("invalid");
    if (action === "create") {
      if (mode === "incomplete" || mode !== b.provider)
        fail("stripe_config", 503);
      if (
        !uuid(b.receipt) ||
        !["MY", "SG"].includes(b.market) ||
        !Array.isArray(b.lines) ||
        !b.lines.length ||
        b.lines.length > 40
      )
        fail("invalid_cart");
      const lines = b.lines.map((x) => {
        if (
          typeof x.id !== "string" ||
          x.id.length > 101 ||
          !Number.isInteger(x.qty) ||
          x.qty < 1 ||
          x.qty > 99 ||
          !Number.isInteger(x.price) ||
          x.price <= 0
        )
          fail("invalid_cart");
        return { id: x.id, qty: x.qty, price: x.price };
      });
      const u = b.asMember && buyer ? await supa("/auth/v1/user", buyer) : null;
      if (b.asMember && !u?.id) fail("account", 401);
      const customer = {};
      for (const name of [
        "name",
        "phone",
        "email",
        "address",
        "postcode",
        "city",
        "gift",
      ]) {
        const value = name === "email" && u ? u.email : b.customer?.[name];
        if (
          typeof value !== "string" ||
          value.length > 250 ||
          (name !== "gift" && !value.trim())
        )
          fail("address");
        customer[name] = value.trim();
      }
      if (
        !/^\S+@\S+\.\S+$/.test(customer.email) ||
        !/^\+?[0-9 ()-]{7,25}$/.test(customer.phone) ||
        !(b.market === "MY" ? /^\d{5}$/ : /^\d{6}$/).test(customer.postcode)
      )
        fail("address");
      if (
        !["WM", "EM", "SG"].includes(b.zone) ||
        b.country !== b.market ||
        (b.zone === "SG") !== (b.market === "SG")
      )
        fail("shipping_address");
      if (!Number.isSafeInteger(b.revision) || !Number.isSafeInteger(b.fee))
        fail("shipping_changed", 409);
      Object.assign(customer, {
        zone: b.zone,
        country: b.country,
        revision: b.revision,
        fee: b.fee,
      });
      if (b.promo != null) {
        if (
          typeof b.promo.code !== "string" ||
          !Number.isInteger(b.promo.discount) ||
          !Number.isInteger(b.promo.fee)
        )
          fail("promo_changed");
        customer.promo = b.promo;
      }
      let o = await shipping("checkout", {
        id,
        receipt: b.receipt,
        provider: mode,
        market: b.market,
        member: u?.id || null,
        customer,
        lines,
      });
      if (
        o.market !== b.market ||
        o.shipping?.zone !== b.zone ||
        o.shipping?.revision !== b.revision ||
        o.provider !== mode ||
        (o.shipping.code ?? null) !== (b.promo?.code ?? null) ||
        (o.shipping.discount ?? 0) !== (b.promo?.discount ?? 0) ||
        o.shipping.fee !== (b.promo?.fee ?? b.fee) ||
        o.total !==
          lines.reduce(
            (sum, x) => sum + x.qty * x.price,
            o.shipping.fee - (o.shipping.discount ?? 0),
          ) ||
        o.items.length !== lines.length ||
        !o.items.every((x) =>
          lines.some(
            (l) => l.id === x.id && l.qty === x.qty && l.price === x.price,
          ),
        ) ||
        Object.keys(customer).some(
          (k) =>
            !["fee", "revision", "zone", "promo"].includes(k) &&
            customer[k] !== o.customer[k],
        ) ||
        (o.member_id ?? null) !== (u?.id ?? null)
      )
        fail("shipping_changed", 409);
      let redirect;
      if (o.provider === "stripe_test" && o.state === "pending") {
        const back = preview + "/checkout?order=" + id;
        const fields = {
          mode: "payment",
          client_reference_id: id,
          "metadata[lora_order]": id,
          "payment_method_types[0]": "card",
          success_url: back,
          cancel_url: back + "&back=1",
          expires_at: String(Math.floor(Date.parse(o.expires_at) / 1000)),
        };
        // One delivery address was already captured. Use one fixed delivery line.
        // A single net merchandise amount avoids per-unit rounding drift on fixed discounts.
        const items = o.shipping.discount
          ? [
              {
                qty: 1,
                name: "Lora & Me · " + o.shipping.code,
                variant: "Items after discount",
                price: o.shipping.subtotal - o.shipping.discount,
              },
            ]
          : [...o.items];
        if (o.shipping.fee > 0)
          items.push({
            qty: 1,
            price: o.shipping.fee,
            name: "Standard delivery",
            variant: {
              WM: "West Malaysia",
              EM: "East Malaysia",
              SG: "Singapore",
            }[o.shipping.zone],
          });
        items.forEach((x, i) => {
          const k = "line_items[" + i + "]";
          fields[k + "[quantity]"] = String(x.qty);
          fields[k + "[price_data][currency]"] = money(o);
          fields[k + "[price_data][unit_amount]"] = String(x.price);
          fields[k + "[price_data][product_data][name]"] = [x.name, x.variant]
            .filter(Boolean)
            .join(" · ");
        });
        const session = await stripe(
          "checkout/sessions",
          fields,
          "checkout-" + id,
        );
        if (
          session.currency !== money(o) ||
          session.amount_total !== o.total ||
          !session.url?.startsWith("https://checkout.stripe.com/")
        )
          fail("stripe", 502);
        if (!o.session_id) await rpc("attach", { id, session: session.id });
        redirect = session.url;
      }
      return send(
        { id, redirect },
        200,
        u ? {} : { "Set-Cookie": cookie(receiptKey, b.receipt, 86400 * 7) },
      );
    }
    if (["ship", "deliver"].includes(action)) {
      if (
        action === "ship" &&
        ![b.carrier, b.tracking].every((s) => typeof s === "string" && s.trim())
      )
        fail("invalid");
      await rpc(action, { id, carrier: b.carrier, tracking: b.tracking });
      return send({ ok: true });
    }
    let o = await rpc("get", { id });
    if (action === "simulate" && o.provider === "simulation") {
      await rpc("paid", {
        id,
        amount: o.total,
        payment: "demo_" + id,
        currency: money(o),
      });
    } else if (action === "cancel") {
      if (o.provider === "simulation") await rpc("cancel", { id });
      else if (
        !o.session_id &&
        o.state === "pending" &&
        Date.parse(o.expires_at) < Date.now()
      )
        await rpc("expire", { id, session: null, cancel: true });
      else if (o.state === "pending") await sync(o, true);
      else fail("invalid_transition", 409);
    } else if (action === "refund") {
      o = await rpc("refund", { id });
      if (o.provider === "simulation")
        await rpc("refund_result", {
          id,
          amount: o.total,
          payment: o.payment_id,
          refund: "sim_" + id,
          status: "succeeded",
        });
      else await sync(o);
    } else if (action === "sync") {
      if (o.provider === "simulation" && o.state === "refunding")
        await rpc("refund_result", {
          id,
          amount: o.total,
          payment: o.payment_id,
          refund: "sim_" + id,
          status: "succeeded",
        });
      else if (o.provider === "stripe_test") await sync(o);
    } else fail("invalid", 400);
    return send({ ok: true });
  } catch (error) {
    return error instanceof Response ? error : send({ error: "network" }, 503);
  }
}
