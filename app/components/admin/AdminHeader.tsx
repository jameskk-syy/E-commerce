"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  MdMenu,
  MdStorefront,
  MdNotificationsNone,
} from "react-icons/md";
import { SafeUser } from "@/types";

interface AdminHeaderProps {
  currentUser?: SafeUser | null;
  onOpenMobile: () => void;
}

export default function AdminHeader({
  currentUser,
  onOpenMobile,
}: AdminHeaderProps) {
  const pathname = usePathname();

  // Compute breadcrumb title
  const getPageTitle = () => {
    if (pathname === "/admin") return "Overview & Analytics";
    if (pathname?.includes("/add-product")) return "Add New Product";
    if (pathname?.includes("/manage-products")) return "Product Inventory & Stock";
    if (pathname?.includes("/manage-orders")) return "Orders & Deliveries";
    if (pathname?.includes("/manage-banners")) return "Carousel Banners";
    return "Admin Console";
  };

  return (
    <header className="sticky top-0 z-20 w-full h-14 sm:h-16 bg-white/90 backdrop-blur-md border-b border-surface-line/80 px-3 sm:px-8 flex items-center justify-between gap-2">
      {/* Left: Mobile Toggle & Breadcrumbs */}
      <div className="flex items-center gap-2 sm:gap-3 min-w-0">
        <button
          onClick={onOpenMobile}
          className="lg:hidden p-2 rounded-xl border border-surface-line text-ink-soft hover:bg-surface-field transition"
          aria-label="Open Admin Menu"
        >
          <MdMenu className="text-xl" />
        </button>

        <div className="flex items-center gap-2 text-xs min-w-0">
          <Link
            href="/admin"
            className="font-bold text-ink-muted hover:text-ink-soft transition hidden sm:inline"
          >
            Admin
          </Link>
          <span className="text-surface-strong hidden sm:inline">/</span>
          <span className="font-extrabold text-ink text-sm sm:text-base tracking-tight truncate">
            {getPageTitle()}
          </span>
        </div>
      </div>

      {/* Right: Quick Actions */}
      <div className="flex items-center gap-2 sm:gap-4 shrink-0">
        {/* View Storefront Pill */}
        <Link
          href="/"
          className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-surface-line hover:border-ink-muted text-ink-soft text-xs font-bold transition shadow-2xs"
        >
          <MdStorefront className="text-sm text-ink-muted" />
          <span>Live Store</span>
        </Link>

        {/* User Avatar */}
        <div className="w-8 h-8 rounded-full bg-surface-field border border-surface-strong text-ink flex items-center justify-center font-bold text-xs select-none">
          {currentUser?.name ? currentUser.name.slice(0, 1).toUpperCase() : "A"}
        </div>
      </div>
    </header>
  );
}

