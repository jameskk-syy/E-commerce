"use client";

import { useCart } from "@/hooks/useCart";
import { Elements } from "@stripe/react-stripe-js";
import { StripeElementsOptions, loadStripe } from "@stripe/stripe-js";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { FiCheck, FiCreditCard, FiLock, FiSmartphone } from "react-icons/fi";
import CheckOutForm from "./CheckOutForm";
import MpesaForm, { MPESA_FORM_ID, MpesaStatus } from "./MpesaForm";
import CheckoutSteps from "../components/CheckoutSteps";
import { formatPrice } from "@/utils/formatPrice";

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY as string);

type PaymentMethodType = "mpesa" | "stripe";

const CheckoutClient = () => {
  const router = useRouter();
  const { cartProducts, cartTotalAmount, paymentIntent, handleSetPaymentIntent } = useCart();
  const [showItems, setShowItems] = useState(false);
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethodType>("mpesa");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [clientSecret, setClientSecret] = useState("");
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [mpesa, setMpesa] = useState<MpesaStatus>({ loading: false, waiting: false });

  // Card payments: create the Stripe intent only when the card option is chosen.
  useEffect(() => {
    if (cartProducts && selectedMethod === "stripe" && !clientSecret) {
      setLoading(true);
      setError(false);
      fetch("/api/create-payment-intent", {
        method: "POST",
        headers: { "Content-type": "application/json" },
        body: JSON.stringify({ items: cartProducts, payment_intent_id: paymentIntent }),
      })
        .then((res) => {
          setLoading(false);
          if (res.status === 401) return router.push("/login");
          return res.json();
        })
        .then((data) => {
          if (data?.paymentIntent?.client_secret) {
            setClientSecret(data.paymentIntent.client_secret);
            handleSetPaymentIntent(data.paymentIntent.id);
          }
        })
        .catch((err) => {
          setError(true);
          console.error("Stripe init error:", err);
          toast.error("Something went wrong loading card checkout");
        });
    }
  }, [cartProducts, paymentIntent, selectedMethod, clientSecret, router, handleSetPaymentIntent]);

  const options: StripeElementsOptions = {
    clientSecret,
    appearance: { theme: "stripe", labels: "floating" },
  };

  const handleSetPaymentSuccess = useCallback((value: boolean) => setPaymentSuccess(value), []);
  const onMpesaStatus = useCallback((s: MpesaStatus) => setMpesa(s), []);

  if (paymentSuccess) {
    return (
      <div className="max-w-lg mx-auto py-12">
        <section aria-live="polite" className="bg-white rounded-2xl border border-surface-line px-6 py-10 flex flex-col items-center gap-3 text-center">
          <div className="w-20 h-20 rounded-full bg-brand text-white flex items-center justify-center text-4xl">
            <FiCheck aria-hidden="true" />
          </div>
          <h1 className="text-2xl font-extrabold">Payment received</h1>
          <p className="text-[15px] text-ink-soft max-w-sm">
            Thank you! Your order is confirmed and being prepared. You can track it any time.
          </p>
          <div className="flex flex-wrap justify-center gap-2 mt-3">
            <Link href="/track-order" className="h-12 px-5 rounded-xl bg-brand text-white font-bold flex items-center">
              Track my order
            </Link>
            <Link href="/" className="h-12 px-5 rounded-xl border border-surface-border font-semibold flex items-center">
              Continue shopping
            </Link>
          </div>
        </section>
      </div>
    );
  }

  const methodBtn = (m: PaymentMethodType, title: string, sub: string, Icon: any) => {
    const on = selectedMethod === m;
    return (
      <button
        type="button"
        onClick={() => setSelectedMethod(m)}
        aria-pressed={on}
        disabled={mpesa.waiting}
        className={`min-h-[52px] lg:min-h-[64px] rounded-xl lg:rounded-2xl border-2 px-2.5 lg:px-4 py-2 lg:py-3 flex items-center gap-2 lg:gap-3 text-left transition ${
          on ? "border-brand bg-brand-50" : "border-surface-line bg-white hover:border-ink-muted"
        }`}
      >
        <span
          className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
            on ? "border-brand" : "border-surface-border"
          }`}
        >
          {on && <span className="w-2.5 h-2.5 rounded-full bg-brand" />}
        </span>
        <Icon className="hidden sm:block text-xl text-ink-soft" aria-hidden="true" />
        <span className="flex flex-col">
          <span className="font-bold text-[13px] lg:text-[15px] text-ink leading-tight">{title}</span>
          <span className="text-[11px] lg:text-xs text-ink-soft leading-tight">{sub}</span>
        </span>
      </button>
    );
  };

  return (
    <div className="max-w-6xl mx-auto py-3 lg:py-6">
      <div className="flex flex-wrap items-center justify-between gap-2 lg:gap-3 mb-3 lg:mb-5">
        <h1 className="text-lg lg:text-2xl font-extrabold tracking-tight">Checkout</h1>
        <CheckoutSteps current={mpesa.waiting ? 3 : 2} />
      </div>

      <div className="flex flex-col lg:flex-row lg:items-start gap-3 lg:gap-5">
        <div className="flex-1 min-w-0 flex flex-col gap-3 lg:gap-4">
          {!mpesa.waiting && (
            <div className="grid grid-cols-2 gap-2 lg:gap-3" role="group" aria-label="Payment method">
              {methodBtn("mpesa", "M-Pesa", "Prompt sent to your phone", FiSmartphone)}
              {methodBtn("stripe", "Credit / debit card", "Visa, Mastercard", FiCreditCard)}
            </div>
          )}

          {selectedMethod === "mpesa" && (
            <MpesaForm handleSetPaymentSuccess={handleSetPaymentSuccess} onStatusChange={onMpesaStatus} />
          )}

          {selectedMethod === "stripe" && (
            <div className="bg-white rounded-xl lg:rounded-2xl border border-surface-line p-4 sm:p-6">
              {loading && <p className="text-center py-6 text-ink-soft">Loading card checkout…</p>}
              {error && <p className="text-center text-sale py-6">Card payments could not load. Please try M-Pesa.</p>}
              {clientSecret && cartProducts && (
                <Elements options={options} stripe={stripePromise}>
                  <CheckOutForm clientSecret={clientSecret} handleSetPaymentSuccess={handleSetPaymentSuccess} />
                </Elements>
              )}
            </div>
          )}
        </div>

        {/* Order summary, always visible */}
        {/* Phones: first, as a one-line bar that expands. Desktop: sticky panel on the right. */}
        <aside
          aria-label="Order summary"
          className="order-first lg:order-none lg:w-[380px] shrink-0 lg:sticky lg:top-24 bg-white rounded-xl lg:rounded-2xl border border-surface-line p-3 lg:p-5 flex flex-col gap-2.5 lg:gap-3"
        >
          <button
            type="button"
            onClick={() => setShowItems((v) => !v)}
            aria-expanded={showItems}
            className="lg:hidden flex items-center justify-between gap-2 text-left"
          >
            <span className="text-[13px] font-bold text-ink">
              Order summary <span className="font-semibold text-ink-muted">({cartProducts?.reduce((n, i) => n + i.quantity, 0) ?? 0} items)</span>
            </span>
            <span className="flex items-center gap-1.5 text-sm font-extrabold text-ink">
              {formatPrice(cartTotalAmount)}
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={`transition-transform ${showItems ? "rotate-180" : ""}`}>
                <path d="M6 9l6 6 6-6" />
              </svg>
            </span>
          </button>
          <div className={`${showItems ? "flex" : "hidden"} lg:flex flex-col gap-2.5 lg:gap-3`}>
          <div className="flex items-center justify-between">
            <h2 className="hidden lg:block text-lg font-extrabold">Order summary</h2>
            {!mpesa.waiting && (
              <Link href="/cart" className="text-[13px] lg:text-sm font-semibold text-brand min-h-[32px] lg:min-h-[44px] flex items-center">
                Edit cart
              </Link>
            )}
          </div>
          <ul className="flex flex-col gap-2.5 lg:gap-3 max-h-64 overflow-y-auto pr-1">
            {(cartProducts ?? []).map((item) => (
              <li key={item.id} className="flex items-center gap-3">
                <span className="relative shrink-0 w-12 h-12 rounded-lg bg-surface-field">
                  <Image
                    src={item.selectedImg?.image || "/placeholder.png"}
                    alt=""
                    fill
                    sizes="48px"
                    unoptimized={item.selectedImg?.image?.startsWith("data:")}
                    className="object-contain p-1"
                  />
                  <span className="absolute -top-1.5 -right-1.5 min-w-[20px] h-5 px-1 rounded-full bg-ink text-white text-[11px] font-bold flex items-center justify-center">
                    {item.quantity}
                  </span>
                </span>
                <span className="flex-1 min-w-0 truncate text-sm">{item.name}</span>
                <span className="text-sm font-bold tabular-nums">{formatPrice(item.price * item.quantity)}</span>
              </li>
            ))}
          </ul>
          <div className="h-px bg-surface-line" />
          <div className="flex justify-between text-sm">
            <span className="text-ink-soft">Subtotal</span>
            <span className="font-semibold">{formatPrice(cartTotalAmount)}</span>
          </div>
          <div className="h-px bg-surface-line" />
          <div className="flex justify-between items-baseline">
            <span className="font-bold">Total</span>
            <span className="text-xl lg:text-2xl font-extrabold">{formatPrice(cartTotalAmount)}</span>
          </div>
          </div>
          {selectedMethod === "mpesa" && !mpesa.waiting && (
            <button
              type="submit"
              form={MPESA_FORM_ID}
              disabled={mpesa.loading}
              className="hidden lg:flex h-12 rounded-xl bg-brand hover:bg-brand-800 text-white font-bold items-center justify-center gap-2 disabled:opacity-60"
            >
              <FiLock aria-hidden="true" />
              {mpesa.loading ? "Sending prompt…" : `Pay ${formatPrice(cartTotalAmount)} with M-Pesa`}
            </button>
          )}
          <p className="hidden lg:block text-xs text-ink-muted text-center">
            Prices are confirmed when you pay, so flash-sale prices apply only while the sale is on.
          </p>
        </aside>
      </div>
    </div>
  );
};

export default CheckoutClient;
