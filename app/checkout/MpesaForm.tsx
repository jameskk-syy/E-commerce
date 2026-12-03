"use client";

import React, { useState, useEffect } from "react";
import { FiSmartphone, FiCheck } from "react-icons/fi";
import toast from "react-hot-toast";
import { useCart } from "@/hooks/useCart";
import { formatPrice } from "@/utils/formatPrice";

export const MPESA_FORM_ID = "mpesa-form";

export interface MpesaStatus {
  loading: boolean;
  waiting: boolean;
}

interface MpesaFormProps {
  handleSetPaymentSuccess: (value: boolean) => void;
  onStatusChange?: (s: MpesaStatus) => void;
}

const TOWNS = ["Nairobi", "Mombasa", "Kisumu", "Nakuru", "Eldoret", "Thika", "Other"];

const fieldCls =
  "w-full h-11 lg:h-12 px-3 rounded-[10px] lg:rounded-xl border border-surface-border bg-white text-base lg:text-[15px] text-ink outline-none focus:border-brand focus:ring-2 focus:ring-brand-100 disabled:bg-surface-field";
const labelCls = "flex flex-col gap-1 lg:gap-1.5 text-[13px] lg:text-sm font-semibold text-ink";

const MpesaForm: React.FC<MpesaFormProps> = ({ handleSetPaymentSuccess, onStatusChange }) => {
  const { cartTotalAmount, cartProducts, handleClearCart } = useCart();
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [city, setCity] = useState("Nairobi");
  const [line1, setLine1] = useState("");
  const [postalCode, setPostalCode] = useState("00100");
  const [loading, setLoading] = useState(false);
  const [waitingForPin, setWaitingForPin] = useState(false);
  const [activeOrderId, setActiveOrderId] = useState<string | null>(null);
  const [chargedAmount, setChargedAmount] = useState<number | null>(null);

  useEffect(() => {
    onStatusChange?.({ loading, waiting: waitingForPin });
  }, [loading, waitingForPin, onStatusChange]);

  // Poll order status while waiting for the customer's PIN.
  useEffect(() => {
    if (!activeOrderId || !waitingForPin) return;

    const interval = setInterval(async () => {
      try {
        const res = await fetch(`/api/kopokopo/status/${activeOrderId}`);
        if (!res.ok) return;
        const data = await res.json();
        if (data.status === "complete") {
          clearInterval(interval);
          setWaitingForPin(false);
          toast.success(`Payment confirmed! M-Pesa code: ${data.mpesaReceipt || "received"}`);
          handleClearCart();
          handleSetPaymentSuccess(true);
        } else if (data.status === "failed") {
          clearInterval(interval);
          setWaitingForPin(false);
          toast.error("M-Pesa payment failed or was cancelled. Please try again.");
        }
      } catch (err) {
        console.error("Status polling error:", err);
      }
    }, 3000);

    const timeout = setTimeout(() => {
      clearInterval(interval);
      setWaitingForPin(false);
      toast(
        "Confirmation is taking longer than usual. If you entered your PIN, your order will update under 'Orders'.",
        { icon: "ℹ️", duration: 6000 }
      );
    }, 90000);

    return () => {
      clearInterval(interval);
      clearTimeout(timeout);
    };
  }, [activeOrderId, waitingForPin, handleClearCart, handleSetPaymentSuccess]);

  const handlePhoneInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    let val = e.target.value.replace(/[^\d]/g, "");
    if (val.startsWith("254")) val = val.slice(3);
    else if (val.startsWith("0")) val = val.slice(1);
    setPhoneNumber(val.slice(0, 9));
  };

  const prettyPhone = phoneNumber.replace(/(\d{3})(\d{0,3})(\d{0,3})/, (_, a, b, c) =>
    [a, b, c].filter(Boolean).join(" ")
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cartProducts || cartProducts.length === 0) return toast.error("Your cart is empty");
    if (!customerName.trim()) return toast.error("Please enter your name");
    if (!line1.trim()) return toast.error("Please enter your delivery address");
    if (phoneNumber.length < 9) {
      return toast.error("Enter a valid 9-digit Safaricom number, e.g. 712 345 678");
    }

    setLoading(true);
    try {
      const res = await fetch("/api/kopokopo/stk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: cartProducts,
          phoneNumber: `+254${phoneNumber}`,
          customerName: customerName.trim(),
          customerEmail: customerEmail.trim() || null,
          address: {
            city: city.trim(),
            country: "KE",
            line1: line1.trim(),
            line2: null,
            postal_code: postalCode.trim(),
            state: city.trim(),
          },
        }),
      });
      const data = await res.json();
      setLoading(false);

      if (!res.ok || data.error) {
        toast.error(
          typeof data.error === "string" ? data.error : data.error?.message || "Failed to start M-Pesa payment"
        );
        return;
      }

      setChargedAmount(typeof data.amount === "number" ? data.amount : null);
      setActiveOrderId(data.orderId);
      setWaitingForPin(true);
    } catch (err: any) {
      setLoading(false);
      console.error(err);
      toast.error(err?.message || "Something went wrong sending the M-Pesa prompt");
    }
  };

  if (waitingForPin) {
    const amount = chargedAmount ?? cartTotalAmount;
    return (
      <section aria-live="polite" className="bg-white rounded-xl lg:rounded-2xl border border-surface-line px-4 lg:px-6 py-8 lg:py-10 flex flex-col items-center gap-3 lg:gap-4 text-center">
        <div className="relative w-20 h-20 rounded-full bg-brand-50 flex items-center justify-center">
          <span className="absolute inset-0 rounded-full border-[3px] border-brand border-t-transparent animate-spin" />
          <FiSmartphone className="text-3xl text-brand" aria-hidden="true" />
        </div>
        <h2 className="text-xl lg:text-2xl font-extrabold">Check your phone</h2>
        <p className="text-[15px] text-ink-soft max-w-sm leading-relaxed">
          We sent an M-Pesa prompt to <strong className="text-ink">+254 {prettyPhone}</strong>. Enter your
          PIN to pay <strong className="text-ink">{formatPrice(amount)}</strong>.
        </p>
        {chargedAmount !== null && Math.abs(chargedAmount - cartTotalAmount) > 0.5 && (
          <p className="text-xs text-amber-800 bg-amber-50 rounded-lg px-3 py-2 max-w-sm">
            Some prices changed since you added them to your cart (for example a flash sale ended), so the
            total is now {formatPrice(chargedAmount)}.
          </p>
        )}
        <ol className="flex flex-col gap-2.5 text-left text-sm">
          <li className="flex items-center gap-2.5">
            <span className="w-6 h-6 rounded-full bg-brand text-white flex items-center justify-center">
              <FiCheck aria-hidden="true" />
            </span>
            Prompt sent
          </li>
          <li className="flex items-center gap-2.5 font-bold">
            <span className="w-6 h-6 rounded-full border-2 border-brand" />
            Waiting for your PIN…
          </li>
          <li className="flex items-center gap-2.5 text-ink-muted">
            <span className="w-6 h-6 rounded-full border-2 border-surface-border" />
            Payment confirmed
          </li>
        </ol>
        <button
          type="button"
          onClick={() => setWaitingForPin(false)}
          className="mt-2 h-11 px-5 rounded-xl border border-surface-border text-sm font-semibold hover:border-ink-muted"
        >
          Didn&apos;t get it? Try again
        </button>
      </section>
    );
  }

  return (
    <form
      id={MPESA_FORM_ID}
      onSubmit={handleSubmit}
      className="bg-white rounded-xl lg:rounded-2xl border border-surface-line p-4 sm:p-6 flex flex-col gap-4 lg:gap-6"
    >
      <section aria-labelledby="co-contact" className="flex flex-col gap-3">
        <h2 id="co-contact" className="text-[15px] lg:text-lg font-extrabold">Contact</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label className={labelCls}>
            Full name
            <input
              className={fieldCls}
              autoComplete="name"
              required
              disabled={loading}
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="e.g. Jane Wanjiku"
            />
          </label>
          <label className={labelCls}>
            <span>
              Email <span className="font-normal text-ink-muted">(optional, for your receipt)</span>
            </span>
            <input
              className={fieldCls}
              type="email"
              autoComplete="email"
              disabled={loading}
              value={customerEmail}
              onChange={(e) => setCustomerEmail(e.target.value)}
              placeholder="jane@example.com"
            />
          </label>
        </div>
      </section>

      <div className="h-px bg-surface-line" />

      <section aria-labelledby="co-delivery" className="flex flex-col gap-3">
        <h2 id="co-delivery" className="text-[15px] lg:text-lg font-extrabold">Delivery</h2>
        <label className={labelCls}>
          Street, building, apartment
          <input
            className={fieldCls}
            autoComplete="street-address"
            required
            disabled={loading}
            value={line1}
            onChange={(e) => setLine1(e.target.value)}
            placeholder="e.g. Westlands, Chiromo Road, Apt 4B"
          />
        </label>
        <div className="grid grid-cols-2 gap-3">
          <label className={labelCls}>
            Town
            <select className={fieldCls} disabled={loading} value={city} onChange={(e) => setCity(e.target.value)}>
              {TOWNS.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </label>
          <label className={labelCls}>
            Postal code
            <input
              className={fieldCls}
              inputMode="numeric"
              autoComplete="postal-code"
              disabled={loading}
              value={postalCode}
              onChange={(e) => setPostalCode(e.target.value)}
            />
          </label>
        </div>
      </section>

      <div className="h-px bg-surface-line" />

      <section aria-labelledby="co-pay" className="flex flex-col gap-3">
        <h2 id="co-pay" className="text-[15px] lg:text-lg font-extrabold">M-Pesa number</h2>
        <label className={labelCls}>
          Safaricom number
          <span className="flex items-center h-11 lg:h-12 rounded-[10px] lg:rounded-xl border border-surface-border overflow-hidden focus-within:border-brand focus-within:ring-2 focus-within:ring-brand-100">
            <span className="h-full px-3 flex items-center bg-surface-field border-r border-surface-border font-bold">+254</span>
            <input
              type="tel"
              inputMode="numeric"
              autoComplete="tel-national"
              required
              disabled={loading}
              value={prettyPhone}
              onChange={handlePhoneInput}
              placeholder="712 345 678"
              className="flex-1 min-w-0 h-full px-3 outline-none text-base tracking-wide"
            />
          </span>
          <span className="font-normal text-ink-soft">You&apos;ll get a pop-up on this phone to enter your M-Pesa PIN.</span>
        </label>
      </section>

      {/* Phone / tablet: pay button inside the form (desktop uses the summary's button). */}
      <button
        type="submit"
        disabled={loading}
        className="lg:hidden h-12 rounded-xl bg-brand shadow-[0_6px_16px_rgba(11,110,79,0.25)] hover:bg-brand-800 text-white font-bold disabled:opacity-60"
      >
        {loading ? "Sending prompt…" : `Pay ${formatPrice(cartTotalAmount)} with M-Pesa`}
      </button>
    </form>
  );
};

export default MpesaForm;
