import { useEffect, useState } from "react";
import { Truck } from "lucide-react";
import { useBag } from "../hooks/use-bag";
import { call, explain, money, type Market } from "./common";
import "./shipping.css";

export const zones = ["WM", "EM", "SG"] as const;
export type Zone = (typeof zones)[number];
export const zoneName = {
  WM: "West Malaysia",
  EM: "East Malaysia",
  SG: "Singapore",
};
export const countryFor = (zone: Zone): Market => (zone === "SG" ? "SG" : "MY");
export type Settings = {
  revision: number;
  rates: Record<Zone, { fee: number; threshold: number }>;
};
export type Quote = {
  code?: string;
  discount?: number;
  stack?: boolean;
  promoRevision?: number;
  zone: Zone;
  revision: number;
  subtotal: number;
  fee: number;
  threshold: number;
};

export function useRates(active = true) {
  const [settings, setSettings] = useState<Settings>();
  const [error, setError] = useState<Error>();
  const [sequence, refresh] = useState(0);
  useEffect(() => {
    if (!active) return;
    let ignore = false;
    call("shipping")
      .then((data) => {
        if (!ignore) setSettings(data);
      })
      .catch((e) => {
        if (!ignore) setError(e);
      });
    return () => {
      ignore = true;
    };
  }, [sequence, active]);
  return {
    settings,
    setSettings,
    error,
    reload() {
      setSettings(undefined);
      setError(undefined);
      refresh((s) => s + 1);
    },
  };
}

function initialZone(): Zone {
  try {
    return localStorage.getItem("lora-my-delivery") === "EM" ? "EM" : "WM";
  } catch {
    return "WM";
  }
}
export function useDelivery(active = true) {
  const bag = useBag();
  const [local, setLocal] = useState<Zone>(initialZone);
  const { settings, error, reload } = useRates(active);
  const zone = bag.region === "SG" ? "SG" : local;
  const select = (z: Zone) => {
    if (z !== "SG") {
      setLocal(z);
      try {
        localStorage.setItem("lora-my-delivery", z);
      } catch {
        /* available in memory */
      }
    }
    bag.setRegion(countryFor(z));
  };
  // Use the actual selling price for each unit. No shipping or tax in the threshold.
  const subtotal = bag.lines.reduce(
    (sum, x) => sum + Math.round((x.pricing.amount ?? 0) * 100) * x.qty,
    0,
  );
  let quote: Quote | undefined;
  if (
    settings &&
    bag.region !== "INTL" &&
    bag.total !== null &&
    bag.lines.length &&
    bag.lines.every((x) => x.pricing.canCheckout)
  ) {
    const rate = settings.rates[zone];
    quote = {
      zone,
      revision: settings.revision,
      subtotal,
      threshold: rate.threshold,
      fee: subtotal >= rate.threshold ? 0 : rate.fee,
    };
  }
  return { zone, select, quote, error, reload, loading: !settings && !error };
}
type Delivery = ReturnType<typeof useDelivery>;
export function Destination({
  delivery,
  disabled = false,
}: {
  delivery: Delivery;
  disabled?: boolean;
}) {
  const { region } = useBag();
  return (
    <label className="shipSelect">
      Deliver to
      <select
        value={region === "INTL" ? "" : delivery.zone}
        disabled={disabled}
        required
        onChange={(e) => delivery.select(e.target.value as Zone)}
      >
        {region === "INTL" && (
          <option value="" disabled>
            Select a destination
          </option>
        )}
        {zones.map((k) => (
          <option key={k} value={k}>
            {zoneName[k]} · {k === "SG" ? "SGD" : "MYR"}
          </option>
        ))}
      </select>
    </label>
  );
}
export function checkPostcode(zone: Zone, postcode: string) {
  if (!postcode) return "";
  if (zone === "SG")
    return /^\d{6}$/.test(postcode) && postcode !== "000000"
      ? ""
      : "Enter a 6-digit Singapore postcode.";
  if (!/^\d{5}$/.test(postcode) || /^(00|92|99)/.test(postcode))
    return "Enter a valid 5-digit Malaysia postcode.";
  const expected = Number(postcode.slice(0, 2)) >= 87 ? "EM" : "WM";
  return expected === zone
    ? ""
    : "Choose " +
        zoneName[expected] +
        " for this postcode, or correct the postcode.";
}
export function ShippingLines({
  quote: q,
  en = true,
}: {
  quote: Quote;
  en?: boolean;
}) {
  const fmt = (n: number) => money(countryFor(q.zone), n);
  const label = en
    ? zoneName[q.zone]
    : { WM: "西马", EM: "东马", SG: "新加坡" }[q.zone];
  return (
    <div className="shipLines">
      <div>
        <span>{en ? "Subtotal" : "商品小计"}</span>
        <span>{fmt(q.subtotal)}</span>
      </div>
      {q.code && (
        <div>
          <span>
            {en ? "Promo" : "优惠码"} · {q.code}
          </span>
          <span>
            {q.discount ? "−" + fmt(q.discount) : en ? "Free delivery" : "免邮"}
          </span>
        </div>
      )}
      <div>
        <span>
          {en ? "Delivery" : "运费"} · {label}
        </span>
        <span>{q.fee ? fmt(q.fee) : en ? "Free" : "免邮"}</span>
      </div>
    </div>
  );
}
export function DeliveryTotal({
  delivery,
  compact = false,
}: {
  delivery: Delivery;
  compact?: boolean;
}) {
  const { quote: q, error, reload } = delivery;
  if (!q)
    return (
      <div className="shipNotice" role="status">
        {error ? (
          <>
            {explain(error)}{" "}
            <button type="button" onClick={reload}>
              Retry
            </button>
          </>
        ) : delivery.loading ? (
          "Checking delivery…"
        ) : (
          "Select a destination and check your items."
        )}
      </div>
    );
  const fmt = (n: number) => money(countryFor(q.zone), n);
  const net = q.subtotal - (q.discount ?? 0);
  const remaining = q.fee ? Math.max(0, q.threshold - net) : 0;
  return (
    <div className="shipEstimate" aria-live="polite">
      {q.stack === false && q.fee > 0 ? (
        <p>This code cannot be combined with free delivery.</p>
      ) : (
        <div className="shipProgress">
          <span>
            <Truck aria-hidden size={16} />
            {remaining
              ? "Add " + fmt(remaining) + " more for free delivery."
              : "Your order qualifies for free delivery."}
          </span>
          <progress
            aria-label="Free delivery progress"
            max={Math.max(q.threshold, 1)}
            value={remaining ? net : Math.max(q.threshold, 1)}
          />
        </div>
      )}
      <ShippingLines quote={q} />
      <div className="shipTotal">
        <strong>{compact ? "Estimated total" : "Total"}</strong>
        <strong>{fmt(net + q.fee)}</strong>
      </div>
    </div>
  );
}
export function BagDelivery() {
  const delivery = useDelivery();
  return (
    <>
      <Destination delivery={delivery} />
      <DeliveryTotal delivery={delivery} compact />
    </>
  );
}
