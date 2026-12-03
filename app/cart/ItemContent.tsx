"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { FiMinus, FiPlus, FiTrash2 } from "react-icons/fi";
import { CartProductType } from "../productDetails/ProductDetailsComponent";
import { formatPrice } from "@/utils/formatPrice";
import { useCart } from "@/hooks/useCart";

interface ItemContentProp {
  item: CartProductType;
}

/** One compact cart row: image, name, quantity stepper, line total, remove. */
const ItemContent: React.FC<ItemContentProp> = ({ item }) => {
  const { removeProductFromCart, handleCartQtyIncrease, handleCartQtyDecrease } = useCart();
  const img = item.selectedImg?.image || "/placeholder.png";

  return (
    <article className="flex items-center gap-3 sm:gap-4 px-3 sm:px-4 py-3">
      <Link
        href={`/productDetails/${item.id}`}
        className="relative shrink-0 w-16 h-16 rounded-xl bg-surface-field overflow-hidden"
      >
        <Image
          src={img}
          alt={item.name}
          fill
          sizes="64px"
          unoptimized={img.startsWith("data:")}
          className="object-contain p-1.5"
        />
      </Link>

      <div className="flex-1 min-w-0 flex flex-col gap-1">
        <div className="flex items-start gap-2">
          <Link
            href={`/productDetails/${item.id}`}
            className="flex-1 min-w-0 truncate text-sm sm:text-[15px] font-semibold text-ink hover:text-brand"
          >
            {item.name}
          </Link>
          <button
            type="button"
            onClick={() => removeProductFromCart(item)}
            aria-label={`Remove ${item.name}`}
            className="sm:hidden -mt-2 -mr-2 w-10 h-10 shrink-0 rounded-lg flex items-center justify-center text-ink-muted hover:bg-surface-field"
          >
            <FiTrash2 />
          </button>
        </div>
        <span className="text-xs text-ink-soft truncate">
          {item.selectedImg?.color && item.selectedImg.color !== "Default" ? `${item.selectedImg.color} · ` : ""}
          {formatPrice(item.price)} each
        </span>

        {/* Phone: stepper + total under the name */}
        <div className="flex sm:hidden items-center justify-between pt-0.5">
          <span className="text-[15px] font-extrabold">{formatPrice(item.price * item.quantity)}</span>
          <Stepper item={item} onDec={handleCartQtyDecrease} onInc={handleCartQtyIncrease} />
        </div>
      </div>

      {/* Desktop: stepper, total, remove in a line */}
      <div className="hidden sm:block">
        <Stepper item={item} onDec={handleCartQtyDecrease} onInc={handleCartQtyIncrease} />
      </div>
      <span className="hidden sm:block w-28 text-right text-base font-extrabold tabular-nums">
        {formatPrice(item.price * item.quantity)}
      </span>
      <button
        type="button"
        onClick={() => removeProductFromCart(item)}
        aria-label={`Remove ${item.name}`}
        className="hidden sm:flex w-11 h-11 shrink-0 rounded-xl items-center justify-center text-ink-muted hover:text-sale hover:bg-sale-100"
      >
        <FiTrash2 />
      </button>
    </article>
  );
};

const Stepper: React.FC<{
  item: CartProductType;
  onDec: (p: CartProductType) => void;
  onInc: (p: CartProductType) => void;
}> = ({ item, onDec, onInc }) => (
  <div role="group" aria-label={`Quantity of ${item.name}`} className="flex items-center h-10 rounded-full border border-surface-border">
    <button
      type="button"
      onClick={() => onDec(item)}
      aria-label="Decrease quantity"
      className="w-10 h-10 rounded-l-full flex items-center justify-center hover:bg-surface-field"
    >
      <FiMinus />
    </button>
    <span className="min-w-[1.75rem] text-center text-sm font-bold tabular-nums" aria-live="polite">
      {item.quantity}
    </span>
    <button
      type="button"
      onClick={() => onInc(item)}
      aria-label="Increase quantity"
      className="w-10 h-10 rounded-r-full flex items-center justify-center hover:bg-surface-field"
    >
      <FiPlus />
    </button>
  </div>
);

export default ItemContent;
