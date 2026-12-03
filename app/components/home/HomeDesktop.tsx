"use client";

import React, { useRef } from "react";
import Link from "next/link";
import ProductCard from "../products/ProductCard";
import PagedProductGrid from "../products/PagedProductGrid";
import Countdown from "../products/Countdown";
import { categoryIcon } from "@/utils/categoryIcon";
import { HomeData, PROMO_STYLES, Banner } from "./homeTypes";

/** Desktop home, laid out exactly like the "Desktop home" design artboard. */
const HomeDesktop: React.FC<HomeData> = ({ categories, banners, flash, flashEndsAt, deals, recommended }) => {
  const [hero, ...promos] = banners;
  const cats = categories.filter((c) => c !== "All");

  return (
    <main className="w-[80%] mx-auto py-4 flex flex-col gap-4">
      {/* Hero row: category menu · banner · two promo cards */}
      <div className="flex flex-wrap gap-3">
        <nav aria-label="Categories" className="flex-[1_1_200px] max-w-[230px] bg-white rounded-xl p-1.5">
          {cats.slice(0, 8).map((c) => {
            const Icon = categoryIcon(c);
            return (
              <Link
                key={c}
                href={`/?category=${encodeURIComponent(c)}`}
                className="flex items-center gap-2.5 min-h-[36px] px-2.5 rounded-lg text-ink text-[13px] font-medium hover:bg-surface-field"
              >
                <Icon className="text-[17px] text-[#2B3A36]" aria-hidden="true" />
                {c}
              </Link>
            );
          })}
        </nav>

        <Hero banner={hero} />

        <div className="flex-[1_1_200px] max-w-[250px] flex flex-col gap-3">
          {promos.slice(0, 2).map((b, i) => (
            <Link
              key={b.id}
              href={b.link || "/"}
              className="flex-1 min-h-[130px] rounded-xl p-4 text-ink flex flex-col justify-between"
              style={{ background: PROMO_STYLES[i].bg }}
            >
              <span className="text-[11px] font-bold tracking-[0.08em] uppercase" style={{ color: PROMO_STYLES[i].label }}>
                {b.badge}
              </span>
              <span className="text-[17px] font-extrabold leading-[1.25]">{b.title}</span>
            </Link>
          ))}
        </div>
      </div>

      {flash.length > 0 && (
        <Rail
          id="d-flash"
          dark
          title="Flash Sales"
          right={flashEndsAt ? <Countdown to={flashEndsAt} /> : null}
          seeAll="/flash-sales"
        >
          {flash.map((p) => (
            <div key={p.id} className="snap-start shrink-0 w-[160px]">
              <ProductCard data={p} variant="flash" size="lg" />
            </div>
          ))}
        </Rail>
      )}

      {cats.length > 0 && (
        <section id="categories" aria-labelledby="d-cats" className="bg-white rounded-xl px-5 pt-4 pb-5 scroll-mt-32">
          <h2 id="d-cats" className="m-0 mb-3 text-lg font-extrabold">Shop by category</h2>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(120px,1fr))] gap-3">
            {cats.map((c, i) => {
              const Icon = categoryIcon(c);
              return (
                <Link
                  key={c}
                  href={`/?category=${encodeURIComponent(c)}`}
                  className="flex flex-col items-center gap-2 px-2 py-3.5 rounded-xl text-ink text-[13px] font-semibold text-center"
                  style={{ background: TILE_TINTS[i % TILE_TINTS.length] }}
                >
                  <Icon className="text-[30px]" aria-hidden="true" />
                  {c}
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {deals.length > 0 && (
        <Rail id="d-deals" title="Top deals this week" seeAll="/?sort=deals">
          {deals.map((p) => (
            <div key={p.id} className="snap-start shrink-0 w-[172px]">
              <ProductCard data={p} variant="deal" size="lg" />
            </div>
          ))}
        </Rail>
      )}

      {recommended.items.length > 0 && (
        <section id="recommended" aria-labelledby="d-rec" className="bg-white rounded-xl px-5 pt-3.5 pb-5 scroll-mt-32">
          <h2 id="d-rec" className="m-0 mb-3 text-lg font-extrabold">Recommended for you</h2>
          <PagedProductGrid
            {...recommended}
            query={{}}
            anchor="recommended"
            mode="pages"
            variant="deal"
            size="lg"
            className="grid grid-cols-[repeat(auto-fill,minmax(172px,1fr))] gap-3"
          />
        </section>
      )}
    </main>
  );
};

const TILE_TINTS = ["#E4F1EC", "#E5ECFB", "#FCEBDD", "#F1E9FB", "#FBF3D9", "#E4F1EC", "#E5ECFB", "#FCEBDD"];

const Hero: React.FC<{ banner?: Banner }> = ({ banner }) => (
  <div className="flex-[999_1_520px] min-w-0 min-h-[290px] rounded-xl bg-ink text-white p-8 box-border flex flex-col justify-center gap-3 relative overflow-hidden">
    <div aria-hidden="true" className="absolute -right-[60px] -top-10 w-[300px] h-[300px] rounded-full bg-brand" />
    {banner?.image ? (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={banner.image} alt="" className="absolute right-[50px] top-[60px] w-[160px] h-[160px] object-contain" />
    ) : null}
    <span className="relative text-xs font-bold tracking-[0.08em] uppercase text-flash">
      {banner?.badge || "Pay with M-Pesa"}
    </span>
    <h1 className="relative m-0 text-[32px] leading-[1.15] font-extrabold max-w-[400px]">
      {banner?.title || "Checkout in one tap with an M-Pesa prompt"}
    </h1>
    <Link
      href={banner?.link || "/#d-flash"}
      className="relative self-start bg-flash text-ink no-underline font-bold text-sm px-5 py-2.5 rounded-[10px]"
    >
      {banner?.discount || "Shop now"}
    </Link>
  </div>
);

const Rail: React.FC<{
  id: string;
  title: string;
  dark?: boolean;
  right?: React.ReactNode;
  seeAll: string;
  children: React.ReactNode;
}> = ({ id, title, dark, right, seeAll, children }) => {
  const ref = useRef<HTMLDivElement>(null);
  const go = (d: number) => ref.current?.scrollBy({ left: d * ref.current.clientWidth * 0.8, behavior: "smooth" });
  const arrow = `w-9 h-9 rounded-full flex items-center justify-center ${
    dark ? "border border-ink-line bg-transparent" : "border border-surface-border bg-white"
  }`;
  const stroke = dark ? "#FFFFFF" : "#14201C";

  return (
    <section id={id} aria-labelledby={`${id}-h`} className={`bg-white rounded-xl overflow-hidden scroll-mt-32 ${dark ? "" : "pt-3.5 pb-4"}`}>
      <div
        className={`flex flex-wrap gap-2.5 items-center justify-between ${
          dark ? "bg-ink text-white px-5 py-2.5" : "px-5 pb-3"
        }`}
      >
        <div className="flex items-center gap-2.5">
          {dark && (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="#F5C542" aria-hidden="true">
              <path d="M13 2L4 14h7l-1 8 9-12h-7z" />
            </svg>
          )}
          <h2 id={`${id}-h`} className="m-0 text-lg font-extrabold">{title}</h2>
          {right && (
            <span className="flex items-center gap-1 ml-3">
              <span className="text-xs text-ink-mist mr-1">Ends in</span>
              {right}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <Link href={seeAll} className={`font-semibold text-[13px] mr-1 underline ${dark ? "text-white" : "text-brand"}`}>
            See all
          </Link>
          <button type="button" onClick={() => go(-1)} aria-label={`Previous ${title}`} className={arrow}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
          </button>
          <button type="button" onClick={() => go(1)} aria-label={`Next ${title}`} className={arrow}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
          </button>
        </div>
      </div>
      <div
        ref={ref}
        className={`flex gap-3 overflow-x-auto snap-x snap-mandatory scroll-pl-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${
          dark ? "px-5 pt-3.5 pb-4" : "px-5"
        }`}
      >
        {children}
      </div>
    </section>
  );
};

export default HomeDesktop;
