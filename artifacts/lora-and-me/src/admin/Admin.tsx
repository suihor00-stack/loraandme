import Promotions from "./Promotions";
import Shipping from "./Shipping";
import Orders from "./Orders";
import { orderPreview } from "../orders/common";
import { useLanguage, LanguageButton } from "./language";
import { Variants, readVariants, type Draft } from "./Variants";
import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  ArrowUpRight,
  Plus,
  Search,
  ChevronRight,
  LogOut,
  X,
  RefreshCw,
  Check,
  LockKeyhole,
  ArrowRight,
  PackageOpen,
} from "lucide-react";
import type { RecordRow } from "./catalog";
import "./admin.css";
import { Photos, uploadPhotos, type Photo } from "./Photos";

const categories = {
  necklaces: "项链",
  earrings: "耳饰",
  rings: "戒指",
  bracelets: "手链",
};
const tags = {
  everyday: "日常",
  "date-night": "约会",
  "work-days": "通勤",
  gift: "礼物",
};
const qualities = {
  hypoallergenic: "低敏",
  waterResistant: "防水",
  tarnishResistant: "抗氧化",
};
const empty: RecordRow = {
  id: "",
  sku: "",
  revision: 0,
  name: "",
  category: "necklaces",
  image: "",
  note: "",
  stock: 0,
  myr_cents: 0,
  sgd_cents: 0,
  published: false,
  featured: false,
  moods: [],
  specs: {
    size: "",
    material: "",
    hypoallergenic: false,
    waterResistant: false,
    tarnishResistant: false,
  },
};
const visible = (p: RecordRow) => p.published && p.stock !== 0;
const money = (n: number) => (n / 100).toFixed(2);
const status = (p: RecordRow) =>
  !p.published ? "已下架" : p.stock === 0 ? "售罄" : "上架中";
const tabs = [
  { label: "全部商品", match: () => true },
  { label: "上架中", match: visible },
  { label: "待盘点", match: (p: RecordRow) => p.stock === null },
  {
    label: "低库存",
    match: (p: RecordRow) =>
      p.variants?.length
        ? p.variants.some((v) => v.stock <= 5)
        : p.stock !== null && p.stock <= 5,
  },
  { label: "已下架", match: (p: RecordRow) => !p.published },
];
type Client = (action: string, method?: string, data?: unknown) => Promise<any>;
class LoginRequired extends Error {}
const api: Client = async (action, method = "GET", data) => {
  const r = await fetch("/api/admin/" + action, {
    method,
    cache: "no-store",
    headers: { "Content-Type": "application/json" },
    body: data ? JSON.stringify(data) : undefined,
    signal: AbortSignal.timeout(18000),
  });
  if (!r.headers.get("content-type")?.includes("application/json"))
    throw Error("未连接 Pages Functions");
  const out = await r.json();
  if (action === "products" && (r.status === 401 || r.status === 403))
    throw new LoginRequired(out.error);
  if (!r.ok) throw Error(out.error || "连接失败");
  return out;
};
const message = (e: unknown) => (e instanceof Error ? e.message : "请稍后重试");
export default function Admin({
  client = api,
  demo = false,
}: {
  client?: Client;
  demo?: boolean;
}) {
  const { lang, tr } = useLanguage();
  const [items, setItems] = useState<RecordRow[] | null>(null),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(true);
  const [editing, edit] = useState<RecordRow | null>(null),
    [q, search] = useState(""),
    [tab, setTab] = useState(0),
    [category, setCategory] = useState("");
  const [section, setSection] = useState(
    orderPreview && !demo ? location.hash : "",
  );
  const [toast, setToast] = useState("");
  function reset() {
    setSection("");
    setItems(null);
    edit(null);
    search("");
    setTab(0);
    setCategory("");
    setToast("");
  }
  async function refresh(login?: FormData) {
    setBusy(true);
    setError("");
    try {
      if (login) {
        await client("login", "POST", Object.fromEntries(login));
        if (orderPreview && !demo) setSection(location.hash);
      }
      setItems(await client("products"));
    } catch (e) {
      if (e instanceof LoginRequired) reset();
      if (!(e instanceof LoginRequired && e.message === "请重新登录" && !items))
        setError(message(e));
    } finally {
      setBusy(false);
    }
  }
  useEffect(() => {
    document.title = tr("商品管理") + " · Lora & Me";
  }, [tr]);
  useEffect(() => {
    void refresh();
  }, []);
  useEffect(() => {
    if (toast) {
      const t = setTimeout(() => setToast(""), 3200);
      return () => clearTimeout(t);
    }
    return undefined;
  }, [toast]);
  async function logout() {
    setBusy(true);
    setError("");
    try {
      await client("logout", "POST", {});
      reset();
    } catch {
      setError("登出失败，请重试");
    } finally {
      setBusy(false);
    }
  }
  async function save(row: RecordRow) {
    try {
      const updated: RecordRow = await client(
        "products",
        row.revision ? "PATCH" : "POST",
        row,
      );
      setItems((prev) =>
        row.revision
          ? prev!.map((r) => (r.id === row.id ? updated : r))
          : [updated, ...prev!],
      );
      edit(null);
      setToast(updated.name + " " + tr("已保存"));
      setError("");
      if (!row.revision) {
        setTab(0);
        search("");
        setCategory("");
      }
    } catch (e) {
      if (e instanceof LoginRequired) {
        reset();
        setError(e.message);
      } else throw e;
    }
  }
  const logo = (
    <img
      src="/brand/logo-stacked-wine.svg"
      alt="Lora & Me"
      className="lmLogo"
    />
  );
  if (!items)
    return (
      <main lang={lang} className="lmAdmin lmLogin">
        <div className="lmPhoto" />
        <section>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void refresh(new FormData(e.currentTarget));
            }}
          >
            <div className="lmVariantHead">
              {logo}
              <LanguageButton />
            </div>
            <p className="lmOver">STORE ADMIN</p>
            <h1>{tr("管理员登录")}</h1>
            <label>
              {tr("邮箱")}
              <input
                name="email"
                type="email"
                required
                autoComplete="username"
              />
            </label>
            <label>
              {tr("密码")}
              <input
                name="password"
                type="password"
                required
                autoComplete="current-password"
              />
            </label>
            {error && <p role="alert">{tr(error)}</p>}
            <button className="lmPrimary" disabled={busy}>
              {busy ? tr("正在连接…") : tr("登录后台")} <ArrowRight size={17} />
            </button>
            <small>
              <LockKeyhole size={14} /> {tr("仅限已授权的店铺管理员")}
            </small>
          </form>
        </section>
      </main>
    );
  const rows = items.filter(
    (p) =>
      tabs[tab].match(p) &&
      (!category || category === p.category) &&
      [
        p.name,
        p.id,
        p.sku,
        categories[p.category],
        tr(categories[p.category]),
        ...(p.variants ?? []).flatMap((v) => [v.sku, v.color, v.size]),
      ]
        .join(" ")
        .toLowerCase()
        .includes(q.trim().toLowerCase()),
  );
  return (
    <div lang={lang} className="lmAdmin">
      <header>
        <div className="lmWrap">
          {logo}
          <span className="lmOver">STORE ADMIN</span>
          <div className="lmRight">
            <LanguageButton />
            {demo ? (
              <span>{tr("离线体验 · 刷新后重置")}</span>
            ) : (
              <>
                <a href="/shop" target="_blank" rel="noreferrer">
                  {tr("查看店铺")} <ArrowUpRight size={15} />
                </a>
                <button onClick={logout} disabled={busy}>
                  <LogOut size={16} />
                  {tr("退出")}
                </button>
              </>
            )}
          </div>
        </div>
      </header>
      <main className="lmWrap">
        {orderPreview && !demo && (
          <nav className="lmSections">
            <button
              aria-pressed={
                !["#orders", "#shipping", "#promos", "#costs"].includes(section)
              }
              onClick={() => {
                setSection("");
                history.replaceState(null, "", location.pathname);
              }}
            >
              {tr("商品管理")}
            </button>
            <button
              aria-pressed={section === "#orders"}
              onClick={() => {
                setSection("#orders");
                history.replaceState(null, "", "#orders");
              }}
            >
              {lang === "zh" ? "订单与报表" : "Orders & reports"}
            </button>
            <button
              aria-pressed={section === "#shipping"}
              onClick={() => {
                setSection("#shipping");
                history.replaceState(null, "", "#shipping");
              }}
            >
              {lang === "zh" ? "运费设置" : "Shipping"}
            </button>
            {["#promos", "#costs"].map((hash) => (
              <button
                key={hash}
                aria-pressed={section === hash}
                onClick={() => {
                  setSection(hash);
                  history.replaceState(null, "", hash);
                }}
              >
                {hash === "#costs"
                  ? lang === "zh"
                    ? "成本设置"
                    : "Costs"
                  : lang === "zh"
                    ? "优惠码"
                    : "Promo codes"}
              </button>
            ))}
          </nav>
        )}
        {section === "#promos" || section === "#costs" ? (
          <Promotions
            key={section}
            costs={section === "#costs"}
            items={items ?? []}
          />
        ) : section === "#shipping" ? (
          <Shipping />
        ) : section === "#orders" ? (
          <Orders />
        ) : (
          <>
            <div className="lmTitle">
              <div>
                <p className="lmOver">COLLECTION</p>
                <h1>{tr("商品管理")}</h1>
              </div>
              <button
                className="lmPrimary"
                disabled={busy}
                onClick={() => edit(empty)}
              >
                <Plus size={18} />
                {tr("新增商品")}
              </button>
            </div>
            <section className="lmStats">
              {tabs.map((t, i) => (
                <button
                  key={t.label}
                  aria-pressed={i === tab}
                  onClick={() => setTab(i)}
                >
                  <span>{tr(t.label)}</span>
                  <b>{items.filter(t.match).length}</b>
                </button>
              ))}
            </section>
            <div className="lmTools">
              <div className="lmSearch">
                <Search size={18} />
                <input
                  aria-label={tr("搜索商品")}
                  value={q}
                  onChange={(e) => search(e.target.value)}
                  placeholder={tr("搜索名称或 SKU")}
                />
              </div>
              <select
                aria-label={tr("筛选分类")}
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <option value="">{tr("全部分类")}</option>
                {Object.entries(categories).map(([k, v]) => (
                  <option value={k} key={k}>
                    {tr(v)}
                  </option>
                ))}
              </select>
              <button
                disabled={busy}
                onClick={() => refresh()}
                aria-label={tr("刷新商品")}
              >
                <RefreshCw size={17} />
              </button>
            </div>
            {error && <p role="alert">{tr(error)}</p>}
            <section className="lmList">
              <div className="lmGrid lmHead">
                <span>
                  {tr("商品 ·")} {rows.length}
                </span>
                <span>{tr("分类")}</span>
                <span>{tr("马来西亚")}</span>
                <span>{tr("新加坡")}</span>
                <span>{tr("库存")}</span>
                <span>{tr("状态")}</span>
              </div>
              {rows.map((p) => (
                <button
                  disabled={busy}
                  className="lmGrid lmRow"
                  key={p.id}
                  onClick={() => edit(p)}
                >
                  <span className="lmProduct">
                    <img src={p.image} alt="" />
                    <span>
                      {p.name}
                      <small>
                        {p.sku}
                        {!!p.variants?.length &&
                          " · " + tr("规格") + " × " + p.variants.length}
                      </small>
                    </span>
                  </span>
                  <span className="lmCat">{tr(categories[p.category])}</span>
                  <span>
                    {!!p.variants?.length && tr("起价 ")}RM {money(p.myr_cents)}
                  </span>
                  <span>
                    {!!p.variants?.length && tr("起价 ")}S$ {money(p.sgd_cents)}
                  </span>
                  <span className="lmQty">
                    {p.stock === null ? tr("待盘点") : p.stock}
                  </span>
                  <span className={"lmBadge " + (visible(p) ? "isLive" : "")}>
                    {tr(status(p))}
                  </span>
                  <ChevronRight size={16} />
                </button>
              ))}
              {!rows.length && (
                <div className="lmEmpty">
                  <PackageOpen />
                  <p>{tr("没有符合条件的商品")}</p>
                  <button
                    onClick={() => {
                      setTab(0);
                      search("");
                      setCategory("");
                    }}
                  >
                    {tr("清除筛选")}
                  </button>
                </div>
              )}
            </section>
            <p className="lmFoot">
              {tr(
                "单品或任一规格剩余 0 至 5 件计为低库存。待盘点表示库存未知，库存合计为 0 时商品会自动隐藏。",
              )}
            </p>
          </>
        )}
      </main>
      {toast && (
        <div className="lmToast" role="status">
          <Check size={16} />
          {toast}
        </div>
      )}
      {editing && (
        <Editor
          demo={demo}
          allowNewVariants={!items.length || items[0].variants !== undefined}
          row={editing}
          close={() => edit(null)}
          save={save}
        />
      )}
    </div>
  );
}
function Editor({
  demo,
  allowNewVariants,
  row: p,
  close,
  save,
}: {
  demo: boolean;
  allowNewVariants: boolean;
  row: RecordRow;
  close: () => void;
  save: (r: RecordRow) => Promise<void>;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [progress, setProgress] = useState("");
  const [photos, setPhotos] = useState<Photo[]>(() =>
    [p.image, ...(p.specs.gallery ?? [])]
      .filter(Boolean)
      .map((src) => ({ src })),
  );
  const { tr } = useLanguage();
  const [drafts, setDrafts] = useState<Draft[]>(() =>
    (p.variants ?? []).map((v) => ({ ...v, src: photos[v.photo]?.src })),
  );
  const [changed, markChanged] = useState(false);
  const [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  useEffect(() => {
    const el = ref.current!;
    el.showModal();
    return () => el.close();
  }, []);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const data = new FormData(e.currentTarget);
    const str = (key: string) => String(data.get(key) || "").trim();
    const cents = (key: string) => Math.round(Number(str(key)) * 100);
    const sku = str("sku").toUpperCase();
    try {
      if (!photos.length) throw Error("请至少添加一张商品照片");
      const variants = readVariants(drafts, photos, data, sku);
      const available = variants.filter((v) => v.stock > 0);
      const priced = available.length ? available : variants;
      const [image, ...gallery] = demo
        ? photos.map((photo) =>
            photo.file ? URL.createObjectURL(photo.file) : photo.src,
          )
        : await uploadPhotos(photos, setProgress);
      setProgress("");
      await save({
        id: p.id || str("id"),
        revision: p.revision,
        sku,
        name: str("name"),
        image,
        note: str("note"),
        ...(variants.length || p.variants?.length ? { variants } : {}),
        stock: variants.length
          ? variants.reduce((n, v) => n + v.stock, 0)
          : str("stock") === ""
            ? null
            : Number(str("stock")),
        myr_cents: variants.length
          ? Math.min(...priced.map((v) => v.myr_cents))
          : cents("myr"),
        sgd_cents: variants.length
          ? Math.min(...priced.map((v) => v.sgd_cents))
          : cents("sgd"),
        featured: data.has("featured"),
        published: data.has("published"),
        category: str("category") as RecordRow["category"],
        moods: data.getAll("moods") as RecordRow["moods"],
        specs: {
          ...(changed || p.specs.gallery ? { gallery } : {}),
          size: str("size"),
          material: str("material"),
          hypoallergenic: data.has("hypoallergenic"),
          tarnishResistant: data.has("tarnishResistant"),
          waterResistant: data.has("waterResistant"),
        },
      });
    } catch (e) {
      setError(message(e));
      setBusy(false);
    }
  }
  return (
    <dialog
      ref={ref}
      aria-label={tr("商品资料")}
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) close();
      }}
    >
      <form onSubmit={submit}>
        <div className="lmBar">
          <h2>{p.id ? tr("编辑商品") : tr("新增商品")}</h2>
          <LanguageButton />
          <button
            aria-label={tr("关闭")}
            type="button"
            disabled={busy}
            onClick={close}
          >
            <X size={21} />
          </button>
        </div>
        <fieldset disabled={busy}>
          <label>
            {tr("商品名称")}
            <input required maxLength={120} name="name" defaultValue={p.name} />
          </label>
          {!p.id && (
            <label>
              {tr("网址代号（英文小写、数字和短横线）")}
              <input
                required
                maxLength={63}
                pattern="[a-z0-9][a-z0-9\-]*"
                placeholder="gold-heart"
                name="id"
              />
            </label>
          )}
          <div className="lmPair">
            <label>
              SKU
              <input
                required
                maxLength={48}
                name="sku"
                pattern="[A-Za-z0-9][A-Za-z0-9_\-]*"
                defaultValue={p.sku}
              />
            </label>
            <label>
              {tr("分类")}
              <select name="category" defaultValue={p.category}>
                {Object.entries(categories).map(([k, v]) => (
                  <option key={k} value={k}>
                    {tr(v)}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="lmSingle" hidden={!!drafts.length}>
            <div className="lmPair">
              {(["myr", "sgd"] as const).map((k) => (
                <label key={k}>
                  {k === "myr" ? tr("马来西亚 · RM") : tr("新加坡 · S$")}
                  <input
                    name={k}
                    disabled={!!drafts.length}
                    type="number"
                    min=".01"
                    max="999999.99"
                    step=".01"
                    required
                    defaultValue={
                      p.id
                        ? money(p[(k + "_cents") as "myr_cents" | "sgd_cents"])
                        : ""
                    }
                  />
                </label>
              ))}
            </div>
            <label>
              {tr("库存数量")}
              <input
                name="stock"
                disabled={!!drafts.length}
                placeholder={tr("待盘点")}
                required={p.stock !== null}
                type="number"
                min="0"
                max="1000000"
                defaultValue={p.stock ?? ""}
              />
            </label>
          </div>
          <div className="lmChecks">
            <label>
              <input
                type="checkbox"
                name="published"
                defaultChecked={p.published}
              />
              {tr("上架")}
            </label>
            <label>
              <input
                name="featured"
                type="checkbox"
                defaultChecked={p.featured}
              />
              {tr("首页推荐")}
            </label>
          </div>
          <small>
            {tr("库存为 0 时自动隐藏，补货后已勾选上架的商品会恢复展示。")}
          </small>
          <Photos
            demo={demo}
            photos={photos}
            setPhotos={(next) => {
              markChanged(true);
              setPhotos(next);
            }}
          />
          {demo || p.variants !== undefined || (!p.id && allowNewVariants) ? (
            <Variants drafts={drafts} change={setDrafts} photos={photos} />
          ) : (
            <small>{tr("请先执行 003_variants.sql，再刷新后台")}</small>
          )}
          <label>
            {tr("商品介绍")}
            <textarea
              name="note"
              maxLength={1500}
              rows={3}
              defaultValue={p.note}
            />
          </label>
          <label>
            {tr("材质")}
            <input
              required
              name="material"
              maxLength={300}
              defaultValue={p.specs.material}
            />
          </label>
          <label>
            {drafts.length ? tr("尺寸说明") : tr("尺寸")}
            <input
              required
              name="size"
              maxLength={200}
              defaultValue={p.specs.size}
            />
          </label>
          <div className="lmChecks">
            {Object.entries(qualities).map(([k, v]) => (
              <label key={k}>
                <input
                  type="checkbox"
                  name={k}
                  defaultChecked={!!p.specs[k as keyof typeof qualities]}
                />
                {tr(v)}
              </label>
            ))}
          </div>
          <div className="lmChecks">
            {Object.entries(tags).map(([k, v]) => (
              <label key={k}>
                <input
                  type="checkbox"
                  name="moods"
                  value={k}
                  defaultChecked={p.moods.includes(k as keyof typeof tags)}
                />
                {tr(v)}
              </label>
            ))}
          </div>
        </fieldset>
        {error && <p role="alert">{tr(error)}</p>}
        <div className="lmBar">
          <button type="button" disabled={busy} onClick={close}>
            {tr("取消")}
          </button>
          <button className="lmPrimary" disabled={busy}>
            {busy ? tr(progress) || tr("保存中…") : tr("保存商品")}
          </button>
        </div>
      </form>
    </dialog>
  );
}
