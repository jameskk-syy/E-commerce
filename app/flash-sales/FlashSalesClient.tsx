"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FiChevronLeft, FiChevronRight, FiClock } from "react-icons/fi";
import Container from "../components/Container";
import ProductCard from "../components/products/ProductCard";
import Countdown from "../components/products/Countdown";
import { formatPrice } from "@/utils/formatPrice";
import { getPricing } from "@/utils/pricing";
import { useCart } from "@/hooks/useCart";

type Sort = "discount" | "price" | "stock" | "ending";

const timeOf = (iso: string) =>
  new Date(iso).toLocaleTimeString("en-KE", { hour: "2-digit", minute: "2-digit", hour12: false });

const dayOf = (iso: string) => {
  const d = new Date(iso);
  const today = new Date();
  const tomorrow = new Date(today.getTime() + 86400000);
  if (d.toDateString() === today.toDateString()) return "Later today";
  if (d.toDateString() === tomorrow.toDateString()) return "Tomorrow";
  return d.toLocaleDateString("en-KE", { weekday: "short", day: "numeric", month: "short" });
};

const FlashSalesClient: React.FC<{ live: any[]; upcoming: any[] }> = ({ live, upcoming }) => {
  const router = useRouter();
  const { cartTotalQty, cartTotalAmount } = useCart();

  // Time slots: "On now", then one per distinct upcoming start time.
  const slots = useMemo(() => {
    const starts = Array.from(new Set(upcoming.map((p) => p.flashSaleStart as string))).sort(
      (a, b) => new Date(a).getTime() - new Date(b).getTime()
    );
    return [
      ...(live.length ? [{ key: "now", time: "Now", sub: "On now", start: null as string | null }] : []),
      ...starts.map((s) => ({ key: s, time: timeOf(s), sub: dayOf(s), start: s })),
    ];
  }, [live, upcoming]);

  const [slotKey, setSlotKey] = useState(slots[0]?.key ?? "now");
  const [category, setCategory] = useState("All");
  const [sort, setSort] = useState<Sort>("discount");

  const slot = slots.find((s) => s.key === slotKey) ?? slots[0];
  const isLive = !slot || slot.key === "now";
  const pool = isLive ? live : upcoming.filter((p) => p.flashSaleStart === slot.start);

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(pool.map((p) => p.category as string))).sort()],
    [pool]
  );

  const items = useMemo(() => {
    const list = pool
      .filter((p) => category === "All" || p.category === category)
      .map((p) => ({ p, pr: getPricing(p) }));
    list.sort((a, b) => {
      if (sort === "price") return (a.p.flashSalePrice ?? a.pr.price) - (b.p.flashSalePrice ?? b.pr.price);
      if (sort === "stock") return (a.pr.flashRemaining ?? 1e9) - (b.pr.flashRemaining ?? 1e9);
      if (sort === "ending") return new Date(a.p.flashSaleEnd).getTime() - new Date(b.p.flashSaleEnd).getTime();
      return (b.pr.discountPercent ?? 0) - (a.pr.discountPercent ?? 0);
    });
    return list.map((x) => x.p);
  }, [pool, category, sort]);

  const soonestEnd = live.length
    ? live.map((p) => p.flashSaleEnd as string).sort((a, b) => new Date(a).getTime() - new Date(b).getTime())[0]
    : null;
  const timerTo = isLive ? soonestEnd : slot?.start ?? null;

  const chip = (on: boolean) =>
    `shrink-0 h-9 px-3.5 rounded-[18px] text-sm font-semibold border ${
      on ? "bg-brand border-brand text-white" : "bg-white border-surface-border text-ink hover:border-ink-muted"
    }`;

  return (
    <div className="pb-24 lg:pb-10">
      {/* Dark header with the big countdown */}
      <section className="bg-ink text-white">
        <Container>
          <div className="flex items-center justify-between pt-2">
            <Link href="/" aria-label="Back to home" className="w-11 h-11 rounded-xl flex items-center justify-center hover:bg-white/10">
              <FiChevronLeft className="text-[22px]" />
            </Link>
            <h1 className="flex items-center gap-2 text-lg sm:text-2xl font-extrabold">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="#F5C542" aria-hidden="true">
                <path d="M13 2L4 14h7l-1 8 9-12h-7z" />
              </svg>
              Flash Sales
            </h1>
            <span className="w-11" />
          </div>
          <div className="pt-3.5 pb-5 flex flex-col items-center gap-2.5">
            {timerTo ? (
              <>
                <span className="text-[13px] text-ink-mist">{isLive ? "Deals end in" : "Deals start in"}</span>
                <Countdown to={timerTo} size="lg" onDone={() => router.refresh()} />
              </>
            ) : (
              <span className="text-sm text-ink-mist py-4">No flash sales scheduled right now. Check back soon.</span>
            )}
          </div>
        </Container>
      </section>

      {/* Time slots */}
      {slots.length > 0 && (
        <div className="bg-white border-b border-surface-line">
          <Container>
            <nav aria-label="Sale times" className="flex gap-2 overflow-x-auto py-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {slots.map((s) => {
                const on = s.key === slot?.key;
                return (
                  <button
                    key={s.key}
                    type="button"
                    aria-pressed={on}
                    onClick={() => {
                      setSlotKey(s.key);
                      setCategory("All");
                    }}
                    className={`shrink-0 min-w-[96px] h-[52px] px-3.5 rounded-xl border flex flex-col items-center justify-center gap-px ${
                      on ? "bg-ink border-ink text-white" : "bg-white border-surface-border text-ink"
                    }`}
                  >
                    <span className="text-[15px] font-extrabold">{s.time}</span>
                    <span className="text-[11px] font-semibold">{s.sub}</span>
                  </button>
                );
              })}
            </nav>
          </Container>
        </div>
      )}

      <Container>
        {pool.length > 0 && (
          <>
            <nav aria-label="Filter by category" className="flex gap-2 overflow-x-auto pt-3 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {categories.map((c) => (
                <button key={c} type="button" aria-pressed={category === c} onClick={() => setCategory(c)} className={chip(category === c)}>
                  {c}
                </button>
              ))}
            </nav>
            <div className="flex items-center justify-between pt-2 pb-2.5">
              <span className="text-sm font-semibold text-ink-soft">
                {items.length} {items.length === 1 ? "deal" : "deals"}
              </span>
              <label className="flex items-center gap-1.5 text-[13px] text-ink-soft">
                Sort
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value as Sort)}
                  className="h-9 rounded-[10px] border border-surface-border bg-white px-2 text-[13px] font-semibold text-ink"
                >
                  <option value="discount">Biggest discount</option>
                  <option value="price">Lowest price</option>
                  {isLive && <option value="stock">Almost gone</option>}
                  {isLive && <option value="ending">Ending soonest</option>}
                </select>
              </label>
            </div>
          </>
        )}

        {isLive ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2.5">
            {items.map((p) => (
              <ProductCard key={p.id} data={p} variant="deal" size="lg" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2.5">
            {items.map((p) => {
              const was = Math.max(p.price, p.compareAtPrice ?? 0);
              const pct = Math.round((1 - p.flashSalePrice / was) * 100);
              return (
                <Link
                  key={p.id}
                  href={`/productDetails/${p.id}`}
                  className="bg-white rounded-[14px] border border-surface-line p-2 flex flex-col gap-1.5"
                >
                  <div className="relative rounded-[10px] bg-surface-field aspect-square">
                    {pct > 0 && (
                      <span className="absolute top-2 left-2 bg-sale-100 text-sale-text text-xs font-extrabold px-[7px] py-[3px] rounded-md">
                        -{pct}%
                      </span>
                    )}
                    {/* Images are inline data, kept light here */}
                    {p.images?.[0]?.image && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={p.images[0].image} alt="" className="absolute inset-0 w-full h-full object-contain p-3" />
                    )}
                  </div>
                  <span className="text-[13px] font-medium leading-[1.3] line-clamp-2 h-[34px]">{p.name}</span>
                  <span className="text-base font-extrabold">{formatPrice(p.flashSalePrice)}</span>
                  <span className="text-xs text-ink-muted line-through -mt-1">{formatPrice(was)}</span>
                  <span className="h-11 rounded-[10px] border border-brand text-brand text-[13px] font-bold flex items-center justify-center gap-1.5">
                    <FiClock aria-hidden="true" /> Starts {timeOf(p.flashSaleStart)}
                  </span>
                </Link>
              );
            })}
          </div>
        )}

        {slots.length === 0 && (
          <div className="my-8 bg-white rounded-2xl border border-surface-line p-10 text-center flex flex-col items-center gap-3">
            <h2 className="text-lg font-bold">No flash sales right now</h2>
            <p className="text-sm text-ink-soft max-w-sm">New limited-time deals appear here. Meanwhile, see today&apos;s top deals.</p>
            <Link href="/#deals" className="h-11 px-5 rounded-[10px] bg-brand text-white text-sm font-bold flex items-center">
              See top deals
            </Link>
          </div>
        )}
      </Container>

      {/* Phone: cart bar pinned to the bottom, as in the design */}
      {cartTotalQty > 0 && (
        <div className="lg:hidden fixed inset-x-0 bottom-0 z-30 bg-white border-t border-surface-line px-4 pt-2.5 pb-3.5 flex items-center justify-between gap-3">
          <div className="flex flex-col">
            <span className="text-xs text-ink-muted">{cartTotalQty} items in cart</span>
            <span className="text-[17px] font-extrabold">{formatPrice(cartTotalAmount)}</span>
          </div>
          <Link href="/checkout" className="h-12 px-[22px] rounded-xl bg-brand text-white font-bold text-[15px] flex items-center gap-2">
            Pay with M-Pesa <FiChevronRight aria-hidden="true" />
          </Link>
        </div>
      )}
    </div>
  );
};

export default FlashSalesClient;
