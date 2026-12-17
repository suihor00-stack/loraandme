// Run from the repository root with Node 22+ and @electric-sql/pglite installed.
import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { onRequest } from "../functions/api/admin/[[action]].js";
import { onRequestGet } from "../functions/api/catalog.js";
const db = new PGlite();
const uid = "00000000-0000-4000-8000-000000000001";
await db.exec(`create role anon; create role authenticated; create schema auth;
create table auth.users(id uuid primary key); insert into auth.users values ('${uid}');
create function auth.uid() returns uuid language sql as $$select '${uid}'::uuid$$;
grant usage on schema auth to authenticated;`);
await db.exec(readFileSync("supabase/migrations/001_lora.sql", "utf8"));
// Minimal Storage schema to exercise our insert policy on PostgreSQL.
await db.exec(`create schema storage;
create table storage.buckets(id text primary key,name text,public boolean,file_size_limit bigint,allowed_mime_types text[]);
create table storage.objects(bucket_id text,name text);
alter table storage.objects enable row level security;
grant usage on schema storage to authenticated;
grant insert on storage.objects to authenticated;`);
await db.exec(
  readFileSync("supabase/migrations/002_product_photos.sql", "utf8"),
);
await db.exec(readFileSync("supabase/migrations/003_variants.sql", "utf8"));
const photoInsert =
  "insert into storage.objects values ('lora-product-photos','catalog/11111111-2222-3333-4444-555555555555.jpg')";
const query = async (sql) => (await db.query(sql)).rows;
await db.exec("set role anon");
const catalog = () => query("select * from lora_catalog()");
const rows = await catalog();
assert.equal(rows.length, 12);
assert.equal(rows[0].myr_cents, 4900);
assert.equal(rows[0].sgd_cents, 1500);
assert(!("sku" in rows[0] || "stock" in rows[0]));
await assert.rejects(query("select * from lora_products"));
await db.exec("set role authenticated");
assert.deepEqual(await query("select * from lora_products"), []);
await assert.rejects(query(photoInsert));
await assert.rejects(query(`insert into lora_admins values ('${uid}')`));
assert.deepEqual(
  await query("update lora_products set stock=0 returning *"),
  [],
);
await db.exec(
  `reset role; insert into lora_admins values ('${uid}');set role authenticated`,
);
await query(photoInsert);
await assert.rejects(query(photoInsert.replace("catalog/", "other/")));
await assert.rejects(
  query(photoInsert.replace("lora-product-photos", "other")),
);
const [initial] = await query(
  "select * from lora_products where id='little-heart'",
);
await assert.rejects(query("update lora_products set stock=-1"));
await assert.rejects(query("update lora_products set myr_cents=0"));
await assert.rejects(query("delete from lora_products"));
await db.exec(
  "update lora_products set published=false where id='stack-trio';update lora_products set stock=0 where id='pearl-drop'",
);
assert.equal((await catalog()).length, 10);
console.log("Postgres permissions, constraints, catalog filters and seeds OK");
const env = {
  SUPABASE_URL: "https://project.invalid",
  SUPABASE_PUBLISHABLE_KEY: "sb_publishable_local",
};
const rawFetch = global.fetch;
const list = () => query("select * from lora_products order by position,id");
let member = true;
let redirectLogin = false;
global.fetch = async (url, options) => {
  const path = new URL(url).pathname;
  if (path.startsWith("/storage/v1/object/lora-product-photos/catalog/")) {
    assert.equal(options.headers.Authorization, "Bearer test-session");
    assert.equal(options.headers["Content-Type"], "image/jpeg");
    assert.equal(options.redirect, "manual");
    return Response.json({ ok: true });
  }
  const data = options.body ? JSON.parse(options.body) : null;
  if (path === "/auth/v1/token") {
    assert.equal(options.redirect, "manual");
    if (redirectLogin)
      return Response.redirect("https://elsewhere.invalid", 307);
    return Response.json({ access_token: "test-session", expires_in: 600 });
  }
  if (path === "/rest/v1/rpc/lora_catalog")
    return Response.json(await catalog());
  assert.equal(options.headers.Authorization, "Bearer test-session");
  if (path === "/rest/v1/lora_admins")
    return Response.json(member ? [{ user_id: uid }] : []);
  if (path === "/auth/v1/logout") return new Response(null, { status: 204 });
  assert.equal(path, "/rest/v1/lora_products");
  if (options.method === "GET") return Response.json(await list());
  const cols = Object.keys(data);
  assert(cols.every((c) => Object.hasOwn(initial, c)));
  const params = cols.map((c, i) => "$" + (i + 1));
  const filters = new URL(url).searchParams;
  const values = cols.map((k) =>
    k === "variants" ? JSON.stringify(data[k]) : data[k],
  );
  let stmt;
  if (options.method === "PATCH") {
    values.push(filters.get("id").slice(3), filters.get("revision").slice(3));
    stmt =
      "update lora_products set " +
      cols.map((c, i) => c + "=" + params[i]).join(",") +
      " where id=$" +
      (cols.length + 1) +
      " and revision=$" +
      (cols.length + 2);
  } else
    stmt =
      "insert into lora_products(" +
      cols.join(",") +
      ") values (" +
      params.join(",") +
      ")";
  const result = await db.query(stmt + " returning *", values);
  return Response.json(result.rows);
};
const call = (
  action,
  method = "GET",
  data,
  cookie = "__Host-lora_admin=test-session",
  origin = "https://store.test",
) =>
  onRequest({
    env,
    request: new Request("https://store.test/api/admin/" + action, {
      method,
      headers: { cookie, origin, "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }),
  });
assert.equal((await call("products", "GET", undefined, "")).status, 401);
assert.equal(
  (
    await call(
      "products",
      "PATCH",
      initial,
      undefined,
      "https://elsewhere.test",
    )
  ).status,
  403,
);
const jpeg = readFileSync(
  "artifacts/lora-and-me/public/images/v2-p-necklace.jpg",
);
const upload = (data = jpeg, cookie = "__Host-lora_admin=test-session") =>
  onRequest({
    env,
    request: new Request("https://store.test/api/admin/photos", {
      method: "POST",
      headers: {
        origin: "https://store.test",
        cookie,
        "Content-Type": "image/jpeg",
        "Content-Length": String(data.length),
      },
      body: data,
    }),
  });
assert.equal((await upload(jpeg, "")).status, 401);
member = false;
assert.equal((await upload()).status, 403);
assert.equal((await call("products")).status, 403);
member = true;
assert.equal((await upload(Buffer.from("invalid"))).status, 400);
assert.equal((await upload(Buffer.alloc(3145729))).status, 413);
const photo = await upload();
assert.equal(photo.status, 201);
const { image } = await photo.json();
assert(
  image.startsWith(
    env.SUPABASE_URL + "/storage/v1/object/public/lora-product-photos/catalog/",
  ),
);
assert.equal(
  (
    await call("products", "PATCH", {
      ...initial,
      specs: { ...initial.specs, gallery: [initial.image] },
    })
  ).status,
  400,
);
const credentials = { email: "store@example.org", password: "local-only" };
redirectLogin = true;
const redirected = await call("login", "POST", credentials, "");
assert.equal(redirected.status, 503);
assert.equal(redirected.headers.get("set-cookie"), null);
redirectLogin = false;
const login = await call("login", "POST", credentials, "");
assert.match(
  login.headers.get("set-cookie"),
  /Secure; HttpOnly; SameSite=Strict/,
);
assert.deepEqual(await login.json(), { ok: true });
assert.equal(
  (await call("products", "PATCH", { ...initial, stock: -1 })).status,
  400,
);
const saved = await call("products", "PATCH", {
  ...initial,
  myr_cents: 5880,
  specs: { ...initial.specs, gallery: [image] },
  stock: 5,
});
assert.equal(saved.status, 200);
assert.equal((await saved.json()).revision, 2);
assert.deepEqual((await catalog())[0].specs.gallery, [image]);
assert.equal((await call("products", "PATCH", initial)).status, 409);
assert.equal((await (await onRequestGet({ env })).json())[0].myr_cents, 5880);
assert.equal(
  (
    await call("products", "POST", {
      ...initial,
      stock: 5,
      id: "new",
      sku: "NEW",
      published: false,
    })
  ).status,
  200,
);
assert.equal((await catalog()).length, 10);
assert.equal((await list()).length, 13);
assert.match(
  (await call("logout", "POST", {})).headers.get("set-cookie"),
  /Max-Age=0/,
);
console.log("Pages Functions with mock Auth and REST transport OK");
const v = {
  id: "bbbbbbbb-1111-4444-bbbb-100000000001",
  color: "Gold",
  size: "40 cm",
  sku: "LM-G40",
  myr_cents: 5900,
  sgd_cents: 1900,
  stock: 2,
  photo: 0,
};
const v2 = {
  ...v,
  id: "bbbbbbbb-1111-4444-bbbb-100000000002",
  size: "45 cm",
  sku: "LM-G45",
  stock: 3,
  myr_cents: 6200,
  sgd_cents: 1750,
  photo: 1,
};
const current = (await list())[0];
for (const invalid of [
  [v, v],
  [v, { ...v2, size: "40 CM" }],
  [{ ...v, sku: current.sku }],
  [{ ...v, stock: -1 }],
  [{ ...v, photo: 6 }],
])
  assert.equal(
    (await call("products", "PATCH", { ...current, variants: invalid })).status,
    400,
  );
const writeVariants = (row, variants) =>
  call("products", "PATCH", { ...row, variants });
const product = await (await writeVariants(current, [v, v2])).json();
assert.equal(product.stock, 5);
assert.equal(product.myr_cents, 5900);
assert.equal(product.sgd_cents, 1750);
assert.equal(product.variants[1].sku, v2.sku);
const publicOptions = (await catalog())[0].specs.options;
assert.equal(publicOptions.length, 2);
assert.equal(publicOptions[1].photo, 1);
assert(!("sku" in publicOptions[0] || "stock" in publicOptions[0]));
await assert.rejects(
  query("update lora_products set sku='LM-G40' where id='layer-set'"),
);
await assert.rejects(query("select * from lora_sku_registry"));
const partial = await (
  await writeVariants(product, [{ ...v, stock: 0 }, v2])
).json();
assert.equal(partial.myr_cents, 6200);
assert.equal((await catalog())[0].specs.options[0].available, false);
assert.equal((await writeVariants(product, [v])).status, 409);
const zero = await (await writeVariants(partial, [{ ...v, stock: 0 }])).json();
assert.equal(zero.stock, 0);
assert.equal((await catalog()).length, 9);
assert.equal((await writeVariants({ ...zero, stock: 3 }, [])).status, 200);
assert.equal((await catalog()).length, 10);
console.log(
  "Variant pricing, shared stock, private SKUs, atomic edits, duplicate and sold out checks OK",
);
global.fetch = rawFetch;
await db.close();
