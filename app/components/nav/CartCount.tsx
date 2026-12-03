"use client";

import Link from "next/link";
import { useCart } from "@/hooks/useCart";

/** Cart link with item count badge, as in the design header. */
const CartCount = () => {
  const { cartTotalQty } = useCart();

  return (
    <Link
      href="/cart"
      aria-label={`Cart, ${cartTotalQty} items`}
      className="flex items-center gap-2 min-h-[40px] px-2 rounded-xl text-sm font-semibold text-ink hover:bg-surface-field"
    >
      <span className="relative flex">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 8H6.2" />
          <circle cx="10" cy="20.5" r="1.3" />
          <circle cx="17" cy="20.5" r="1.3" />
        </svg>
        {cartTotalQty > 0 && (
          <span className="absolute -top-[7px] -right-[9px] min-w-[18px] h-[18px] px-[5px] rounded-full bg-sale text-white text-[11px] font-bold flex items-center justify-center">
            {cartTotalQty}
          </span>
        )}
      </span>
      <span className="hidden sm:inline">Cart</span>
    </Link>
  );
};

export default CartCount;
