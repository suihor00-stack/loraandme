// Pages Function. The publishable key has no elevated privileges.
// Supabase authenticates the session and enforces membership again through RLS.
const cookie = "__Host-lora_admin";
const session = (token = "", age = 0) =>
  cookie +
  "=" +
  token +
  "; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=" +
  age;
function reply(data, status = 200, setCookie) {
  const headers = {
    "Cache-Control": "private, no-store",
    "X-Content-Type-Options": "nosniff",
  };
  if (setCookie) headers["Set-Cookie"] = setCookie;
  return Response.json(data, { status, headers });
}
const fail = (status, error) => reply({ error }, status);
const validText = (s, n) =>
  typeof s === "string" && s.trim().length > 0 && s.length <= n;
const validInt = (x, max, min = 0) =>
  Number.isInteger(x) && x >= min && x <= max;
const flags = ["hypoallergenic", "tarnishResistant", "waterResistant"];
function fields(p) {
  if (
    !validText(p.name, 120) ||
    !validText(p.sku, 48) ||
    !/^[A-Z0-9][A-Z0-9_-]*$/.test(p.sku) ||
    !["necklaces", "earrings", "bracelets", "rings"].includes(p.category) ||
    !validText(p.image, 1000) ||
    !/^(\/images\/[\w./-]+|https:\/\/[^\s/]+\/\S+)$/.test(p.image) ||
    typeof p.note !== "string" ||
    p.note.length > 1500 ||
    !validText(p.specs?.material, 300) ||
    !validText(p.specs?.size, 200) ||
    flags.some((k) => typeof p.specs[k] !== "boolean") ||
    typeof p.published !== "boolean" ||
    typeof p.featured !== "boolean" ||
    !Array.isArray(p.moods) ||
    p.moods.length > 4 ||
    p.moods.some(
      (x) => !["everyday", "date-night", "gift", "work-days"].includes(x),
    ) ||
    !validInt(p.myr_cents, 99999999, 1) ||
    !validInt(p.sgd_cents, 99999999, 1) ||
    !(p.stock === null || validInt(p.stock, 1000000))
  )
    return null;
  const {
    sku,
    name,
    category,
    image,
    note,
    moods,
    featured,
    myr_cents,
    sgd_cents,
    stock,
    published,
  } = p;
  const { material, size, hypoallergenic, tarnishResistant, waterResistant } =
    p.specs;
  return {
    sku,
    name,
    category,
    image,
    note,
    moods,
    featured,
    myr_cents,
    sgd_cents,
    stock,
    published,
    specs: { material, size, hypoallergenic, tarnishResistant, waterResistant },
  };
}
export async function onRequest({ request, env }) {
  const { origin, pathname } = new URL(request.url);
  const action = pathname.split("/").pop(),
    method = request.method;
  const write = method !== "GET";
  if (
    write &&
    (request.headers.get("Origin") !== origin ||
      request.headers.get("Content-Type")?.split(";")[0] !== "application/json")
  )
    return fail(403, "请求来源无效");
  let body = {};
  if (write) {
    if (Number(request.headers.get("Content-Length")) > 24000)
      return fail(413, "数据过长");
    try {
      const raw = await request.text();
      body = raw.length <= 24000 && JSON.parse(raw);
    } catch {
      body = null;
    }
    if (!body || typeof body !== "object" || Array.isArray(body))
      return fail(400, "数据格式有误");
  }
  const url = env.SUPABASE_URL?.replace(/\/$/, ""),
    apikey = env.SUPABASE_PUBLISHABLE_KEY;
  if (!url || !apikey?.startsWith("sb_publishable_"))
    return fail(503, "请先配置 Cloudflare Pages 的 Supabase 连接");
  let token = request.headers
    .get("Cookie")
    ?.split(/;\s*/)
    .find((x) => x.startsWith(cookie + "="))
    ?.slice(cookie.length + 1);
  const call = async (path, method = "GET", data) => {
    const response = await fetch(url + path, {
      method,
      headers: {
        apikey,
        "Content-Type": "application/json",
        Prefer: "return=representation",
        ...(token ? { Authorization: "Bearer " + token } : {}),
      },
      body: data ? JSON.stringify(data) : undefined,
      signal: AbortSignal.timeout(9000),
      // Workers supports manual or follow. Never forward a password or token.
      redirect: "manual",
    });
    if (response.status >= 300 && response.status < 400)
      throw new Error("Unexpected Supabase redirect");
    return response;
  };
  const expired = () => reply({ error: "请重新登录" }, 401, session());
  try {
    if (action === "logout" && method === "POST") {
      if (token)
        await call("/auth/v1/logout?scope=local", "POST").catch(() => {});
      return reply({ ok: true }, 200, session());
    }
    const login = action === "login" && method === "POST";
    let age = 0;
    if (login) {
      const { email, password } = body;
      if (!validText(email, 254) || !validText(password, 512))
        return fail(400, "请填写邮箱及密码");
      token = null;
      const auth = await call("/auth/v1/token?grant_type=password", "POST", {
        email,
        password,
      });
      if (auth.status === 429) return fail(429, "登录次数过多，请稍后再试");
      if (!auth.ok) return fail(401, "账号或密码有误，或账号未启用");
      const result = await auth.json();
      token = result.access_token;
      age = Math.min(result.expires_in || 3600, 3600);
    }
    if (!token) return expired();
    const me = await call("/rest/v1/lora_admins?select=user_id&limit=1");
    if (me.status === 401) return expired();
    if (!me.ok) return fail(503, "请检查管理员表及权限配置");
    if (!(await me.json()).length)
      return reply({ error: "此账号没有管理员权限" }, 403, session());
    if (login) return reply({ ok: true }, 200, session(token, age));
    if (action !== "products") return fail(404, "找不到接口");
    const table = "/rest/v1/lora_products";
    if (method === "GET") {
      const res = await call(table + "?select=*&order=position.asc,id.asc");
      return res.ok ? reply(await res.json()) : fail(503, "商品加载失败");
    }
    if (!["POST", "PATCH"].includes(method)) return fail(405, "操作不支持");
    const row = fields(body);
    if (
      !row ||
      !validText(body.id, 63) ||
      !/^[a-z0-9][a-z0-9-]*$/.test(body.id)
    )
      return fail(400, "请检查商品资料、图片地址、价格和库存");
    let query = "";
    if (method === "PATCH") {
      if (!validInt(body.revision, 2147483647, 1))
        return fail(400, "版本号无效");
      query = "?id=eq." + body.id + "&revision=eq." + body.revision;
    } else {
      if (row.stock === null) return fail(400, "请填写初始库存");
      row.id = body.id;
    }
    const res = await call(table + query, method, row);
    if (res.status === 409) return fail(409, "商品网址或 SKU 已被使用");
    if (!res.ok) return fail(400, "保存失败，请检查资料与权限");
    const [updated] = await res.json();
    return updated ? reply(updated) : fail(409, "商品已被修改，请刷新后重试");
  } catch {
    return fail(503, "暂时无法连接数据库，请稍后再试");
  }
}
