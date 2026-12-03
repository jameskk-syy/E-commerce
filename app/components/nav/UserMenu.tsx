"use client";

import React, { useCallback, useState, useRef, useEffect } from "react";
import Link from "next/link";
import { signOut } from "next-auth/react";
import { SafeUser } from "@/types";
import {
  FiUser,
  FiChevronDown,
  FiPackage,
  FiShield,
  FiLogOut,
  FiLogIn,
  FiUserPlus,
} from "react-icons/fi";

interface UserMenuProps {
  currentUser?: SafeUser | null;
}

const UserMenu: React.FC<UserMenuProps> = ({ currentUser }) => {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const toggleOpen = useCallback(() => {
    setIsOpen((prev) => !prev);
  }, []);

  // Close menu on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  const initials = currentUser?.name
    ? currentUser.name
        .split(" ")
        .map((n) => n[0])
        .slice(0, 2)
        .join("")
        .toUpperCase()
    : null;

  return (
    <div className="relative" ref={menuRef}>
      {/* Trigger Button */}
      <button
        type="button"
        onClick={toggleOpen}
        aria-label="User Menu"
        className={`
          flex items-center gap-2 p-1.5 sm:px-2.5 sm:py-1.5 rounded-full border transition-all cursor-pointer outline-none select-none
          ${
            isOpen
              ? "border-ink bg-surface-field"
              : "border-surface-line bg-white hover:border-surface-border hover:bg-surface-field"
          }
        `}
      >
        <div className="w-7 h-7 rounded-full bg-ink text-white flex items-center justify-center text-xs font-bold shrink-0">
          {initials ? initials : <FiUser className="text-xs" />}
        </div>

        <span className="hidden sm:inline text-xs font-bold text-ink max-w-[90px] truncate">
          {currentUser?.name ? currentUser.name.split(" ")[0] : "Account"}
        </span>

        <FiChevronDown
          className={`text-xs text-ink-muted transition-transform duration-200 ${
            isOpen ? "rotate-180 text-ink" : ""
          }`}
        />
      </button>

      {/* Popover Dropdown */}
      {isOpen && (
        <div
          className="
            absolute right-0 top-11 w-60 bg-white/95 backdrop-blur-xl rounded-2xl border border-surface-line shadow-xl py-2 z-50 text-xs animate-in fade-in slide-in-from-top-2 duration-150
          "
        >
          {currentUser ? (
            <>
              {/* User Header */}
              <div className="px-4 py-2.5 border-b border-surface-line mb-1">
                <span className="font-bold text-ink block truncate">
                  {currentUser.name || "Customer"}
                </span>
                <span className="text-[11px] text-ink-muted block truncate">
                  {currentUser.email}
                </span>
                {currentUser.role === "ADMIN" && (
                  <span className="inline-block mt-1 px-2 py-0.5 rounded text-[10px] font-extrabold bg-brand-50 text-brand border border-brand-200">
                    Administrator
                  </span>
                )}
              </div>

              {/* Admin Console Link (Admin Only) */}
              {currentUser.role === "ADMIN" && (
                <Link
                  href="/admin"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center gap-2.5 px-4 py-2 text-brand hover:bg-brand-50 font-bold transition"
                >
                  <FiShield className="text-sm" />
                  <span>Admin Dashboard</span>
                </Link>
              )}

              {/* My Orders */}
              <Link
                href="/orders"
                onClick={() => setIsOpen(false)}
                className="flex items-center gap-2.5 px-4 py-2 text-ink-soft hover:bg-surface-field font-semibold transition"
              >
                <FiPackage className="text-sm text-ink-muted" />
                <span>My Orders</span>
              </Link>

              {/* Divider */}
              <div className="my-1.5 border-t border-surface-line"></div>

              {/* Sign Out */}
              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  signOut({ callbackUrl: "/" });
                }}
                className="w-full flex items-center gap-2.5 px-4 py-2 text-sale hover:bg-sale-100 font-semibold transition text-left cursor-pointer"
              >
                <FiLogOut className="text-sm" />
                <span>Sign Out</span>
              </button>
            </>
          ) : (
            <>
              <div className="px-4 py-2 border-b border-surface-line mb-1">
                <span className="font-bold text-ink block">Welcome to Brooklyn Hub</span>
                <span className="text-[11px] text-ink-muted block">
                  Sign in to track orders & save items
                </span>
              </div>

              <Link
                href="/login"
                onClick={() => setIsOpen(false)}
                className="flex items-center gap-2.5 px-4 py-2 text-ink hover:bg-surface-field font-bold transition"
              >
                <FiLogIn className="text-sm text-ink-muted" />
                <span>Sign In</span>
              </Link>

              <Link
                href="/register"
                onClick={() => setIsOpen(false)}
                className="flex items-center gap-2.5 px-4 py-2 text-ink-soft hover:bg-surface-field font-semibold transition"
              >
                <FiUserPlus className="text-sm text-ink-muted" />
                <span>Create Customer Account</span>
              </Link>
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default UserMenu;
