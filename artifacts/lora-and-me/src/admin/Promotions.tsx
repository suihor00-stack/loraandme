import { useEffect, useState, type FormEvent } from "react";
import { Plus, Calculator, ChevronRight } from "lucide-react";
import { useLanguage } from "./language";
import type { RecordRow } from "./catalog";
import {
  call,
  explain,
  money,
  type Market,
  type Order,
} from "../orders/common";
import {
  zones,
  zoneName,
  countryFor,
  ShippingLines,
  type Quote,
  type Zone,
} from "../orders/shipping";
import "./promotions.css";

const request = (op: string, args: object = {}) =>
  call("promotions", { op, args });
const markets = ["MY", "SG"] as const;
const kinds = ["percent", "fixed", "delivery"] as const;
type Kind = (typeof kinds)[number];
type Amounts = Record<string, number>;
type Rule = {
  active: boolean;
  kind: Kind;
  zones: Zone[];
  exclude: string[];
  stack: boolean;
  start: string;
  end: string;
  percent: number;
  limit: number;
  perEmail: number;
  minMY: number;
  minSG: number;
  capMY: number;
  capSG: number;
  fixedMY: number;
  fixedSG: number;
};
type Promo = { code: string; revision: number; rule: Rule; used: number };
type Config = {
  promos: Promo[];
  costs: { revision: number; amounts: Amounts };
};
type Cost = { estimate: Amounts; actual: Amounts; revision: number };
const empty: Promo = {
  code: "",
  revision: 0,
  used: 0,
  rule: {
    active: false,
    kind: "percent",
    zones: [...zones],
    exclude: [],
    stack: true,
    start: "",
    end: "",
    percent: 0,
    limit: 0,
    perEmail: 0,
    minMY: 0,
    minSG: 0,
    capMY: 0,
    capSG: 0,
    fixedMY: 0,
    fixedSG: 0,
  },
};
function useLabels() {
  const en = useLanguage().lang === "en";
  const t = (zh: string, eg: string) => (en ? eg : zh);
  const zone = (z: Zone) =>
    en ? zoneName[z] : { WM: "西马", EM: "东马", SG: "新加坡" }[z];
  const kind = (k: Kind) =>
    en
      ? {
          percent: "Percentage",
          fixed: "Fixed amount",
          delivery: "Free delivery",
        }[k]
      : { percent: "百分比", fixed: "固定金额", delivery: "免邮" }[k];
  return { t, en, zone, kind };
}
const currency = (m: Market) => (m === "MY" ? "RM" : "S$");
function amount(raw: FormDataEntryValue | null, integer = false) {
  const value = String(raw ?? "").trim();
  if (!value) return 0;
  if (!(integer ? /^\d{1,8}$/ : /^\d{1,6}(\.\d{1,2})?$/).test(value))
    throw Error("invalid_cost");
  return Math.round(Number(value) * (integer ? 1 : 100));
}
const asAmounts = (data: FormData) => {
  const out: Amounts = {};
  for (const [k, v] of data) if (String(v).trim() !== "") out[k] = amount(v);
  return out;
};
function NumberField({
  name,
  label,
  value,
  unit = "",
  count = false,
  hint,
}: {
  name: string;
  label: string;
  value?: number;
  unit?: string;
  count?: boolean;
  hint?: string;
}) {
  return (
    <label>
      {label}
      <div className="prInput">
        {unit && <span>{unit}</span>}
        <input
          name={name}
          inputMode={count ? "numeric" : "decimal"}
          placeholder={hint ?? "—"}
          defaultValue={
            value == null ? "" : count ? value : (value / 100).toFixed(2)
          }
        />
      </div>
    </label>
  );
}
function variants(items: RecordRow[]) {
  return items.flatMap((p) =>
    p.variants?.length
      ? p.variants.map((v) => ({
          id: p.id + ":" + v.id,
          title: p.name + " · " + [v.color, v.size].filter(Boolean).join(" / "),
          sku: v.sku,
          MY: v.myr_cents,
          SG: v.sgd_cents,
        }))
      : [
          {
            id: p.id,
            title: p.name,
            sku: p.sku,
            MY: p.myr_cents,
            SG: p.sgd_cents,
          },
        ],
  );
}
const fields = ["goods", "packing", "delivery", "stripe"] as const;
function useNames() {
  const { t } = useLabels();
  return {
    goods: t("商品进货总成本", "Cost of goods"),
    packing: t("包装", "Packaging"),
    delivery: t("实际运费", "Courier"),
    stripe: t("Stripe 手续费", "Stripe fee"),
  };
}
function Margin({
  market,
  total,
  values,
  confirmed = false,
}: {
  market: Market;
  total: number;
  values: Amounts;
  confirmed?: boolean;
}) {
  const names = useNames(),
    { t } = useLabels();
  const missing = fields.filter((f) => values[f] == null);
  if (missing.length)
    return (
      <p className="prNotice">
        {t("暂无法计算，请补全", "Missing costs — ")}{" "}
        {missing.map((f) => names[f]).join(" · ")}
      </p>
    );
  const profit = total - fields.reduce((s, k) => s + values[k], 0);
  const rate = (profit * 100) / total;
  const low = profit <= 0 || rate < (values.warning ?? 0) / 100;
  return (
    <div className={"prResult " + (low ? "prWarn" : "")} role="status">
      <div>
        {confirmed
          ? t("订单贡献利润", "Order contribution")
          : t("预估订单利润", "Estimated contribution")}
        <strong>
          {money(market, profit)} · {rate.toFixed(1)}%
        </strong>
      </div>
      {low && (
        <b>
          {profit < 0
            ? t("预计亏损", "Loss")
            : profit === 0
              ? t("收支持平", "Break-even")
              : t("低于预警利润率", "Below margin threshold")}
        </b>
      )}
      <small>
        {t(
          "仅扣除以上四项成本，未含广告、人工和税费等。",
          "Excludes advertising, labour, tax and other overheads.",
        )}
      </small>
    </div>
  );
}

export function OrderProfit({ order: o }: { order: Order }) {
  const { t, en } = useLabels(),
    names = useNames();
  const [cost, set] = useState<Cost>(),
    [busy, work] = useState(false),
    [err, error] = useState(""),
    [saved, save] = useState(false);
  async function load(e?: FormEvent<HTMLFormElement>) {
    e?.preventDefault();
    work(true);
    error("");
    save(false);
    try {
      const args = e
        ? {
            orderId: o.id,
            revision: cost?.revision,
            amounts: asAmounts(new FormData(e.currentTarget)),
          }
        : { orderId: o.id };
      set(await request(e ? "actual" : "detail", args));
      save(!!e);
    } catch (ex) {
      error(explain(ex, en));
    } finally {
      work(false);
    }
  }
  useEffect(() => {
    void load();
  }, [o.id]);
  if (["cancelled", "expired"].includes(o.state)) return null;
  return (
    <details className="prArea prOrder" open>
      <summary>
        {t("成本与利润 · 仅管理员可见", "Costs & profit · Admin only")}
      </summary>
      {cost && (
        <>
          {o.state === "refunded" || o.state === "refunding" ? (
            <p className="prNotice">
              {t(
                "退款订单暂停计算利润，请核对不可退回的成本。",
                "Profit withheld for refunds. Reconcile unrecovered costs separately.",
              )}
            </p>
          ) : (
            <Margin
              total={o.total}
              market={o.market}
              values={{ ...cost.estimate, ...cost.actual }}
              confirmed={fields.every((k) => cost.actual[k] != null)}
            />
          )}
          <details>
            <summary>
              {t("核对或补录实际成本", "Review or enter actual costs")}
            </summary>
            <p>
              {t(
                "留空沿用下单时预估值。填写 0 表示该项没有成本。",
                "Blank uses the checkout estimate. Enter 0 for no cost.",
              )}
            </p>
            <form
              key={cost.revision}
              onSubmit={load}
              onChange={() => save(false)}
            >
              <div className="prPair">
                {fields.map((k) => (
                  <NumberField
                    key={k}
                    name={k}
                    unit={currency(o.market)}
                    label={names[k]}
                    value={cost.actual[k]}
                    hint={
                      cost.estimate[k] != null
                        ? (cost.estimate[k] / 100).toFixed(2)
                        : "—"
                    }
                  />
                ))}
              </div>
              <button className="lmPrimary" disabled={busy}>
                {t("保存实际成本", "Save actual costs")}
              </button>
              {saved && <span role="status"> {t("已保存", "Saved")}</span>}
            </form>
          </details>
        </>
      )}
      {err && (
        <p role="alert">
          {err} <button onClick={() => load()}>{t("刷新", "Reload")}</button>
        </p>
      )}
    </details>
  );
}

function CostForm({
  items,
  costs,
  onSave,
}: {
  items: RecordRow[];
  costs: Config["costs"];
  onSave: (op: string, args: object) => void;
}) {
  const { t, zone } = useLabels();
  const [err, error] = useState("");
  const field = (name: string, label: string, unit: string) => (
    <NumberField
      key={name}
      {...{ name, label, unit }}
      value={costs.amounts[name]}
    />
  );
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        try {
          error("");
          onSave("costs", {
            revision: costs.revision,
            amounts: asAmounts(new FormData(e.currentTarget)),
          });
        } catch {
          error(
            t(
              "金额最多两位小数，请检查。",
              "Use amounts with up to two decimals.",
            ),
          );
        }
      }}
    >
      <p className="prNotice">
        {t(
          "仅管理员可见。马币和新币分别填写，按订单币种计算。未知成本请留空，0 表示无成本。修改仅用于新订单及活动预测。",
          "Admin only. Enter each currency independently. Blank means unknown, 0 means no cost. Changes affect forecasts and new orders.",
        )}
      </p>
      <section className="prPanel">
        <h2>{t("每单费用", "Per-order costs")}</h2>
        <p>
          {t(
            "Stripe 手续费按含运费的实付金额 × 费率 + 固定费估算，可在订单里填实际费用。",
            "Stripe estimate uses the total with shipping × rate + fixed fee. Actual costs can be recorded on each order.",
          )}
        </p>
        {markets.map((m) => (
          <div key={m} className="prTriple">
            {field("pack" + m, t("包装", "Packaging"), currency(m))}
            {field("pct" + m, m + " Stripe " + t("费率", "rate"), "%")}
            {field("base" + m, t("固定手续费", "Fixed fee"), currency(m))}
          </div>
        ))}
        <h3>{t("付给快递公司的运费", "Courier costs")}</h3>
        <div className="prTriple">
          {zones.map((z) =>
            field("ship" + z, zone(z), currency(countryFor(z))),
          )}
        </div>
        <div className="prPair">
          {field(
            "warning",
            t("利润率低于此值时提醒", "Warn below margin"),
            "%",
          )}
          <p>
            {t(
              "未设置时，仅在亏损或无利润时提醒。提醒不会拦截付款。",
              "Blank flags losses and break-even only. Warnings do not block orders.",
            )}
          </p>
        </div>
      </section>
      <section className="prPanel">
        <h2>{t("每件商品进货成本", "Unit costs")}</h2>
        {variants(items).map((v) => (
          <div className="prSku" key={v.id}>
            <div>
              {v.title}
              <small>{v.sku}</small>
            </div>
            {markets.map((m) => field("unit" + m + ":" + v.id, m, currency(m)))}
          </div>
        ))}
      </section>
      {err && <p role="alert">{err}</p>}
      <button className="lmPrimary">{t("保存成本设置", "Save costs")}</button>
    </form>
  );
}

function Editor({
  items,
  promo,
  onSave,
  close,
}: {
  items: RecordRow[];
  promo: Promo;
  onSave: (op: string, args: object) => void;
  close: () => void;
}) {
  const { t, en, kind, zone } = useLabels(),
    names = useNames();
  const r = promo.rule,
    options = variants(items);
  const [type, pick] = useState<Kind>(r.kind),
    [area, setArea] = useState<Zone>("WM");
  const [err, error] = useState(""),
    [busy, work] = useState(false);
  const [estimate, show] = useState<{ quote: Quote; estimate: Amounts }>();
  const market = countryFor(area);
  const q = estimate?.quote;
  function read(form: HTMLFormElement) {
    const f = new FormData(form);
    const rule = {
      ...r,
      kind: type,
      start: String(f.get("start")),
      end: String(f.get("end")),
      active: f.has("active"),
      stack: f.has("stack"),
      zones: f.getAll("zones") as Zone[],
      exclude: f.getAll("exclude") as string[],
    };
    for (const k of [
      "limit",
      "perEmail",
      "minMY",
      "minSG",
      "capMY",
      "capSG",
      "fixedMY",
      "fixedSG",
      "percent",
    ] as const) {
      rule[k] = amount(f.get(k), k === "limit" || k === "perEmail");
    }
    return {
      code: String(f.get("code")).trim().toUpperCase(),
      revision: promo.revision,
      rule,
    };
  }
  async function forecast(form: HTMLFormElement) {
    error("");
    show(undefined);
    work(true);
    try {
      const f = new FormData(form);
      const lines = options
        .map((v) => ({
          id: v.id,
          price: v[market],
          qty: amount(f.get("qty:" + v.id), true),
        }))
        .filter((l) => l.qty > 0);
      if (!lines.length || lines.some((x) => x.qty > 99))
        throw Error("invalid_cart");
      show(await request("forecast", { ...read(form), zone: area, lines }));
    } catch (e) {
      error(explain(e, en));
    } finally {
      work(false);
    }
  }
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        error("");
        try {
          onSave("save", read(e.currentTarget));
        } catch (ex) {
          error(explain(ex, en));
        }
      }}
      onChange={() => {
        show(undefined);
        error("");
      }}
    >
      <fieldset className="prEditor" disabled={busy}>
        <section className="prPanel">
          <div className="prBar">
            <h2>
              {promo.revision ? promo.code : t("新建优惠码", "New promo code")}
            </h2>
            <button type="button" onClick={close}>
              {t("返回列表", "Back to list")}
            </button>
          </div>
          <div className="prPair">
            <label>
              {t(
                "优惠码（2–32 位英文、数字、_ 或 -）",
                "Code (2–32 letters, numbers, _ or -)",
              )}
              <input
                readOnly={!!promo.revision}
                required
                name="code"
                defaultValue={promo.code}
                maxLength={32}
                placeholder="WELCOME10"
              />
            </label>
            <label>
              {t("优惠类型", "Offer type")}
              <select
                value={type}
                onChange={(e) => pick(e.target.value as Kind)}
              >
                {kinds.map((k) => (
                  <option key={k} value={k}>
                    {kind(k)}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="prChecks">
            <label>
              <input type="checkbox" name="active" defaultChecked={r.active} />
              {t("启用此优惠码", "Active")}
            </label>
            {type !== "delivery" && (
              <label>
                <input type="checkbox" name="stack" defaultChecked={r.stack} />
                {t("允许折后满额免邮", "Allow free delivery after discount")}
              </label>
            )}
          </div>
          {type === "percent" && (
            <NumberField
              name="percent"
              unit="%"
              label={t("折扣比例（填 10 表示减 10%）", "Percentage off")}
              value={r.percent || undefined}
            />
          )}
          <div className="prChecks">
            {zones.map((z) => (
              <label key={z}>
                <input
                  type="checkbox"
                  name="zones"
                  value={z}
                  defaultChecked={r.zones.includes(z)}
                />
                {zone(z)}
              </label>
            ))}
          </div>
          <p>
            {t(
              "最低消费按可优惠商品的折前金额判断。门槛、上限、次数留空或填 0 表示不限。",
              "Minimum spend counts eligible items before discounts. Blank or 0 means no minimum, cap or usage limit.",
            )}
          </p>
          {markets.map((m) => (
            <div key={m} className="prPair">
              <NumberField
                name={"min" + m}
                label={t("最低消费", "Minimum spend")}
                unit={currency(m)}
                value={r[m === "MY" ? "minMY" : "minSG"] || undefined}
              />
              {type === "percent" && (
                <NumberField
                  name={"cap" + m}
                  label={t("最高折扣金额", "Maximum discount")}
                  unit={currency(m)}
                  value={r[m === "MY" ? "capMY" : "capSG"] || undefined}
                />
              )}
              {type === "fixed" && (
                <NumberField
                  name={"fixed" + m}
                  label={t("固定减免", "Amount off")}
                  unit={currency(m)}
                  value={r[m === "MY" ? "fixedMY" : "fixedSG"] || undefined}
                />
              )}
            </div>
          ))}
          <div className="prPair">
            <NumberField
              count
              name="limit"
              label={t("总使用次数", "Total uses")}
              value={r.limit || undefined}
            />
            <NumberField
              count
              name="perEmail"
              label={t("每个邮箱可用次数", "Uses per email")}
              value={r.perEmail || undefined}
            />
          </div>
          <div className="prPair">
            {(["start", "end"] as const).map((k) => (
              <label key={k}>
                {k === "start"
                  ? t("开始日期", "Starts")
                  : t("截止日期（含当天）", "Ends (inclusive)")}{" "}
                · UTC+8
                <input type="date" name={k} defaultValue={r[k]} />
              </label>
            ))}
          </div>
          <details>
            <summary>{t("排除商品", "Exclude products")}</summary>
            <p>
              {t(
                "免邮码遇到任何被排除的商品时整单不可用。",
                "Free delivery codes cannot be used if any excluded product is present.",
              )}
            </p>
            <div className="prChecks">
              {items.map((p) => (
                <label key={p.id}>
                  <input
                    type="checkbox"
                    name="exclude"
                    value={p.id}
                    defaultChecked={r.exclude.includes(p.id)}
                  />
                  {p.name}
                </label>
              ))}
            </div>
          </details>
        </section>
        <section className="prPanel">
          <h2>{t("活动利润预测", "Campaign forecast")}</h2>
          <p>
            {t(
              "选地区和数量，按当前售价模拟。草稿也可预测，忽略启用状态、日期、库存及次数。",
              "Preview current prices, including drafts. Ignores activation, dates, stock and usage limits.",
            )}
          </p>
          <label>
            {t("配送地区", "Destination")}
            <select
              value={area}
              onChange={(e) => setArea(e.target.value as Zone)}
            >
              {zones.map((z) => (
                <option key={z} value={z}>
                  {zone(z)}
                </option>
              ))}
            </select>
          </label>
          <div className="prBasket">
            {options.map((v) => (
              <label key={v.id}>
                <span>
                  {v.title}
                  <small>{money(market, v[market])}</small>
                </span>
                <input
                  aria-label={v.sku + " " + t("数量", "quantity")}
                  name={"qty:" + v.id}
                  inputMode="numeric"
                  placeholder="0"
                  maxLength={2}
                />
              </label>
            ))}
          </div>
          <button
            type="button"
            className="prCalc"
            onClick={(e) => forecast(e.currentTarget.form!)}
          >
            <Calculator size={16} />
            {t("计算预计利润", "Estimate profit")}
          </button>
          {estimate && q && (
            <div className="prForecast">
              <ShippingLines quote={q} en={en} />
              <div>
                <b>{t("顾客实付", "Total")}</b>
                <b>{money(market, q.subtotal - (q.discount ?? 0) + q.fee)}</b>
              </div>
              {fields.map((k) => (
                <div key={k}>
                  {names[k]}
                  <span>
                    {estimate.estimate[k] == null
                      ? "—"
                      : money(market, estimate.estimate[k])}
                  </span>
                </div>
              ))}
              <Margin
                market={market}
                total={q.subtotal - (q.discount ?? 0) + q.fee}
                values={estimate.estimate}
              />
            </div>
          )}
        </section>
        {err && <p role="alert">{err}</p>}
        <div className="prBar">
          <button type="button" onClick={close}>
            {t("取消", "Cancel")}
          </button>
          <button className="lmPrimary">{t("保存优惠码", "Save code")}</button>
        </div>
      </fieldset>
    </form>
  );
}

export default function Promotions({
  items,
  costs,
}: {
  items: RecordRow[];
  costs: boolean;
}) {
  const { t, en, zone, kind } = useLabels();
  const [config, set] = useState<Config>(),
    [edit, select] = useState<Promo>();
  const [err, error] = useState(""),
    [busy, work] = useState(false),
    [saved, save] = useState(false);
  async function load(op = "config", args: object = {}) {
    error("");
    save(false);
    work(true);
    try {
      set(await request(op, args));
      save(op !== "config");
      select(undefined);
      window.scrollTo(0, 0);
    } catch (e) {
      error(explain(e, en));
    } finally {
      work(false);
    }
  }
  useEffect(() => {
    void load();
  }, []);
  const start = (p?: Promo) => {
    select(p);
    error("");
    save(false);
    window.scrollTo(0, 0);
  };
  return (
    <section className="prArea">
      <div className="lmTitle">
        <div>
          <p className="lmOver">STORE PREVIEW</p>
          <h1>{costs ? t("成本设置", "Costs") : t("优惠码", "Promo codes")}</h1>
        </div>
        {!costs && config && !edit && (
          <button className="lmPrimary" onClick={() => start(empty)}>
            <Plus size={16} />
            {t("新建优惠码", "New code")}
          </button>
        )}
      </div>
      {saved && (
        <p className="prNotice" role="status">
          {t("已保存到预览商店。", "Saved to preview.")}
        </p>
      )}
      {busy && <p role="status">{t("处理中…", "Working…")}</p>}
      {config && (
        <fieldset className="prEditor" disabled={busy}>
          {costs ? (
            <CostForm
              key={config.costs.revision}
              costs={config.costs}
              items={items}
              onSave={load}
            />
          ) : edit ? (
            <Editor
              promo={edit}
              items={items}
              close={() => start()}
              onSave={load}
            />
          ) : (
            <>
              <p className="prNotice">
                {t(
                  "每单限用一个优惠码。点击已有优惠码可修改、停用或预测利润。待付订单预占次数，取消或过期后释放，已退款订单仍计次。",
                  "One code per order. Select a code to edit, deactivate or forecast. Pending orders reserve uses. Cancellations and expirations release them. Refunds still count.",
                )}
              </p>
              <section className="prPanel">
                {config.promos.length ? (
                  config.promos.map((p) => (
                    <button
                      className="prRow"
                      key={p.code}
                      onClick={() => start(p)}
                    >
                      <div>
                        <strong>{p.code}</strong>
                        <small>{p.rule.zones.map(zone).join(" · ")}</small>
                      </div>
                      <div>
                        {kind(p.rule.kind)}
                        {p.rule.kind === "percent"
                          ? " · " + p.rule.percent / 100 + "%"
                          : ""}
                        <small>
                          {t("已使用", "Used")} {p.used} / {p.rule.limit || "∞"}
                        </small>
                      </div>
                      <span>
                        {p.rule.active
                          ? t("已启用", "Enabled")
                          : t("已停用", "Off")}
                      </span>
                      <ChevronRight size={16} />
                    </button>
                  ))
                ) : (
                  <>
                    <h2>{t("还没有优惠码", "No codes yet")}</h2>
                    <p>
                      {t(
                        "先填成本，再新建优惠码，试算一次折后利润。新建的优惠码默认不启用。",
                        "Set costs first, then create a code to estimate the margin. New codes start inactive.",
                      )}
                    </p>
                  </>
                )}
              </section>
            </>
          )}
        </fieldset>
      )}
      {err && (
        <p role="alert">
          {err}{" "}
          <button onClick={() => load()}>{t("重新加载", "Reload")}</button>
        </p>
      )}
    </section>
  );
}
