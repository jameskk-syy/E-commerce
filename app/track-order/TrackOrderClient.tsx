"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import TrackIllustration, { TrackStage } from "./TrackIllustration";

interface TrackedOrder {
  ref: string;
  amount: number;
  payment: string;
  delivery: string;
  placedAt: string;
  items: { name: string; quantity: number; image: string | null }[];
}

const fmt = (n: number) => `KES ${Math.round(n).toLocaleString("en-KE")}`;
const day = (iso: string) => new Date(iso).toLocaleDateString("en-KE", { day: "numeric", month: "short", year: "numeric" });
/** 0796598108 / +254796598108 → "0796 598 108" for display. */
const prettyPhone = (raw: string) => {
  const d = raw.replace(/\D/g, "").replace(/^254/, "0");
  return d.length === 10 ? `${d.slice(0, 4)} ${d.slice(4, 7)} ${d.slice(7)}` : raw;
};

function stageOf(o: TrackedOrder): TrackStage {
  if (o.payment === "failed") return "failed";
  if (o.payment !== "complete") return "awaiting";
  if (o.delivery === "delivered") return "delivered";
  if (o.delivery === "dispatched") return "dispatched";
  return "confirmed";
}
const needsPayment = (o: TrackedOrder) => o.payment !== "complete";

const COPY: Record<TrackStage, { title: string; text: string }> = {
  awaiting: { title: "Awaiting payment", text: "Payment not received yet. Tap Pay now to get a new M-Pesa prompt." },
  failed: { title: "Payment failed", text: "The M-Pesa payment was cancelled or failed. Nothing was charged." },
  confirmed: { title: "Confirmed", text: "Payment received. We’re packing your items." },
  dispatched: { title: "On the way", text: "Your order has left our store and is on its way." },
  delivered: { title: "Delivered", text: "Your order has been delivered." },
};
const BADGE: Record<TrackStage, string> = {
  awaiting: "bg-[#FBF3D9] text-[#7A5A00]",
  failed: "bg-sale-100 text-sale-text",
  confirmed: "bg-brand-100 text-brand-800",
  dispatched: "bg-[#E5ECFB] text-[#1E3A8A]",
  delivered: "bg-brand text-white",
};

const STEPS = ["Placed", "Paid", "On the way", "Delivered"];
const STEP_INDEX: Record<TrackStage, number> = { awaiting: 0, failed: 0, confirmed: 1, dispatched: 2, delivered: 3 };

// ---------------------------------------------------------------------------

const TrackOrderClient = () => {
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ phone: string; lookup: string; orders: TrackedOrder[] } | null>(null);
  const [paying, setPaying] = useState<TrackedOrder | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/track-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone }),
      });
      const data = await res.json();
      if (!res.ok) {
        setResult(null);
        setError(data.error || "Something went wrong. Please try again.");
      } else {
        setResult({ ...data, lookup: phone });
      }
    } catch {
      setError("Couldn’t reach the store. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  };

  const setPayment = useCallback((ref: string, payment: string) => {
    setResult((r) => (r ? { ...r, orders: r.orders.map((o) => (o.ref === ref ? { ...o, payment } : o)) } : r));
  }, []);

  const orders = result?.orders ?? [];

  return (
    <div className="flex flex-col gap-4">
      <section className="bg-white rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row gap-4 sm:gap-6 items-center">
        <TrackIllustration stage="dispatched" className="w-[150px] sm:w-[190px] h-auto shrink-0" />
        <div className="flex-1 w-full max-w-[560px]">
          <h1 className="m-0 text-lg sm:text-xl font-extrabold text-ink">Track your order</h1>
          <p className="mt-1 mb-3 text-[13px] text-ink-soft">Enter the M-Pesa number you used at checkout.</p>
          <form onSubmit={submit} className="flex gap-2">
            <label className="flex-1 min-w-0 flex items-center gap-2 h-10 px-3 rounded-[10px] bg-surface-field border border-[#DDE1DF] focus-within:border-brand focus-within:ring-2 focus-within:ring-brand-100">
              <span className="sr-only">M-Pesa phone number</span>
              <input
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="0712 345 678"
                className="flex-1 min-w-0 bg-transparent outline-none text-sm text-ink placeholder:text-ink-muted"
              />
            </label>
            <button
              type="submit"
              disabled={loading}
              className="h-10 px-4 sm:px-5 rounded-[10px] bg-brand hover:bg-brand-800 text-white text-[13px] sm:text-sm font-bold disabled:opacity-60"
            >
              {loading ? "Checking…" : "Track"}
            </button>
          </form>
          {error && (
            <p role="alert" className="mt-2 mb-0 text-[13px] text-sale-text">
              {error}
            </p>
          )}
        </div>
      </section>

      {result && orders.length === 0 && (
        <section className="bg-white rounded-xl p-6 text-center">
          <h2 className="m-0 text-base font-bold text-ink">No orders found</h2>
          <p className="mt-1 mb-4 text-[13px] text-ink-soft">
            We couldn’t find orders placed with {result.phone}. Check the number you entered at checkout.
          </p>
          <Link href="/" className="inline-flex h-9 px-4 rounded-[9px] bg-brand text-white text-[13px] font-bold items-center">
            Continue shopping
          </Link>
        </section>
      )}

      {orders.length > 0 && (
        <>
          <p className="m-0 text-[13px] text-ink-soft" aria-live="polite">
            {orders.length} order{orders.length > 1 ? "s" : ""} placed with {result!.phone}
          </p>
          <OrdersTable orders={orders} onPay={setPaying} />
          <ul className="lg:hidden m-0 p-0 list-none flex flex-col gap-2">
            {orders.map((o) => (
              <OrderCard key={o.ref} order={o} onPay={setPaying} />
            ))}
          </ul>
        </>
      )}

      {paying && result && (
        <PayDialog
          order={paying}
          lookupPhone={result.lookup}
          onClose={() => setPaying(null)}
          onStatus={(p) => setPayment(paying.ref, p)}
        />
      )}
    </div>
  );
};

// ---- Desktop: table --------------------------------------------------------

const OrdersTable: React.FC<{ orders: TrackedOrder[]; onPay: (o: TrackedOrder) => void }> = ({ orders, onPay }) => (
  <div className="hidden lg:block bg-white rounded-xl overflow-hidden">
    <table className="w-full border-collapse text-[13px]">
      <thead>
        <tr className="bg-surface-field text-left text-xs text-ink-muted">
          <th scope="col" className="font-semibold px-4 py-2.5 w-[88px]"><span className="sr-only">Stage</span></th>
          <th scope="col" className="font-semibold px-3 py-2.5">Order</th>
          <th scope="col" className="font-semibold px-3 py-2.5">Items</th>
          <th scope="col" className="font-semibold px-3 py-2.5 text-right">Total</th>
          <th scope="col" className="font-semibold px-3 py-2.5 w-[260px]">Progress</th>
          <th scope="col" className="font-semibold px-3 py-2.5">Status</th>
          <th scope="col" className="font-semibold px-4 py-2.5 text-right"><span className="sr-only">Action</span></th>
        </tr>
      </thead>
      <tbody>
        {orders.map((o) => {
          const stage = stageOf(o);
          return (
            <tr key={o.ref} className="border-t border-surface-line align-middle">
              <td className="px-4 py-2.5">
                <TrackIllustration stage={stage} className="w-[72px] h-auto" />
              </td>
              <td className="px-3 py-2.5 whitespace-nowrap">
                <div className="font-bold text-ink">#{o.ref}</div>
                <div className="text-xs text-ink-muted">{day(o.placedAt)}</div>
              </td>
              <td className="px-3 py-2.5 max-w-[280px]">
                <Items items={o.items} />
              </td>
              <td className="px-3 py-2.5 text-right font-bold text-ink whitespace-nowrap">{fmt(o.amount)}</td>
              <td className="px-3 py-2.5">
                <Steps stage={stage} />
              </td>
              <td className="px-3 py-2.5">
                <span className={`inline-block text-[11px] font-bold px-2 py-0.5 rounded-full whitespace-nowrap ${BADGE[stage]}`}>
                  {COPY[stage].title}
                </span>
              </td>
              <td className="px-4 py-2.5 text-right">
                {needsPayment(o) ? (
                  <PayButton onClick={() => onPay(o)} />
                ) : (
                  <span className="text-xs text-ink-muted">{COPY[stage].text.split(".")[0]}</span>
                )}
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  </div>
);

// ---- Phone: compact card ---------------------------------------------------

const OrderCard: React.FC<{ order: TrackedOrder; onPay: (o: TrackedOrder) => void }> = ({ order, onPay }) => {
  const stage = stageOf(order);
  const count = order.items.reduce((n, i) => n + i.quantity, 0);
  return (
    <li className="bg-white rounded-xl p-3 flex flex-col gap-2">
      <div className="flex items-center gap-3">
        <TrackIllustration stage={stage} className="w-[64px] h-auto shrink-0" />
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[13px] font-bold text-ink">#{order.ref}</span>
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full whitespace-nowrap ${BADGE[stage]}`}>
              {COPY[stage].title}
            </span>
          </div>
          <div className="text-[11px] text-ink-muted">
            {day(order.placedAt)} · {count} item{count === 1 ? "" : "s"} · <span className="font-bold text-ink">{fmt(order.amount)}</span>
          </div>
          <div className="text-[11px] text-ink-soft truncate">{order.items.map((i) => i.name).join(", ")}</div>
        </div>
      </div>
      <Steps stage={stage} compact />
      {needsPayment(order) && <PayButton onClick={() => onPay(order)} full />}
    </li>
  );
};

// ---- Shared bits -----------------------------------------------------------

const Items: React.FC<{ items: TrackedOrder["items"] }> = ({ items }) => (
  <div className="flex items-center gap-2 min-w-0">
    <div className="flex -space-x-2 shrink-0">
      {items.slice(0, 3).map((it, i) => (
        <span key={i} className="w-8 h-8 rounded-lg bg-surface-field border-2 border-white flex items-center justify-center overflow-hidden">
          {it.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={it.image} alt="" className="max-w-[80%] max-h-[80%] object-contain" />
          ) : null}
        </span>
      ))}
    </div>
    <span className="text-xs text-ink truncate">
      {items[0] ? `${items[0].quantity}× ${items[0].name}` : ""}
      {items.length > 1 ? ` +${items.length - 1} more` : ""}
    </span>
  </div>
);

const Steps: React.FC<{ stage: TrackStage; compact?: boolean }> = ({ stage, compact }) => {
  const step = STEP_INDEX[stage];
  const failed = stage === "failed";
  return (
    <ol className="m-0 p-0 list-none grid grid-cols-4" aria-label={`Progress: ${COPY[stage].title}`}>
      {STEPS.map((label, i) => {
        const done = !failed && i <= step;
        const bad = failed && i === 1;
        return (
          <li key={label} className="relative flex flex-col items-center gap-1 text-center">
            {i > 0 && (
              <span
                aria-hidden="true"
                className={`absolute ${compact ? "top-[5px]" : "top-[7px]"} right-1/2 w-full h-[2px] ${done ? "bg-brand" : "bg-surface-line"}`}
              />
            )}
            <span
              aria-hidden="true"
              className={`relative z-10 rounded-full ${compact ? "w-3 h-3" : "w-4 h-4"} ${
                bad ? "bg-sale" : done ? "bg-brand" : "bg-white border-2 border-surface-border"
              } ${!failed && i === step && stage !== "delivered" ? "ring-[3px] ring-brand-100" : ""}`}
            />
            <span className={`${compact ? "text-[10px]" : "text-[11px]"} font-semibold leading-tight ${done ? "text-ink" : bad ? "text-sale-text" : "text-ink-muted"}`}>
              {bad ? "Failed" : label}
            </span>
          </li>
        );
      })}
    </ol>
  );
};

const PayButton: React.FC<{ onClick: () => void; full?: boolean }> = ({ onClick, full }) => (
  <button
    type="button"
    onClick={onClick}
    className={`${full ? "w-full h-9" : "h-8 px-3.5"} rounded-[9px] bg-brand hover:bg-brand-800 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5`}
  >
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="6" y="2.5" width="12" height="19" rx="2.5" />
      <path d="M11 18h2" />
    </svg>
    Pay now
  </button>
);

// ---- Pay with M-Pesa ---------------------------------------------------------

type PayState = "choose" | "sending" | "waiting" | "paid" | "failed";

const PayDialog: React.FC<{
  order: TrackedOrder;
  lookupPhone: string;
  onClose: () => void;
  onStatus: (payment: string) => void;
}> = ({ order, lookupPhone, onClose, onStatus }) => {
  const [useOther, setUseOther] = useState(false);
  const [other, setOther] = useState("");
  const [state, setState] = useState<PayState>("choose");
  const [msg, setMsg] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState("");
  const dialogRef = useRef<HTMLDivElement>(null);
  const poll = useRef<ReturnType<typeof setInterval> | null>(null);

  const stopPolling = () => {
    if (poll.current) clearInterval(poll.current);
    poll.current = null;
  };
  useEffect(() => stopPolling, []);

  useEffect(() => {
    dialogRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const send = async () => {
    setMsg(null);
    setState("sending");
    try {
      const res = await fetch("/api/track-order/pay", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: lookupPhone, ref: order.ref, payPhone: useOther ? other : lookupPhone }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMsg(data.error || "Couldn’t send the M-Pesa prompt.");
        setState("choose");
        return;
      }
      setSentTo(data.sentTo);
      setState("waiting");
      onStatus("pending");

      const started = Date.now();
      stopPolling();
      poll.current = setInterval(async () => {
        try {
          const q = new URLSearchParams({ phone: lookupPhone, ref: order.ref });
          const s = await fetch(`/api/track-order/pay?${q}`).then((r) => r.json());
          if (s.payment === "complete") {
            stopPolling();
            onStatus("complete");
            setState("paid");
          } else if (s.payment === "failed") {
            stopPolling();
            onStatus("failed");
            setState("failed");
          } else if (Date.now() - started > 120000) {
            stopPolling();
            setState("failed");
            setMsg("We didn’t get a response from M-Pesa. If you paid, it will show here shortly.");
          }
        } catch {
          /* keep polling */
        }
      }, 4000);
    } catch {
      setMsg("Couldn’t reach the store. Check your connection.");
      setState("choose");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      <div className="absolute inset-0 bg-ink/50" onClick={onClose} aria-hidden="true" />
      <div
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="pay-title"
        className="relative w-full sm:w-[400px] bg-white rounded-t-2xl sm:rounded-2xl p-4 sm:p-5 flex flex-col gap-3 outline-none"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 id="pay-title" className="m-0 text-base font-extrabold text-ink">Pay with M-Pesa</h2>
            <p className="m-0 text-xs text-ink-muted">
              Order #{order.ref} · <span className="font-bold text-ink">{fmt(order.amount)}</span>
            </p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="w-8 h-8 -mr-1 rounded-full hover:bg-surface-field flex items-center justify-center text-ink-muted">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
        </div>

        {(state === "choose" || state === "sending") && (
          <>
            <fieldset className="m-0 p-0 border-0 flex flex-col gap-2">
              <legend className="sr-only">Number to pay with</legend>
              <label className={`flex items-center gap-3 p-3 rounded-[10px] border cursor-pointer ${!useOther ? "border-brand bg-brand-50" : "border-surface-border"}`}>
                <input type="radio" name="paynum" checked={!useOther} onChange={() => setUseOther(false)} className="accent-[#0B6E4F]" />
                <span className="flex flex-col">
                  <span className="text-[13px] font-bold text-ink">{prettyPhone(lookupPhone)}</span>
                  <span className="text-[11px] text-ink-muted">Number used for this order</span>
                </span>
              </label>
              <label className={`flex flex-col gap-2 p-3 rounded-[10px] border cursor-pointer ${useOther ? "border-brand bg-brand-50" : "border-surface-border"}`}>
                <span className="flex items-center gap-3">
                  <input type="radio" name="paynum" checked={useOther} onChange={() => setUseOther(true)} className="accent-[#0B6E4F]" />
                  <span className="text-[13px] font-bold text-ink">Use another number</span>
                </span>
                {useOther && (
                  <input
                    type="tel"
                    inputMode="tel"
                    autoFocus
                    value={other}
                    onChange={(e) => setOther(e.target.value)}
                    placeholder="0712 345 678"
                    aria-label="Other M-Pesa number"
                    className="h-10 px-3 rounded-[9px] bg-white border border-[#DDE1DF] outline-none text-sm focus:border-brand focus:ring-2 focus:ring-brand-100"
                  />
                )}
              </label>
            </fieldset>
            {msg && <p role="alert" className="m-0 text-xs text-sale-text">{msg}</p>}
            <button
              type="button"
              onClick={send}
              disabled={state === "sending" || (useOther && other.replace(/\D/g, "").length < 9)}
              className="h-11 rounded-[10px] bg-brand hover:bg-brand-800 text-white text-sm font-bold disabled:opacity-60"
            >
              {state === "sending" ? "Sending prompt…" : `Send M-Pesa prompt · ${fmt(order.amount)}`}
            </button>
            <p className="m-0 text-[11px] text-ink-muted text-center">You’ll get a prompt on your phone. Enter your M-Pesa PIN to pay.</p>
          </>
        )}

        {state === "waiting" && (
          <div className="flex flex-col items-center text-center gap-2 py-2" role="status" aria-live="polite">
            <TrackIllustration stage="awaiting" className="w-[160px] h-auto" />
            <p className="m-0 text-sm font-bold text-ink">Check your phone</p>
            <p className="m-0 text-xs text-ink-soft">
              We sent an M-Pesa prompt to {sentTo}. Enter your PIN to pay {fmt(order.amount)}.
            </p>
          </div>
        )}

        {state === "paid" && (
          <div className="flex flex-col items-center text-center gap-2 py-2" role="status">
            <TrackIllustration stage="confirmed" className="w-[160px] h-auto" />
            <p className="m-0 text-sm font-bold text-ink">Payment received</p>
            <p className="m-0 text-xs text-ink-soft">Thank you! Your order is confirmed and being packed.</p>
            <button type="button" onClick={onClose} className="mt-1 h-10 px-5 rounded-[10px] bg-brand text-white text-sm font-bold">
              Done
            </button>
          </div>
        )}

        {state === "failed" && (
          <div className="flex flex-col items-center text-center gap-2 py-2" role="alert">
            <TrackIllustration stage="failed" className="w-[160px] h-auto" />
            <p className="m-0 text-sm font-bold text-ink">Payment not completed</p>
            <p className="m-0 text-xs text-ink-soft">{msg || "The prompt was cancelled or timed out. Nothing was charged."}</p>
            <button
              type="button"
              onClick={() => {
                setMsg(null);
                setState("choose");
              }}
              className="mt-1 h-10 px-5 rounded-[10px] bg-brand text-white text-sm font-bold"
            >
              Try again
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default TrackOrderClient;
