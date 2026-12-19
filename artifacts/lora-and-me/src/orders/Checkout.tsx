import {
  type Quote,
  Destination,
  DeliveryTotal,
  useDelivery,
  ShippingLines,
  checkPostcode,
  countryFor,
} from "./shipping";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowLeft, ArrowRight, CheckCircle2, RefreshCw } from "lucide-react";
import { useBag } from "../hooks/use-bag";
import {
  call,
  explain,
  money,
  numberOf,
  states,
  when,
  type Order,
  type Mode,
} from "./common";
import "./checkout.css";

function Receipt({ order: o }: { order: Order }) {
  return (
    <article className="coReceipt">
      <div className="coLine">
        <strong>{numberOf(o)}</strong>
        <b>{states[o.state][1]}</b>
      </div>
      <small>
        {when(o.created_at)} ·{" "}
        {o.provider === "simulation" ? "Simulation" : "Stripe test"}
      </small>
      {o.items.map((x) => (
        <div key={x.id} className="coLine">
          <span>
            {x.name} {x.variant} × {x.qty}
          </span>
          <span>{money(o.market, x.price * x.qty)}</span>
        </div>
      ))}
      {o.shipping && <ShippingLines quote={o.shipping} />}
      <div className="coLine">
        <strong>Total</strong>
        <strong>{money(o.market, o.total)}</strong>
      </div>
      {o.tracking && (
        <p>
          Tracking · {o.carrier} / {o.tracking}
        </p>
      )}
    </article>
  );
}
export default function Checkout() {
  const bag = useBag();
  const params = new URLSearchParams(location.search);
  const id = params.get("order"),
    history = params.has("history");
  const [mode, setMode] = useState<Mode>(),
    [email, setEmail] = useState(""),
    [account, setAccount] = useState("guest");
  const [msg, message] = useState(""),
    [error, warn] = useState(""),
    [busy, setBusy] = useState(false);
  const [record, setRecord] = useState<Order>(),
    [orders, setOrders] = useState<Order[]>([]);
  const delivery = useDelivery(!id && !history);
  const [postcode, setPostcode] = useState("");
  const addressError = checkPostcode(delivery.zone, postcode);
  const [code, setCode] = useState(""),
    [guestEmail, setGuestEmail] = useState("");
  const [applied, setApplied] = useState<{ key: string; quote: Quote }>();
  const lines = bag.lines.map((l) => ({
    id: l.id,
    qty: l.qty,
    price: Math.round((l.pricing.amount ?? 0) * 100),
  }));
  const promoInput = {
    email: email || guestEmail,
    zone: delivery.zone,
    lines,
    code: code.trim().toUpperCase(),
  };
  const key = JSON.stringify([promoInput, delivery.quote?.revision]);
  const promo = applied?.key === key ? applied.quote : undefined;
  const finalQuote = promo ?? delivery.quote;
  async function apply() {
    setApplied(undefined);
    await run(async () => {
      if (!/^\S+@\S+\.\S+$/.test(promoInput.email))
        throw Error("account_email");
      const quote: Quote = await call("promotions", {
        op: "quote",
        args: promoInput,
      });
      if (quote.revision !== delivery.quote?.revision)
        throw Error("shipping_changed");
      setApplied({ key, quote });
    });
  }
  const request = useRef({
    id: crypto.randomUUID(),
    receipt: crypto.randomUUID(),
  });
  const loaded = useRef(false);
  async function run(fn: () => Promise<void>) {
    setBusy(true);
    warn("");
    message("");
    try {
      await fn();
    } catch (e) {
      warn(explain(e));
    } finally {
      setBusy(false);
    }
  }
  async function receipt() {
    const o: Order = await call("receipt", { id });
    setRecord(o);
    if (
      o.paid_at &&
      !o.refunded_at &&
      bag.lines.length === o.items.length &&
      o.items.every((x) =>
        bag.lines.some((l) => l.id === x.id && l.qty === x.qty),
      )
    ) {
      if (sessionStorage.getItem("lora-placed") === o.id) {
        bag.lines.forEach((l) => bag.setQty(l.id, 0));
        bag.setGiftCard({ enabled: false, message: "" });
        sessionStorage.removeItem("lora-placed");
      }
    }
    return o;
  }
  async function load() {
    if (id) {
      const order = await receipt();
      if (
        order.provider === "stripe_test" &&
        order.state === "pending" &&
        !params.has("back")
      ) {
        await call("sync", { id });
        await receipt();
      }
      return;
    }
    const status = await call("status");
    setMode(status.mode);
    if (status.email) {
      setEmail(status.email);
      setAccount("member");
      if (history) setOrders(await call("mine"));
    } else if (history) setAccount("login");
  }
  useEffect(() => {
    document.title = "Test checkout · Lora & Me";
    if (!loaded.current) {
      loaded.current = true;
      void run(load);
    }
  }, []);
  async function identify(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fields = Object.fromEntries(new FormData(e.currentTarget));
    await run(async () => {
      const info = await call(account, fields);
      if (info.confirm) {
        setAccount("login");
        message("Check your email for a confirmation link, then sign in here.");
        return;
      }
      setAccount("member");
      setEmail(info.email);
      if (history) setOrders(await call("mine"));
    });
  }
  async function place(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const quote = delivery.quote;
    if (!canOrder || !quote || busy) return;
    const customer = {
      ...Object.fromEntries(new FormData(e.currentTarget)),
      gift: bag.giftCard.enabled ? bag.giftCard.message : "",
    };
    await run(async () => {
      const data = await call("create", {
        ...request.current,
        customer,
        country: countryFor(quote.zone),
        zone: quote.zone,
        fee: quote.fee,
        revision: quote.revision,
        asMember: account === "member",
        provider: mode,
        market: bag.region,
        lines,
        promo,
      });
      sessionStorage.setItem("lora-placed", data.id);
      location.assign(data.redirect || "/checkout?order=" + data.id);
    });
  }
  const hasItems =
    bag.lines.length > 0 &&
    bag.region !== "INTL" &&
    bag.lines.every((l) => l.pricing.canCheckout) &&
    mode &&
    mode !== "incomplete";
  const canOrder =
    hasItems && !!delivery.quote && !addressError && (!code.trim() || !!promo);
  const notice = (
    <>
      {error && <p role="alert">{error}</p>}
      {msg && <p role="status">{msg}</p>}
    </>
  );
  const auth = (
    <>
      {email ? (
        <div className="coLine">
          <span>{email}</span>
          <button
            disabled={busy}
            onClick={() =>
              run(async () => {
                await call("logout");
                location.replace("/checkout");
              })
            }
          >
            Sign out
          </button>
        </div>
      ) : (
        <div className="coTabs">
          {(history
            ? ["login", "register"]
            : ["guest", "login", "register"]
          ).map((k, i) => (
            <button
              key={k}
              disabled={busy}
              aria-pressed={account === k}
              onClick={() => {
                setAccount(k);
                warn("");
                message("");
              }}
            >
              {k === "guest" ? "Guest" : k === "login" ? "Sign in" : "Register"}
            </button>
          ))}
        </div>
      )}
      {["login", "register"].includes(account) && (
        <form onSubmit={identify}>
          <label>
            Email
            <input type="email" name="email" autoComplete="email" required />
          </label>
          <label>
            Password
            <input
              type="password"
              name="password"
              required
              autoComplete={
                account === "login" ? "current-password" : "new-password"
              }
              minLength={account === "login" ? 1 : 10}
            />
          </label>
          {account === "register" && (
            <small>
              Use a test email you control and a unique password of at least 10
              characters. This creates a Supabase account and may send a
              confirmation email.
            </small>
          )}
          <button className="coAction" disabled={busy || !mode}>
            {account === "register" ? "Create account" : "Sign in"}
            <ArrowRight size={16} />
          </button>
        </form>
      )}
    </>
  );
  return (
    <div className="coPage">
      <header>
        <a href="/shop">
          <ArrowLeft size={16} /> Shop
        </a>
        <img src="/brand/logo-stacked-wine.svg" alt="Lora & Me" />
        <a href="/checkout?history=1">My orders</a>
      </header>
      <main>
        <div className="coEyebrow">STORE PREVIEW · NO REAL CHARGES</div>
        <h1>{id ? "Your test order" : history ? "My orders" : "Checkout"}</h1>
        {id ? (
          <section className="coPanel">
            {record && (
              <>
                <Receipt order={record} />
                {record.state === "pending" &&
                  record.provider === "simulation" && (
                    <>
                      <p>
                        Simulate a successful payment or cancel to release the
                        reserved stock. No card is needed.
                      </p>
                      <button
                        className="coAction"
                        disabled={busy}
                        onClick={() =>
                          run(async () => {
                            await call("simulate", { id });
                            await receipt();
                          })
                        }
                      >
                        Simulate payment · {money(record.market, record.total)}{" "}
                        <ArrowRight size={16} />
                      </button>
                    </>
                  )}
                {record.state === "pending" && (
                  <button
                    disabled={busy}
                    onClick={() =>
                      run(async () => {
                        await call("cancel", { id });
                        await receipt();
                      })
                    }
                  >
                    Cancel unpaid order
                  </button>
                )}
                {record.state === "paid" && (
                  <p className="coSuccess">
                    <CheckCircle2 size={18} /> Test payment confirmed. No money
                    moved.
                  </p>
                )}
                {!record.is_member && (
                  <small>
                    Guests can revisit their latest receipt in this browser for
                    seven days. Keep this link.
                  </small>
                )}
              </>
            )}
            {notice}
            <button
              disabled={busy}
              onClick={() =>
                run(async () => {
                  await call("sync", { id });
                  await receipt();
                })
              }
            >
              <RefreshCw size={15} /> Refresh status
            </button>
            <a href="/checkout">Back to checkout</a>
          </section>
        ) : history ? (
          <section className="coPanel">
            {auth}
            {notice}
            {email &&
              (!orders.length ? (
                <p>No test orders yet.</p>
              ) : (
                orders.map((o) => <Receipt key={o.id} order={o} />)
              ))}
            <a href="/checkout">Back to checkout</a>
          </section>
        ) : (
          <div className="coLayout">
            <section className="coPanel">
              <h2>Contact</h2>
              {auth}
              {["member", "guest"].includes(account) && (
                <form onSubmit={place}>
                  <p>
                    Use sample delivery details only. Test orders are stored for
                    review.
                  </p>
                  {account === "guest" && (
                    <label>
                      Email
                      <input
                        required
                        type="email"
                        name="email"
                        placeholder="guest@example.com"
                        value={guestEmail}
                        onChange={(e) => setGuestEmail(e.target.value.trim())}
                        maxLength={254}
                      />
                    </label>
                  )}
                  <h2>Delivery</h2>
                  <Destination delivery={delivery} disabled={busy} />
                  <small>
                    Prices follow your delivery destination. Choose East
                    Malaysia for Sabah, Sarawak or Labuan.
                  </small>
                  <label>
                    Full name
                    <input required name="name" maxLength={100} />
                  </label>
                  <label>
                    Phone
                    <input required name="phone" type="tel" maxLength={25} />
                  </label>
                  <label>
                    Street address & unit
                    <input required name="address" maxLength={240} />
                  </label>
                  <div className="coPair">
                    <label>
                      City / state
                      <input required name="city" maxLength={100} />
                    </label>
                    <label>
                      Postcode
                      <input
                        required
                        name="postcode"
                        value={postcode}
                        onChange={(e) => setPostcode(e.target.value.trim())}
                        autoComplete="postal-code"
                        inputMode="numeric"
                        pattern={bag.region === "MY" ? "[0-9]{5}" : "[0-9]{6}"}
                      />
                    </label>
                  </div>
                  {addressError && <p role="alert">{addressError}</p>}
                  <div className="coPromo">
                    <label htmlFor="offer-code">Promo code (optional)</label>
                    <div>
                      <input
                        id="offer-code"
                        autoComplete="off"
                        maxLength={32}
                        value={code}
                        disabled={busy || !!promo}
                        placeholder="One code per order"
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            if (code.trim() && !busy) void apply();
                          }
                        }}
                        onChange={(e) => {
                          setCode(e.target.value.toUpperCase());
                          setApplied(undefined);
                          warn("");
                        }}
                      />
                      {promo ? (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => {
                            setCode("");
                            setApplied(undefined);
                            warn("");
                          }}
                        >
                          Remove
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={busy || !code.trim() || !delivery.quote}
                          onClick={apply}
                        >
                          Apply
                        </button>
                      )}
                    </div>
                    {promo ? (
                      <small role="status">
                        {promo.code} applied ·{" "}
                        {promo.discount
                          ? "−" + money(countryFor(promo.zone), promo.discount)
                          : "Free delivery"}{" "}
                        · Delivery {money(countryFor(promo.zone), promo.fee)}
                      </small>
                    ) : (
                      code.trim() && (
                        <small>
                          Apply the code or clear it before paying.{" "}
                          <button
                            type="button"
                            onClick={() => {
                              setCode("");
                              warn("");
                            }}
                          >
                            Clear
                          </button>
                        </small>
                      )
                    )}
                  </div>
                  {finalQuote && (
                    <strong>
                      Order total ·{" "}
                      {money(
                        countryFor(delivery.zone),
                        finalQuote.subtotal -
                          (finalQuote.discount ?? 0) +
                          finalQuote.fee,
                      )}
                    </strong>
                  )}
                  <button className="coAction" disabled={busy || !canOrder}>
                    {busy
                      ? "Checking…"
                      : mode === "stripe_test"
                        ? "Continue to Stripe test"
                        : "Review simulated payment"}{" "}
                    <ArrowRight size={16} />
                  </button>
                </form>
              )}
              {!hasItems && mode && (
                <p>
                  {mode === "incomplete"
                    ? "Payment setup is incomplete."
                    : "Add a priced item in Malaysia or Singapore to continue."}
                </p>
              )}
              {notice}
            </section>
            <aside className="coPanel">
              <h2>Your bag</h2>
              {bag.lines.map((l) => (
                <div className="coItem" key={l.id}>
                  <img alt="" src={l.product.image} />
                  <div>
                    {l.product.name}
                    <small>Qty {l.qty}</small>
                  </div>
                  <strong>
                    {l.lineTotal !== null ? bag.fmt(l.lineTotal) : "—"}
                  </strong>
                </div>
              ))}
              {bag.giftCard.enabled && (
                <p>Gift note · {bag.giftCard.message}</p>
              )}
              <DeliveryTotal delivery={{ ...delivery, quote: finalQuote }} />
              <small>
                Free delivery is based on the merchandise subtotal after
                discounts. Test orders only. Stock is checked again at checkout.
              </small>
            </aside>
          </div>
        )}
      </main>
    </div>
  );
}
