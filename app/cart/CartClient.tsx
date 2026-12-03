"use client";

import React from "react";
import Link from "next/link";
import { FiArrowLeft, FiArrowRight, FiShoppingBag } from "react-icons/fi";
import { useCart } from "@/hooks/useCart";
import { formatPrice } from "@/utils/formatPrice";
import { SafeUser } from "@/types";
import ItemContent from "./ItemContent";
import CheckoutSteps from "../components/CheckoutSteps";

interface CartClientProps {
  currentUser: SafeUser | null;
}

const CartClient: React.FC<CartClientProps> = () => {
  const { cartProducts, handleClearCart, cartTotalAmount, cartTotalQty } = useCart();

  if (!cartProducts || cartProducts.length === 0) {
    return (
      <div className="py-20 flex flex-col items-center justify-center text-center">
        <div className="w-16 h-16 rounded-full bg-surface-field flex items-center justify-center text-ink-muted text-2xl mb-4">
          <FiShoppingBag aria-hidden="true" />
        </div>
        <h1 className="text-xl font-bold text-ink mb-2">Your cart is empty</h1>
        <p className="text-sm text-ink-soft max-w-sm mb-6">
          Browse today&apos;s flash sales and top deals to get started.
        </p>
        <div className="flex flex-wrap justify-center gap-2">
          <Link href="/flash-sales" className="h-11 px-5 rounded-xl bg-brand text-white text-sm font-bold flex items-center">
            See flash sales
          </Link>
          <Link href="/" className="h-11 px-5 rounded-xl border border-surface-border text-sm font-bold flex items-center gap-2">
            <FiArrowLeft aria-hidden="true" /> Continue shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto py-3 lg:py-6 pb-24 lg:pb-6">
      <div className="flex justify-center sm:justify-end mb-3 lg:mb-4">
        <CheckoutSteps current={1} />
      </div>

      <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3 lg:mb-4">
        <h1 className="text-lg lg:text-2xl font-extrabold tracking-tight text-ink">
          Your cart <span className="text-sm lg:text-lg font-semibold text-ink-muted">({cartTotalQty} items)</span>
        </h1>
        <Link href="/" className="hidden sm:flex text-sm font-semibold text-brand hover:text-brand-900 items-center gap-1.5 min-h-[44px]">
          <FiArrowLeft aria-hidden="true" /> Continue shopping
        </Link>
      </div>

      <div className="flex flex-col lg:flex-row lg:items-start gap-3 lg:gap-5">
        <section aria-label="Cart items" className="flex-1 min-w-0 bg-white rounded-xl lg:rounded-2xl border border-surface-line overflow-hidden">
          <div className="divide-y divide-surface-line">
            {cartProducts.map((product) => (
              <ItemContent key={product.id} item={product} />
            ))}
          </div>
          <div className="flex justify-end px-2 py-1 border-t border-surface-line">
            <button
              type="button"
              onClick={handleClearCart}
              className="min-h-[44px] px-3 text-sm font-semibold text-sale hover:text-rose-800"
            >
              Clear cart
            </button>
          </div>
        </section>

        {/* Summary: beside the items on desktop, below them on phones */}
        <aside aria-label="Order summary" className="flex w-full lg:w-[360px] shrink-0 lg:sticky lg:top-24 bg-white rounded-xl lg:rounded-2xl border border-surface-line p-4 lg:p-5 flex-col gap-2.5 lg:gap-3">
          <h2 className="text-base lg:text-lg font-extrabold">Order summary</h2>
          <div className="flex justify-between text-sm">
            <span className="text-ink-soft">Subtotal ({cartTotalQty} items)</span>
            <span className="font-semibold">{formatPrice(cartTotalAmount)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-ink-soft">Delivery</span>
            <span className="text-ink-soft">At checkout</span>
          </div>
          <div className="h-px bg-surface-line" />
          <div className="flex justify-between items-baseline">
            <span className="font-bold">Total</span>
            <span className="text-xl lg:text-2xl font-extrabold">{formatPrice(cartTotalAmount)}</span>
          </div>
          <Link
            href="/checkout"
            className="hidden lg:flex h-12 rounded-xl bg-brand hover:bg-brand-800 text-white font-bold items-center justify-center gap-2"
          >
            Checkout <FiArrowRight aria-hidden="true" />
          </Link>
          <p className="flex items-center justify-center gap-2 text-xs text-ink-soft">
            <span className="px-2 py-0.5 rounded-md bg-brand-50 text-brand-800 font-bold">M-Pesa</span>
            <span className="px-2 py-0.5 rounded-md bg-sky-50 text-sky-900 font-bold">Card</span>
            accepted
          </p>
        </aside>
      </div>

      {/* Phone: total + checkout pinned to the bottom */}
      <div className="lg:hidden fixed inset-x-0 bottom-0 z-30 bg-white border-t border-surface-line px-4 pt-2.5 pb-[max(10px,env(safe-area-inset-bottom))] flex items-center gap-3 shadow-[0_-4px_16px_rgba(20,32,28,0.06)]">
        <div className="flex flex-col">
          <span className="text-[11px] text-ink-soft">Total · {cartTotalQty} items</span>
          <span className="text-base font-extrabold">{formatPrice(cartTotalAmount)}</span>
        </div>
        <Link
          href="/checkout"
          className="flex-1 h-11 rounded-xl bg-brand text-white text-sm font-bold flex items-center justify-center gap-2"
        >
          Checkout <FiArrowRight aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
};

export default CartClient;
