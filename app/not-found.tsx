"use client";

import React from "react";
import Link from "next/link";
import { FiArrowLeft, FiShoppingBag, FiHome, FiSearch } from "react-icons/fi";
import { HideChrome } from "./components/layout/AppChrome";

export default function NotFound() {
  return (
    <div
      data-not-found
      className="min-h-screen w-full bg-white flex flex-col justify-between p-6 sm:p-10"
    >
      <HideChrome />

      {/* Top Header / Brand */}
      <div className="w-full max-w-4xl mx-auto flex items-center justify-between pb-6 border-b border-surface-line">
        <Link href="/" className="flex items-center gap-2 group">
          <div className="w-8 h-8 rounded-xl bg-ink text-white flex items-center justify-center font-extrabold text-xs tracking-tighter group-hover:bg-brand transition">
            TH
          </div>
          <span className="font-extrabold text-lg tracking-tight text-ink">
            tech<span className="text-brand">hub</span>
          </span>
        </Link>

        <Link
          href="/"
          className="text-xs font-semibold text-ink-muted hover:text-ink transition flex items-center gap-1.5"
        >
          <FiArrowLeft />
          <span>Back to store</span>
        </Link>
      </div>

      {/* Center 404 Hero Content */}
      <div className="w-full max-w-lg mx-auto py-12 flex flex-col items-center text-center">
        {/* Minimalist 404 Tag */}
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-surface-field text-ink-soft mb-6">
          <span className="w-2 h-2 rounded-full bg-sale-1000"></span>
          <span>Error 404 &bull; Page Not Found</span>
        </div>

        {/* Large Aesthetic 404 Number */}
        <h1 className="text-7xl sm:text-8xl font-black tracking-tighter text-ink mb-3 font-sans">
          4<span className="text-brand">0</span>4
        </h1>

        <h2 className="text-xl sm:text-2xl font-extrabold text-ink tracking-tight mb-2">
          Lost in cyberspace?
        </h2>

        <p className="text-xs sm:text-sm text-ink-muted max-w-sm mb-8 leading-relaxed">
          The page or product you were looking for doesn&apos;t exist, has been removed, or was relocated.
        </p>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center gap-3 w-full max-w-sm">
          <Link
            href="/"
            className="
              w-full
              py-3
              px-5
              rounded-xl
              bg-ink
              hover:bg-ink
              text-white
              text-xs
              font-bold
              transition
              shadow-sm
              flex
              items-center
              justify-center
              gap-2
            "
          >
            <FiHome className="text-sm" />
            <span>Return to Homepage</span>
          </Link>

          <Link
            href="/cart"
            className="
              w-full
              py-3
              px-5
              rounded-xl
              bg-surface-field
              hover:bg-surface-line
              text-ink
              text-xs
              font-bold
              transition
              flex
              items-center
              justify-center
              gap-2
            "
          >
            <FiShoppingBag className="text-sm" />
            <span>View Your Bag</span>
          </Link>
        </div>

        {/* Quick Links Suggestions */}
        <div className="mt-12 pt-8 border-t border-surface-line w-full">
          <span className="text-[11px] font-bold uppercase tracking-wider text-ink-muted block mb-3">
            Popular Categories
          </span>
          <div className="flex flex-wrap items-center justify-center gap-2">
            {[
              { label: "Smartphones", query: "Phone" },
              { label: "Laptops", query: "Laptop" },
              { label: "Smart Watches", query: "Watch" },
              { label: "Accessories", query: "Accessories" },
            ].map((cat) => (
              <Link
                key={cat.query}
                href={`/?category=${cat.query}`}
                className="px-3 py-1.5 rounded-lg border border-surface-line text-xs font-medium text-ink-soft hover:border-ink hover:text-ink transition"
              >
                {cat.label}
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Footer Minimal Notice */}
      <div className="w-full max-w-4xl mx-auto pt-6 border-t border-surface-line text-center text-xs text-ink-muted flex flex-col sm:flex-row items-center justify-between gap-2">
        <span>&copy; {new Date().getFullYear()} Brooklyn Hub Kenya. All rights reserved.</span>
        <div className="flex items-center gap-4 text-xs font-semibold text-ink-muted">
          <Link href="/" className="hover:text-ink transition">Store</Link>
          <Link href="/cart" className="hover:text-ink transition">Cart</Link>
          <Link href="/login" className="hover:text-ink transition">Account</Link>
        </div>
      </div>
    </div>
  );
}

