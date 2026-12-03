"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import ProductCard from "./ProductCard";

interface PagedProductGridProps {
  /** Products for `page`, rendered on the server. */
  items: any[];
  page: number;
  pageCount: number;
  total: number;
  /** Current query (without page), used for page links and loading more. */
  query: Record<string, string>;
  /** Page the links point to ("/" by default) and the section to land on. */
  basePath?: string;
  anchor?: string;
  /** pages: numbered links. infinite: load as you scroll. auto: links on desktop, scroll on mobile. */
  mode?: "pages" | "infinite" | "auto";
  variant?: "deal" | "rec";
  size?: "sm" | "lg";
  className: string;
}

const DESKTOP = "(min-width: 1024px)";

const PagedProductGrid: React.FC<PagedProductGridProps> = ({
  items: firstItems,
  page,
  pageCount,
  total,
  query,
  basePath = "/",
  anchor,
  mode = "auto",
  variant = "deal",
  size = "lg",
  className,
}) => {
  const [items, setItems] = useState(firstItems);
  const [loaded, setLoaded] = useState(page);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const sentinel = useRef<HTMLDivElement>(null);
  const qs = JSON.stringify(query);

  // New server page or new filters: start again from what the server sent.
  useEffect(() => {
    setItems(firstItems);
    setLoaded(page);
    setFailed(false);
  }, [firstItems, page, qs]);

  const hasMore = loaded < pageCount;

  const loadMore = useCallback(async () => {
    if (loading || !hasMore) return;
    setLoading(true);
    setFailed(false);
    try {
      const params = new URLSearchParams({ ...JSON.parse(qs), page: String(loaded + 1) });
      const res = await fetch(`/api/products?${params}`);
      if (!res.ok) throw new Error(String(res.status));
      const data = await res.json();
      setItems((prev) => {
        const seen = new Set(prev.map((p) => p.id));
        return [...prev, ...data.items.filter((p: any) => !seen.has(p.id))];
      });
      setLoaded(data.page);
    } catch {
      setFailed(true);
    } finally {
      setLoading(false);
    }
  }, [loading, hasMore, loaded, qs]);

  // Infinite scroll: watch the sentinel below the grid (mobile only in "auto").
  useEffect(() => {
    if (mode === "pages" || !hasMore || failed) return;
    const el = sentinel.current;
    if (!el) return;
    if (mode === "auto" && window.matchMedia(DESKTOP).matches) return;
    const io = new IntersectionObserver((e) => e[0].isIntersecting && loadMore(), { rootMargin: "600px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, [mode, hasMore, failed, loadMore]);

  const href = (p: number) => {
    const params = new URLSearchParams(query);
    if (p > 1) params.set("page", String(p));
    const s = params.toString();
    return `${basePath}${s ? `?${s}` : ""}${anchor ? `#${anchor}` : ""}`;
  };

  // In "auto" the desktop shows only the server page; extra scroll-loaded items are mobile-only.
  const showPages = mode !== "infinite" && pageCount > 1;
  const showScroll = mode !== "pages";

  return (
    <>
      <div className={className}>
        {items.map((p, i) => (
          <div key={p.id} className={mode === "auto" && i >= firstItems.length ? "lg:hidden" : "contents"}>
            <ProductCard data={p} variant={variant} size={size} />
          </div>
        ))}
      </div>

      {showPages && (
        <Pagination page={page} pageCount={pageCount} total={total} href={href} className={mode === "auto" ? "hidden lg:flex" : "flex"} />
      )}

      {showScroll && (
        <div ref={sentinel} className={`${mode === "auto" ? "lg:hidden" : ""} py-4 flex justify-center text-xs text-ink-muted`}>
          {loading ? (
            <span className="flex items-center gap-2" role="status">
              <span className="w-4 h-4 rounded-full border-2 border-surface-line border-t-brand animate-spin" aria-hidden="true" />
              Loading more…
            </span>
          ) : failed ? (
            <button type="button" onClick={loadMore} className="h-9 px-4 rounded-[9px] border border-surface-border text-ink text-[13px] font-semibold">
              Couldn’t load more · Retry
            </button>
          ) : hasMore ? (
            <button type="button" onClick={loadMore} className="h-9 px-4 rounded-[9px] border border-surface-border text-ink text-[13px] font-semibold">
              Load more
            </button>
          ) : total > 0 ? (
            <span>You’ve seen all {total} products</span>
          ) : null}
        </div>
      )}
    </>
  );
};

/** Numbered pages: ‹ 1 … 4 5 6 … 12 › */
const Pagination: React.FC<{
  page: number;
  pageCount: number;
  total: number;
  href: (p: number) => string;
  className: string;
}> = ({ page, pageCount, total, href, className }) => {
  const nums: (number | "…")[] = [];
  for (let p = 1; p <= pageCount; p++) {
    if (p === 1 || p === pageCount || Math.abs(p - page) <= 1) nums.push(p);
    else if (nums[nums.length - 1] !== "…") nums.push("…");
  }
  const box = "min-w-[36px] h-9 px-2.5 rounded-[9px] text-[13px] font-semibold flex items-center justify-center";
  const from = (page - 1) * 24 + 1;

  return (
    <nav aria-label="Pages" className={`${className} flex-wrap items-center justify-between gap-3 pt-4`}>
      <span className="text-xs text-ink-muted">
        Showing {Math.min(from, total)}–{Math.min(page * 24, total)} of {total}
      </span>
      <div className="flex items-center gap-1.5">
        {page > 1 ? (
          <Link href={href(page - 1)} className={`${box} border border-surface-border text-ink hover:border-ink-muted`} aria-label="Previous page">‹</Link>
        ) : (
          <span className={`${box} border border-surface-line text-ink-mist`} aria-hidden="true">‹</span>
        )}
        {nums.map((n, i) =>
          n === "…" ? (
            <span key={`e${i}`} className="px-1 text-ink-muted">…</span>
          ) : n === page ? (
            <span key={n} aria-current="page" className={`${box} bg-ink text-white`}>{n}</span>
          ) : (
            <Link key={n} href={href(n)} className={`${box} border border-surface-border text-ink hover:border-ink-muted`}>{n}</Link>
          )
        )}
        {page < pageCount ? (
          <Link href={href(page + 1)} className={`${box} border border-surface-border text-ink hover:border-ink-muted`} aria-label="Next page">›</Link>
        ) : (
          <span className={`${box} border border-surface-line text-ink-mist`} aria-hidden="true">›</span>
        )}
      </div>
    </nav>
  );
};

export default PagedProductGrid;
