import { useState, type FormEvent } from "react";
import { useLanguage } from "./language";
import { call, explain } from "../orders/common";
import { zones, zoneName, useRates, type Settings } from "../orders/shipping";

export default function Shipping() {
  const { lang } = useLanguage();
  const en = lang === "en",
    t = (zh: string, english: string) => (en ? english : zh);
  const { settings, setSettings, error, reload } = useRates();
  const [busy, setBusy] = useState(false);
  const [issue, setIssue] = useState<Error>();
  const [saved, setSaved] = useState(false);
  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!settings || busy) return;
    setBusy(true);
    setIssue(undefined);
    setSaved(false);
    try {
      const data = new FormData(e.currentTarget);
      const next: Settings = structuredClone(settings);
      for (const z of zones) {
        for (const field of ["fee", "threshold"] as const) {
          const text = String(data.get(z + field)).trim();
          if (!/^\d{1,6}(\.\d{1,2})?$/.test(text))
            throw Error("invalid_shipping");
          next.rates[z][field] = Math.round(Number(text) * 100);
        }
      }
      setSettings(await call("saveShipping", next));
      setSaved(true);
    } catch (e) {
      setIssue(e as Error);
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="lmShipping">
      <div className="lmTitle">
        <div>
          <p className="lmOver">STORE PREVIEW</p>
          <h1>{t("运费设置", "Shipping rates")}</h1>
        </div>
      </div>
      <p>
        {t(
          "按每笔订单收费。折扣后的商品小计达到门槛即免邮，运费不计入门槛。",
          "Rates apply per order. Free delivery starts when the merchandise subtotal after discounts reaches the threshold.",
        )}
      </p>
      {settings ? (
        <form
          key={settings.revision}
          onSubmit={save}
          onChange={() => setSaved(false)}
        >
          <div className="lmRateGrid">
            {zones.map((z) => (
              <fieldset key={z} disabled={busy}>
                <h2>
                  {en
                    ? zoneName[z]
                    : { WM: "西马", EM: "东马", SG: "新加坡" }[z]}
                </h2>
                <p>
                  {z === "EM"
                    ? t("沙巴、砂拉越和纳闽", "Sabah, Sarawak & Labuan")
                    : z === "WM"
                      ? t("马来西亚半岛", "Peninsular Malaysia")
                      : t("新加坡全境", "All of Singapore")}
                </p>
                {(["fee", "threshold"] as const).map((field) => (
                  <label key={field}>
                    {field === "fee"
                      ? t("标准运费", "Standard delivery")
                      : t("免邮门槛", "Free delivery from")}
                    <span>
                      {z === "SG" ? "S$" : "RM"}
                      <input
                        name={z + field}
                        required
                        inputMode="decimal"
                        maxLength={9}
                        defaultValue={(settings.rates[z][field] / 100).toFixed(
                          2,
                        )}
                      />
                    </span>
                  </label>
                ))}
              </fieldset>
            ))}
          </div>
          <p>
            {t(
              "运费或门槛填 0 表示该地区全部免邮。保存仅影响新的测试订单。",
              "Set either amount to 0 for unconditional free delivery. Changes apply to new test orders only.",
            )}
          </p>
          <div className="lmRateSave">
            <button className="lmPrimary" disabled={busy}>
              {busy ? t("保存中…", "Saving…") : t("保存运费", "Save rates")}
            </button>
            {saved && (
              <span role="status">
                {t("已保存，预览商店已更新。", "Saved to the preview store.")}
              </span>
            )}
            {issue && <span role="alert">{explain(issue, en)}</span>}
            {issue?.message === "shipping_changed" && (
              <button
                type="button"
                onClick={() => {
                  setIssue(undefined);
                  reload();
                }}
              >
                {t("重新加载", "Reload")}
              </button>
            )}
          </div>
        </form>
      ) : error ? (
        <div className="lmRateSave">
          <span role="alert">{explain(error, en)}</span>
          <button onClick={reload}>{t("重试", "Retry")}</button>
        </div>
      ) : (
        <p>{t("正在加载…", "Loading…")}</p>
      )}
    </section>
  );
}
