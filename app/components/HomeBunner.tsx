"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";

interface HomeBunnerProps {
  banners?: any[];
}

/**
 * Dark hero banner from the design (#14201C with a green circle).
 * Slides come from Admin › Carousel Banners; with none, a default M-Pesa slide shows.
 */
const HomeBunner: React.FC<HomeBunnerProps> = ({ banners = [] }) => {
  const slides =
    banners && banners.length > 0
      ? banners
      : [
          {
            id: "default",
            badge: "Pay with M-Pesa",
            title: "Checkout in one tap with an M-Pesa prompt",
            subtitle: null,
            link: "/#products-section",
            image: null,
          },
        ];
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = setInterval(() => setCurrent((p) => (p + 1) % slides.length), 6000);
    return () => clearInterval(timer);
  }, [slides.length]);

  const b = slides[current] || slides[0];

  return (
    <div className="relative h-full min-h-[300px] lg:min-h-[340px] rounded-2xl bg-ink text-white overflow-hidden">
      <div aria-hidden="true" className="absolute -right-16 -top-10 w-[360px] h-[360px] rounded-full bg-brand" />

      <div className="relative h-full p-7 sm:p-10 flex items-center gap-6">
        <div className="flex-1 min-w-0 flex flex-col gap-3.5 max-w-[460px]">
          {b.badge && (
            <span className="text-[13px] font-bold tracking-[0.08em] uppercase text-flash">{b.badge}</span>
          )}
          <h1 className="m-0 text-3xl sm:text-[40px] leading-[1.1] font-extrabold">{b.title}</h1>
          {b.subtitle && <p className="text-[15px] text-ink-mist leading-relaxed">{b.subtitle}</p>}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              href={b.link || "/#products-section"}
              className="bg-flash text-ink font-bold text-[15px] px-[22px] py-[13px] rounded-[10px] hover:brightness-95"
            >
              Shop now
            </Link>
            {b.discount && (
              <span className="px-3 py-2 rounded-[10px] border border-white/25 text-sm font-extrabold">{b.discount}</span>
            )}
          </div>
        </div>

        {b.image ? (
          // Banner images can be inline base64, so a plain <img> is used.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={b.image}
            alt=""
            className="hidden sm:block relative w-[40%] max-w-[300px] max-h-[260px] object-contain drop-shadow-2xl"
          />
        ) : (
          <svg aria-hidden="true" className="hidden sm:block relative shrink-0" width="190" height="190" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="0.9" strokeLinecap="round" strokeLinejoin="round">
            <path d="M7 2h10a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zM11 18h2" />
          </svg>
        )}
      </div>

      {slides.length > 1 && (
        <div className="absolute bottom-4 left-7 sm:left-10 flex gap-1.5">
          {slides.map((s: any, i: number) => (
            <button
              key={s.id ?? i}
              type="button"
              onClick={() => setCurrent(i)}
              aria-label={`Show banner ${i + 1}`}
              aria-current={current === i}
              className="h-6 flex items-center"
            >
              <span className={`block h-1.5 rounded-full transition-all ${current === i ? "w-[18px] bg-flash" : "w-1.5 bg-white/40"}`} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default HomeBunner;
