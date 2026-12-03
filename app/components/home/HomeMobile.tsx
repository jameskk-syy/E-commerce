"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import ProductCard from "../products/ProductCard";
import PagedProductGrid from "../products/PagedProductGrid";
import Countdown from "../products/Countdown";
import { categoryIcon } from "@/utils/categoryIcon";
import { HomeData } from "./homeTypes";

const BANNER_BG = ["#14201C", "#E4F1EC", "#FCEBDD"];
const BANNER_LABEL = ["#F5C542", "#08523B", "#8F2D0C"];
const CAT_TINTS = ["#E4F1EC", "#E5ECFB", "#FCEBDD", "#F1E9FB", "#FBF3D9"];

/** Scrolls the banner rail so slide `i` sits at the left padding. */
function scrollToSlide(el: HTMLDivElement | null, i: number) {
  const card = el?.children[i] as HTMLElement | undefined;
  if (el && card) el.scrollTo({ left: card.offsetLeft - 16, behavior: "smooth" });
}

const noBar = "[scrollbar-width:none] [&::-webkit-scrollbar]:hidden";

/** Phone / tablet home, laid out like the "Main" (mobile) design artboard. */
const HomeMobile: React.FC<HomeData> = ({ categories, banners, flash, flashEndsAt, deals, recommended }) => {
  const cats = categories.filter((c) => c !== "All");
  const railRef = useRef<HTMLDivElement>(null);
  const [slide, setSlide] = useState(0);

  const slides =
    banners.length > 0
      ? banners.slice(0, 3)
      : [{ id: "default", title: "Checkout in one tap with an M-Pesa prompt", badge: "Pay with M-Pesa", link: "/#m-flash" }];

  const pausedUntil = useRef(0);

  const onScroll = () => {
    const el = railRef.current;
    if (!el) return;
    const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 4;
    const w = (el.firstElementChild as HTMLElement | null)?.offsetWidth || 1;
    setSlide(atEnd ? el.children.length - 1 : Math.round(el.scrollLeft / (w + 12)));
  };

  const goTo = (i: number) => scrollToSlide(railRef.current, i);

  // Auto-advance every 4.5s; pauses for 8s after the user touches the banners.
  const count = slides.length;
  useEffect(() => {
    if (count < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => {
      if (Date.now() < pausedUntil.current || document.hidden) return;
      setSlide((s) => {
        const next = (s + 1) % count;
        scrollToSlide(railRef.current, next);
        return next;
      });
    }, 4500);
    return () => clearInterval(t);
  }, [count]);

  const pause = () => {
    pausedUntil.current = Date.now() + 8000;
  };

  return (
    <main className="pb-4">
      {/* Promo banners */}
      <section aria-label="Promotions" className="pt-3">
        <div
          ref={railRef}
          onScroll={onScroll}
          onTouchStart={pause}
          onPointerDown={pause}
          onFocusCapture={pause}
          className={`flex gap-3 overflow-x-auto snap-x snap-mandatory px-4 scroll-pl-4 ${noBar}`}>
          {slides.map((b, i) => {
            const dark = i === 0;
            return (
              <Link
                key={b.id}
                href={b.link || "/"}
                className="snap-start shrink-0 w-[85%] max-w-[330px] h-[132px] rounded-[14px] p-4 flex flex-col justify-between relative overflow-hidden"
                style={{ background: BANNER_BG[i % 3], color: dark ? "#FFFFFF" : "#14201C" }}
              >
                {dark && <span aria-hidden="true" className="absolute -right-10 -top-10 w-40 h-40 rounded-full bg-brand" />}
                {b.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={b.image} alt="" className="absolute right-3 bottom-3 w-[84px] h-[84px] object-contain" />
                ) : null}
                <span className="relative text-[11px] font-bold tracking-[0.08em] uppercase" style={{ color: BANNER_LABEL[i % 3] }}>
                  {b.badge}
                </span>
                <span className="relative text-base font-extrabold leading-tight max-w-[62%]">{b.title}</span>
              </Link>
            );
          })}
        </div>
        {slides.length > 1 && (
          <div className="flex justify-center gap-0.5 pt-1">
            {slides.map((s, i) => (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  pause();
                  goTo(i);
                }}
                aria-label={`Show banner ${i + 1} of ${slides.length}`}
                aria-current={i === slide ? "true" : undefined}
                className="h-5 px-1 flex items-center"
              >
                <span className={`block h-1.5 rounded-full transition-all ${i === slide ? "w-4 bg-brand" : "w-1.5 bg-surface-strong"}`} />
              </button>
            ))}
          </div>
        )}
      </section>

      {flash.length > 0 && (
        <section id="m-flash" aria-labelledby="m-flash-h" className="mt-2 bg-white scroll-mt-28">
          <div className="bg-ink text-white px-4 py-2.5 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="#F5C542" aria-hidden="true"><path d="M13 2L4 14h7l-1 8 9-12h-7z" /></svg>
              <h2 id="m-flash-h" className="m-0 text-[15px] font-extrabold">Flash Sales</h2>
            </div>
            {flashEndsAt && (
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] text-ink-mist">Ends in</span>
                <Countdown to={flashEndsAt} size="xs" />
              </div>
            )}
          </div>
          <div className={`flex gap-2.5 overflow-x-auto snap-x px-4 pt-3 pb-3 scroll-pl-4 ${noBar}`}>
            {flash.map((p) => (
              <div key={p.id} className="snap-start shrink-0 w-[128px]">
                <ProductCard data={p} variant="flash" size="sm" />
              </div>
            ))}
          </div>
          <Link href="/flash-sales" className="flex items-center justify-center h-10 border-t border-surface-line text-[13px] font-semibold text-brand">
            See all flash deals ›
          </Link>
        </section>
      )}

      {cats.length > 0 && (
        <section id="categories" aria-labelledby="m-cats" className="mt-2 bg-white pt-3 pb-3.5 scroll-mt-28">
          <div className="flex items-center justify-between px-4 mb-2.5">
            <h2 id="m-cats" className="m-0 text-[15px] font-extrabold">Shop by category</h2>
            <Link href="/?category=All" className="text-[13px] font-semibold text-brand">See all</Link>
          </div>
          <div className={`flex gap-3 overflow-x-auto px-4 ${noBar}`}>
            {cats.map((c, i) => {
              const Icon = categoryIcon(c);
              return (
                <Link key={c} href={`/?category=${encodeURIComponent(c)}`} className="shrink-0 w-[64px] flex flex-col items-center gap-1.5 text-ink">
                  <span className="w-14 h-14 rounded-full flex items-center justify-center" style={{ background: CAT_TINTS[i % CAT_TINTS.length] }}>
                    <Icon className="text-[24px]" aria-hidden="true" />
                  </span>
                  <span className="text-[11px] font-semibold text-center leading-tight line-clamp-2">{c}</span>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {deals.length > 0 && (
        <section aria-labelledby="m-deals" className="mt-2 bg-white pt-3 pb-3.5">
          <div className="flex items-center justify-between px-4 mb-2.5">
            <h2 id="m-deals" className="m-0 text-[15px] font-extrabold">Top deals this week</h2>
            <Link href="/?sort=deals" className="text-[13px] font-semibold text-brand">See all</Link>
          </div>
          <div className={`flex gap-2.5 overflow-x-auto snap-x px-4 scroll-pl-4 ${noBar}`}>
            {deals.map((p) => (
              <div key={p.id} className="snap-start shrink-0 w-[140px]">
                <ProductCard data={p} variant="deal" size="sm" />
              </div>
            ))}
          </div>
        </section>
      )}

      {recommended.items.length > 0 && (
        <section aria-labelledby="m-rec" className="pt-3 px-4">
          <h2 id="m-rec" className="m-0 mb-2.5 text-[15px] font-extrabold">Recommended for you</h2>
          <PagedProductGrid
            {...recommended}
            query={{}}
            mode="infinite"
            variant="rec"
            size="sm"
            className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5"
          />
        </section>
      )}
    </main>
  );
};

export default HomeMobile;
