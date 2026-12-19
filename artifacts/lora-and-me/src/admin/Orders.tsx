import { OrderProfit } from "./Promotions";
import { ShippingLines } from "../orders/shipping";
import { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  ChevronRight,
  RefreshCw,
  PackageOpen,
  X,
} from "lucide-react";
import { useLanguage, LanguageButton } from "./language";
import {
  call,
  explain,
  money,
  numberOf,
  when,
  states,
  type Mode,
  type Order,
} from "../orders/common";
import "./orders.css";

export default function Orders() {
  const { lang } = useLanguage();
  const en = lang === "en",
    t = (zh: string, english: string) => (en ? english : zh);
  const [orders, update] = useState<Order[]>([]),
    [mode, setMode] = useState<Mode>(),
    [busy, work] = useState(false),
    [err, warn] = useState("");
  const [selected, open] = useState(""),
    [search, query] = useState(""),
    [filter, choose] = useState(""),
    [period, range] = useState("0");
  const [confirming, confirm] = useState("");
  const modal = useRef<HTMLDialogElement>(null);
  const o = orders.find((x) => x.id === selected);
  const state = (value: Order["state"]) => states[value][en ? 1 : 0];
  const sources = {
    simulation: t("模拟付款", "Simulation"),
    stripe_test: t("Stripe 测试", "Stripe test"),
    incomplete: t("配置未完成", "Setup incomplete"),
  };
  function close() {
    open("");
    confirm("");
    warn("");
  }
  async function load(action?: string, details?: object) {
    work(true);
    warn("");
    confirm("");
    try {
      if (action) await call(action, { id: selected, ...details });
      const data = await call("list");
      update(data.orders);
      setMode(data.mode);
    } catch (e) {
      warn(e instanceof Error ? e.message : "network");
    } finally {
      work(false);
    }
  }
  useEffect(() => {
    void load();
  }, []);
  useEffect(() => {
    if (selected) modal.current?.showModal();
  }, [selected]);
  const from =
    Number(period) === 0 ? 0 : Date.now() - Number(period) * 86400000;
  const rows = orders.filter(
    (x) =>
      (!filter || x.state === filter) &&
      [
        numberOf(x),
        x.id,
        x.customer.name,
        x.customer.email,
        x.shipping?.code,
        x.tracking,
        ...x.items.map((i) => i.sku),
      ]
        .join(" ")
        .toLowerCase()
        .includes(search.trim().toLowerCase()),
  );
  const alert = err && <p role="alert">{explain(Error(err), en)}</p>;
  const refundText = t("全额退款", "Full refund");
  const cancelText = t("取消未付订单", "Cancel unpaid order");
  return (
    <section className="lmOrders">
      <div className="lmTitle">
        <div>
          <p className="lmOver">STORE PREVIEW</p>
          <h1>{t("订单与报表", "Orders & reports")}</h1>
        </div>
        <a className="loTest" href="/shop" target="_blank" rel="noreferrer">
          {t("测试下单", "Test checkout")} <ArrowUpRight size={15} />
        </a>
      </div>
      <p className="loHint">
        {mode && sources[mode]} ·{" "}
        {t(
          "仅供测试，不会扣款。马新共用测试库存，商品实际库存保持不变。",
          "Test only. No real charges. MY and SG share test stock. Product counts stay unchanged.",
        )}
      </p>
      <div className="loHeading">
        <h2>{t("测试销售额", "Test sales")}</h2>
        <select
          aria-label={t("报表时段", "Report period")}
          value={period}
          onChange={(e) => range(e.target.value)}
        >
          <option value="0">{t("全部时间", "All time")}</option>
          <option value="7">{t("过去 7 天", "Last 7 days")}</option>
          <option value="30">{t("过去 30 天", "Last 30 days")}</option>
        </select>
      </div>
      <div className="loReports">
        {(["MY", "SG"] as const).map((m) => {
          const group = orders.filter((x) => x.market === m);
          const paid = group.filter(
            (x) => x.paid_at && Date.parse(x.paid_at) >= from,
          );
          const sum = paid.reduce((a, x) => a + x.total, 0),
            refunded = group
              .filter((x) => x.refunded_at && Date.parse(x.refunded_at) >= from)
              .reduce((a, x) => a + x.total, 0);
          return (
            <article key={m}>
              <div className="loHeading">
                <span>
                  {m === "MY"
                    ? t("马来西亚", "Malaysia")
                    : t("新加坡", "Singapore")}{" "}
                  · {t("净额", "Net")}
                </span>
                <span>
                  {paid.length} {t("笔已付款", "payments")}
                </span>
              </div>
              <strong>{money(m, sum - refunded)}</strong>
              <div>
                {t("收款", "Paid")} {money(m, sum)}　 {t("退款", "Refunds")}{" "}
                {money(m, refunded)}
              </div>
            </article>
          );
        })}
      </div>
      <div className="loHeading">
        <h2>
          {t("订单", "Orders")} · {rows.length}
        </h2>
        <button type="button" disabled={busy} onClick={() => load()}>
          <RefreshCw size={15} />
          {t("刷新", "Refresh")}
        </button>
      </div>
      <div className="loSearch">
        <input
          type="search"
          aria-label={t("搜索订单", "Search orders")}
          placeholder={t(
            "订单号、姓名、邮箱、SKU 或物流单号",
            "Order, name, email, SKU or tracking",
          )}
          value={search}
          onChange={(e) => query(e.target.value)}
        />
        <select
          value={filter}
          aria-label={t("订单状态", "Order status")}
          onChange={(e) => choose(e.target.value)}
        >
          <option value="">{t("全部状态", "All statuses")}</option>
          {(Object.keys(states) as Order["state"][]).map((s) => (
            <option key={s} value={s}>
              {state(s)}
            </option>
          ))}
        </select>
      </div>
      {!o && alert}
      <div className="lmList">
        {rows.map((x) => (
          <button
            className="loRow"
            key={x.id}
            onClick={() => {
              warn("");
              open(x.id);
            }}
          >
            <span>
              <b>{numberOf(x)}</b>
              <small>{when(x.created_at)}</small>
            </span>
            <span>
              {x.customer.name}
              <small>
                {x.member_id ? t("会员", "Member") : t("访客", "Guest")} ·{" "}
                {sources[x.provider]}
              </small>
            </span>
            <strong>{money(x.market, x.total)}</strong>
            <span className={"loStatus " + x.state}>{state(x.state)}</span>
            <ChevronRight size={16} />
          </button>
        ))}
        {!rows.length && !err && (
          <div className="lmEmpty">
            <PackageOpen />
            <p>
              {busy
                ? t("加载中…", "Loading…")
                : t("暂无符合条件的测试订单", "No matching test orders")}
            </p>
          </div>
        )}
      </div>
      <p className="lmFoot">
        {t(
          "报表按付款和退款发生时间分别统计，包含模拟和 Stripe 测试。时间为 UTC+8。",
          "Reports include simulated and Stripe test transactions by payment and refund date. Times shown in UTC+8.",
        )}
      </p>
      {o && (
        <dialog
          ref={modal}
          aria-label={numberOf(o)}
          onCancel={(e) => {
            e.preventDefault();
            if (!busy) close();
          }}
        >
          <div className="loDetails">
            <div className="lmBar">
              <h2>{numberOf(o)}</h2>
              <LanguageButton />
              <button
                disabled={busy}
                type="button"
                aria-label={t("关闭", "Close")}
                onClick={close}
              >
                <X size={20} />
              </button>
            </div>
            <div className="loInside">
              <div className="loHeading">
                <span className={"loStatus " + o.state}>{state(o.state)}</span>
                <span>{sources[o.provider]}</span>
              </div>
              <small>{o.id}</small>
              {o.items.map((x) => (
                <div key={x.id} className="loPart">
                  <strong>
                    {x.name} · {x.variant} × {x.qty}
                  </strong>
                  <div>
                    {x.sku} · {money(o.market, x.price * x.qty)}
                  </div>
                  <small>
                    {t("下单时预留后剩余", "Test stock after reservation")}{" "}
                    {x.available_after}
                  </small>
                </div>
              ))}
              {o.shipping && <ShippingLines quote={o.shipping} en={en} />}
              <div className="loHeading">
                <strong>{t("订单总额", "Total")}</strong>
                <b>{money(o.market, o.total)}</b>
              </div>
              <OrderProfit key={o.id} order={o} />
              <div className="loPart">
                <strong>{t("收件资料", "Delivery")}</strong>
                <div>
                  {o.customer.name} · {o.customer.phone}
                </div>
                <div>{o.customer.email}</div>
                <div>
                  {[
                    o.customer.address,
                    o.customer.city,
                    o.customer.postcode,
                    o.market,
                  ].join(", ")}
                </div>
                {o.customer.gift && (
                  <p>
                    {t("礼物留言", "Gift note")} · {o.customer.gift}
                  </p>
                )}
              </div>
              {o.tracking && (
                <p>
                  {o.carrier} · {o.tracking}
                </p>
              )}
              {o.history?.map((h, i) => (
                <div key={i} className="loHeading">
                  <span>{state(h.state)}</span>
                  <small>{when(h.at)}</small>
                </div>
              ))}
              {o.state === "paid" && (
                <form
                  className="loShip"
                  onSubmit={(e) => {
                    e.preventDefault();
                    void load(
                      "ship",
                      Object.fromEntries(new FormData(e.currentTarget)),
                    );
                  }}
                >
                  <label>
                    {t("物流公司", "Carrier")}
                    <input required name="carrier" maxLength={60} />
                  </label>
                  <label>
                    {t("物流单号", "Tracking number")}
                    <input required name="tracking" maxLength={100} />
                  </label>
                  <button disabled={busy} className="lmPrimary">
                    {t("确认发货", "Mark shipped")}
                  </button>
                </form>
              )}
              {o.state === "shipped" && (
                <button
                  disabled={busy}
                  className="lmPrimary"
                  onClick={() => load("deliver")}
                >
                  {t("标为已送达", "Mark delivered")}
                </button>
              )}
              {(o.state === "refunding" ||
                (o.provider === "stripe_test" && o.state === "pending")) && (
                <button disabled={busy} onClick={() => load("sync")}>
                  <RefreshCw size={15} />
                  {t("同步付款或退款结果", "Sync payment or refund")}
                </button>
              )}
              {confirming ? (
                <div className="loConfirm">
                  <p>
                    {confirming === "cancel"
                      ? t(
                          "取消订单并释放测试库存？",
                          "Cancel and release test stock?",
                        )
                      : t(
                          "全额退回测试款项？",
                          "Refund this test payment in full?",
                        )}
                  </p>
                  {confirming === "refund" && (
                    <small>
                      {o.shipped_at
                        ? t(
                            "已发货，不自动补库存。",
                            "Shipped goods will not be restocked.",
                          )
                        : t(
                            "退款成功后释放测试库存。",
                            "Test stock returns after the refund succeeds.",
                          )}
                    </small>
                  )}
                  <div className="loHeading">
                    <button disabled={busy} onClick={() => confirm("")}>
                      {t("返回", "Back")}
                    </button>
                    <button
                      disabled={busy}
                      className="lmPrimary"
                      onClick={() => load(confirming)}
                    >
                      {t("确认", "Confirm")} · {money(o.market, o.total)}
                    </button>
                  </div>
                </div>
              ) : (
                ["paid", "shipped", "delivered", "pending"].includes(
                  o.state,
                ) && (
                  <button
                    className="loDanger"
                    disabled={busy}
                    onClick={() =>
                      confirm(o.state === "pending" ? "cancel" : "refund")
                    }
                  >
                    {o.state === "pending" ? cancelText : refundText}
                  </button>
                )
              )}
              {alert}
            </div>
          </div>
        </dialog>
      )}
    </section>
  );
}
