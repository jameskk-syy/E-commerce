"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { FiZap } from "react-icons/fi";
import Container from "../Container";

/** Horizontal category chips under the header (categories from the database). */
const CategoryChips: React.FC<{ categories: string[] }> = ({ categories }) => {
  const pathname = usePathname();
  const params = useSearchParams();
  const active = pathname === "/" ? params?.get("category") || "All" : null;
  const onFlash = pathname === "/flash-sales";
  // Only on browsing pages; cart, checkout, tracking and account pages stay compact.
  if (pathname !== "/" && !onFlash) return null;

  const chip = (on: boolean) =>
    `shrink-0 h-8 px-3 rounded-full text-[13px] font-semibold border flex items-center gap-1.5 transition ${
      on
        ? "bg-ink border-ink text-white"
        : "bg-white border-surface-border text-ink hover:border-ink-muted"
    }`;

  return (
    <div className="border-t border-surface-line">
      <Container>
        <nav
          aria-label="Categories"
          className="flex gap-2 overflow-x-auto py-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          <Link href="/flash-sales" className={chip(onFlash)}>
            <FiZap className={onFlash ? "text-flash" : "text-sale"} aria-hidden="true" />
            Flash Sales
          </Link>
          {categories.map((c) => (
            <Link
              key={c}
              href={c === "All" ? "/" : `/?category=${encodeURIComponent(c)}`}
              className={chip(active === c)}
              aria-current={active === c ? "page" : undefined}
            >
              {c}
            </Link>
          ))}
        </nav>
      </Container>
    </div>
  );
};

export default CategoryChips;
