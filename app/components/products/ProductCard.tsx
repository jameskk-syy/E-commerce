"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useCart } from "@/hooks/useCart";
import { getPricing } from "@/utils/pricing";

/**
 * Product card, one per design variant:
 * - flash: image, -x% badge, price, was-price, "n items left" bar (no button)
 * - deal:  bordered card with "Add to cart"
 * - rec:   white card, price + round "+" button (mobile "Recommended for you")
 * size "sm" = mobile design sizes, "lg" = desktop design sizes.
 */
interface ProductCardProps {
  data: any;
  variant?: "flash" | "deal" | "rec";
  size?: "sm" | "lg";
}

const fmt = (n: number) => `KES ${Math.round(n).toLocaleString("en-KE")}`;

const ProductCard: React.FC<ProductCardProps> = ({ data, variant = "deal", size = "lg" }) => {
  const { cartProducts, handleAddQuantity } = useCart();
  const pricing = getPricing(data);
  const lg = size === "lg";

  const firstImage =
    data.images && data.images.length > 0
      ? data.images[0]
      : { color: "Default", colorCode: "#000000", image: "/placeholder.png" };
  const cartItem = useMemo(() => cartProducts?.find((i) => i.id === data.id) ?? null, [cartProducts, data.id]);
  const soldOut = data.inStock === false || pricing.flashStatus === "soldout";

  const add = (qty: number) => {
    if (soldOut) return;
    handleAddQuantity({
      id: data.id,
      name: data.name,
      description: data.description ?? "",
      category: data.category,
      brand: data.brand,
      selectedImg: {
        color: firstImage.color || "Default",
        colorCode: firstImage.colorCode || "#000000",
        image: firstImage.image || "/placeholder.png",
      },
      quantity: qty,
      price: pricing.price,
    }, qty);
  };

  const maxQty = Math.max(1, Math.min(99, Number(data.stockQuantity) > 0 ? Number(data.stockQuantity) : 99));
  const controls = (
    <QtyCart name={data.name} max={maxQty} disabled={soldOut} inCart={cartItem?.quantity ?? 0} onAdd={add} lg={lg} />
  );

  const left = pricing.flashRemaining;
  const stockPct =
    pricing.flashTotal && left !== null ? `${Math.max(left === 0 ? 0 : 8, Math.min(100, (left / pricing.flashTotal) * 100))}%` : null;

  const imgH =
    variant === "flash" ? (lg ? "h-[140px]" : "h-[112px]") : variant === "deal" ? (lg ? "h-[132px]" : "h-[104px]") : "h-[112px]";
  const radius = variant === "flash" ? "rounded-xl" : "rounded-[10px]";
  const badge = lg
    ? "top-2 left-2 text-xs px-1.5 py-0.5"
    : "top-1.5 left-1.5 text-[11px] px-1.5 py-0.5";

  const image = (
    <div className={`relative ${imgH} ${radius} bg-surface-field flex items-center justify-center overflow-hidden`}>
      {pricing.discountPercent && variant !== "rec" && (
        <span className={`absolute z-10 ${badge} bg-sale-100 text-sale-text font-extrabold rounded-md`}>
          -{pricing.discountPercent}%
        </span>
      )}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={firstImage.image} alt="" className="max-w-[70%] max-h-[70%] object-contain" />
    </div>
  );

  const title = (
    <h3
      className={`m-0 font-medium line-clamp-2 text-ink ${
        lg ? "text-[13px] leading-[1.35] h-[35px]" : "text-xs leading-[1.3] h-[31px]"
      }`}
    >
      {data.name}
    </h3>
  );

  const price = (
    <span className={`font-extrabold text-ink ${lg ? "text-[15px]" : "text-sm"}`}>
      {fmt(pricing.price)}
    </span>
  );
  const was = pricing.originalPrice ? (
    <span className={`text-ink-muted line-through ${lg ? "text-xs -mt-1" : "text-[11px] -mt-0.5"}`}>
      {fmt(pricing.originalPrice)}
    </span>
  ) : null;

  if (variant === "flash") {
    return (
      <article className={`h-full flex flex-col ${lg ? "gap-1.5" : "gap-1"}`}>
        <Link href={`/productDetails/${data.id}`} className={`flex flex-col ${lg ? "gap-1.5" : "gap-1"} text-ink`}>
          {image}
          {title}
          <div className="flex flex-col gap-px">
            {price}
            {was}
          </div>
          {stockPct && (
            <div className="flex flex-col gap-1">
              <span className={`text-ink-muted ${lg ? "text-xs" : "text-[11px]"}`}>
                {left === 0 ? "Sold out" : `${left} items left`}
              </span>
              <div className="h-1 rounded-[3px] bg-surface-line overflow-hidden">
                <div className="h-1 rounded-[3px] bg-sale" style={{ width: stockPct }} />
              </div>
            </div>
          )}
        </Link>
        {controls}
      </article>
    );
  }

  if (variant === "rec") {
    return (
      <article className="h-full bg-white rounded-xl p-2 flex flex-col gap-1.5">
        <Link href={`/productDetails/${data.id}`} className="flex flex-col gap-1.5 text-ink">
          {image}
          {title}
          {price}
        </Link>
        {controls}
      </article>
    );
  }

  // deal
  return (
    <article
      className={`h-full flex flex-col border border-surface-line rounded-xl bg-white ${lg ? "gap-1.5 p-2" : "gap-1 p-1.5"}`}
    >
      <Link href={`/productDetails/${data.id}`} className={`flex flex-col ${lg ? "gap-1.5" : "gap-1"} text-ink`}>
        {image}
        {title}
        {price}
        {was}
        {pricing.isFlash && stockPct && (
          <div className="h-1 rounded-[3px] bg-surface-line overflow-hidden" title={`${left} items left`}>
            <div className="h-1 rounded-[3px] bg-sale" style={{ width: stockPct }} />
          </div>
        )}
      </Link>
      {controls}
    </article>
  );
};


/**
 * − [qty] +  ·  cart button. Quantity starts at 1; the buttons and the box
 * change it (1 … max). The cart button adds that many, then resets to 1.
 */
const QtyCart: React.FC<{
  name: string;
  max: number;
  disabled: boolean;
  inCart: number;
  onAdd: (qty: number) => void;
  lg: boolean;
}> = ({ name, max, disabled, inCart, onAdd, lg }) => {
  const [qty, setQty] = useState<number | "">(1);
  const clamp = (n: number) => Math.max(1, Math.min(max, Math.floor(n) || 1));
  const n = qty === "" ? 1 : qty;
  const h = lg ? "h-8" : "h-7";
  const step = `${lg ? "w-7" : "w-6"} ${h} flex items-center justify-center text-ink disabled:text-ink-mist disabled:cursor-not-allowed hover:bg-surface-field`;

  if (disabled) {
    return (
      <div className={`mt-auto ${lg ? "h-8 text-xs" : "h-7 text-[11px]"} rounded-[9px] bg-surface-line text-ink-soft font-bold flex items-center justify-center`}>
        Sold out
      </div>
    );
  }

  return (
    <div className="mt-auto flex items-center gap-1.5">
      <div className={`flex items-center rounded-[9px] border border-surface-border overflow-hidden ${h}`}>
        <button type="button" className={step} onClick={() => setQty(clamp(n - 1))} disabled={n <= 1} aria-label={`Decrease quantity of ${name}`}>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden="true"><path d="M5 12h14" /></svg>
        </button>
        <input
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          value={qty}
          aria-label={`Quantity of ${name}`}
          onChange={(e) => {
            const digits = e.target.value.replace(/\D/g, "").slice(0, 2);
            setQty(digits === "" ? "" : Math.min(max, Number(digits)));
          }}
          onBlur={() => setQty(clamp(n))}
          onKeyDown={(e) => {
            if (e.key === "Enter") onAdd(clamp(n));
          }}
          className={`${lg ? "w-8 text-[13px]" : "w-6 text-xs"} ${h} text-center font-bold text-ink bg-white outline-none border-x border-surface-border focus:bg-brand-50`}
        />
        <button type="button" className={step} onClick={() => setQty(clamp(n + 1))} disabled={n >= max} aria-label={`Increase quantity of ${name}`}>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
        </button>
      </div>
      <button
        type="button"
        onClick={() => {
          onAdd(clamp(n));
          setQty(1);
        }}
        aria-label={`Add ${n} ${name} to cart${inCart ? ` (${inCart} in cart)` : ""}`}
        className={`ml-auto relative ${lg ? "w-8" : "w-7"} ${h} shrink-0 rounded-[9px] bg-brand hover:bg-brand-800 text-white flex items-center justify-center`}
      >
        <svg width={lg ? 16 : 14} height={lg ? 16 : 14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 8H6.2" />
          <circle cx="10" cy="20.5" r="1.3" />
          <circle cx="17" cy="20.5" r="1.3" />
        </svg>
        {inCart > 0 && (
          <span className="absolute -top-1.5 -right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-sale text-white text-[10px] font-bold flex items-center justify-center">
            {inCart}
          </span>
        )}
      </button>
    </div>
  );
};

export default ProductCard;

export { fmt as formatKes };
