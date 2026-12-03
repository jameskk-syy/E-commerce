"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FiHome, FiGrid, FiShoppingCart, FiUser } from "react-icons/fi";
import { useCart } from "@/hooks/useCart";

/** Phone / tablet bottom tab bar from the mobile design. */
const BottomNav = () => {
  const pathname = usePathname() || "/";
  const { cartTotalQty } = useCart();

  const tabs = [
    { href: "/", label: "Home", Icon: FiHome, on: pathname === "/" },
    { href: "/#categories", label: "Categories", Icon: FiGrid, on: false },
    { href: "/cart", label: "Cart", Icon: FiShoppingCart, on: pathname.startsWith("/cart"), badge: cartTotalQty },
    { href: "/orders", label: "Account", Icon: FiUser, on: pathname.startsWith("/orders") },
  ];

  return (
    <nav
      aria-label="Main"
      className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-surface-line grid grid-cols-4 pb-[env(safe-area-inset-bottom)]"
    >
      {tabs.map(({ href, label, Icon, on, badge }) => (
        <Link
          key={label}
          href={href}
          aria-current={on ? "page" : undefined}
          className={`h-14 flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold ${on ? "text-brand" : "text-ink-muted"}`}
        >
          <span className="relative flex">
            <Icon className="text-[20px]" aria-hidden="true" />
            {badge ? (
              <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-sale text-white text-[10px] font-bold flex items-center justify-center">
                {badge}
              </span>
            ) : null}
          </span>
          {label}
        </Link>
      ))}
    </nav>
  );
};

export default BottomNav;
