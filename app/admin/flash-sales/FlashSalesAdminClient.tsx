"use client";

import React, { useMemo, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";
import { MdBolt, MdLocalOffer, MdSearch, MdSchedule, MdHistory } from "react-icons/md";
import DealEditorModal, { DealProduct } from "@/app/components/admin/DealEditorModal";
import { formatPrice } from "@/utils/formatPrice";
import { getPricing } from "@/utils/pricing";

type Row = DealProduct & {
  category: string;
  inStock: boolean;
  stockQuantity: number;
};

type Tab = "live" | "upcoming" | "discount" | "ended" | "all";

const fmtDate = (iso: string | null) =>
  iso
    ? new Date(iso).toLocaleString("en-KE", {
        day: "numeric",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "—";

const timeLeft = (iso: string | null) => {
  if (!iso) return "";
  const ms = new Date(iso).getTime() - Date.now();
  if (ms <= 0) return "now";
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  return h >= 48 ? `${Math.floor(h / 24)} days` : h > 0 ? `${h}h ${m}m` : `${m}m`;
};

const FlashSalesAdminClient: React.FC<{ products: Row[] }> = ({ products }) => {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("live");
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<Row | null>(null);

  const rows = useMemo(
    () => products.map((p) => ({ p, pr: getPricing(p) })),
    [products]
  );

  const counts = useMemo(() => {
    const c = { live: 0, upcoming: 0, discount: 0, ended: 0, all: rows.length };
    rows.forEach(({ pr }) => {
      if (pr.flashStatus === "live") c.live++;
      if (pr.flashStatus === "upcoming") c.upcoming++;
      if (pr.flashStatus === "ended" || pr.flashStatus === "soldout") c.ended++;
      if (!pr.isFlash && pr.discountPercent) c.discount++;
    });
    return c;
  }, [rows]);

  const visible = rows.filter(({ p, pr }) => {
    const q = search.trim().toLowerCase();
    if (q && !`${p.name} ${p.category}`.toLowerCase().includes(q)) return false;
    if (tab === "live") return pr.flashStatus === "live";
    if (tab === "upcoming") return pr.flashStatus === "upcoming";
    if (tab === "ended") return pr.flashStatus === "ended" || pr.flashStatus === "soldout";
    if (tab === "discount") return !pr.isFlash && !!pr.discountPercent;
    return true;
  });

  const endFlash = async (p: Row) => {
    if (!confirm(`End the flash sale on "${p.name}" now?`)) return;
    try {
      await axios.put(`/api/product/${p.id}/deal`, { flash: null });
      toast.success("Flash sale ended");
      router.refresh();
    } catch (err: any) {
      toast.error(err?.response?.data?.error || "Could not end the flash sale");
    }
  };

  const tabs: { key: Tab; label: string; icon: any }[] = [
    { key: "live", label: "Live now", icon: MdBolt },
    { key: "upcoming", label: "Scheduled", icon: MdSchedule },
    { key: "discount", label: "Discounted", icon: MdLocalOffer },
    { key: "ended", label: "Ended / sold out", icon: MdHistory },
    { key: "all", label: "All products", icon: MdSearch },
  ];

  return (
    <div className="w-full flex flex-col gap-3 sm:gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-ink">Flash sales &amp; deals</h1>
        <p className="text-xs sm:text-sm text-ink-muted">
          Put products on a timed flash sale or give them a discount. To add a new deal, open{" "}
          <button onClick={() => setTab("all")} className="font-bold text-ink underline">
            All products
          </button>{" "}
          and press <span className="font-bold">Set deal</span>.
        </p>
      </div>

      <div className="grid grid-cols-4 gap-2 sm:gap-3">
        {[
          ["Live flash sales", counts.live, "text-amber-700"],
          ["Scheduled", counts.upcoming, "text-sky-700"],
          ["Discounted items", counts.discount, "text-sale"],
          ["Ended / sold out", counts.ended, "text-ink-soft"],
        ].map(([label, n, cls]) => (
          <div key={label as string} className="bg-white rounded-xl sm:rounded-2xl border border-surface-line/80 p-2 sm:p-4 min-w-0">
            <p className="text-[10px] sm:text-xs font-semibold text-ink-muted leading-tight">{label}</p>
            <p className={`text-lg sm:text-2xl font-extrabold ${cls}`}>{n as number}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl border border-surface-line/80 overflow-hidden">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5 sm:gap-3 p-3 sm:p-4 border-b border-surface-field">
          <div className="flex gap-1 sm:gap-1.5 overflow-x-auto [scrollbar-width:none] sm:flex-wrap" role="tablist">
            {tabs.map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                role="tab"
                aria-selected={tab === key}
                onClick={() => setTab(key)}
                className={`shrink-0 inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-xl text-xs font-bold whitespace-nowrap transition ${
                  tab === key ? "bg-ink text-white" : "text-ink-soft hover:bg-surface-field"
                }`}
              >
                <Icon className="text-sm" />
                {label}
                <span className={tab === key ? "text-surface-strong" : "text-ink-muted"}>
                  {counts[key]}
                </span>
              </button>
            ))}
          </div>
          <label className="relative block lg:w-72">
            <span className="sr-only">Search products</span>
            <MdSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name or category"
              className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-surface-line text-sm outline-none focus:border-ink"
            />
          </label>
        </div>

        {/* Phones: compact cards */}
        <ul className="md:hidden m-0 p-0 list-none divide-y divide-surface-field">
          {visible.length === 0 ? (
            <li className="py-10 text-center text-xs text-ink-muted">
              {tab === "all" ? "No products match your search." : "Nothing here yet."}
            </li>
          ) : (
            visible.map(({ p, pr }) => (
              <li key={p.id} className="p-3 flex flex-col gap-1.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-[13px] font-bold text-ink truncate">{p.name}</div>
                    <div className="text-[11px] text-ink-muted">{p.category}</div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-xs font-extrabold text-ink">{formatPrice(pr.price)}</div>
                    {pr.originalPrice && (
                      <div className="text-[10px] text-ink-muted line-through">{formatPrice(pr.originalPrice)}</div>
                    )}
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-ink-soft">
                  {pr.flashStatus !== "none" ? (
                    <span className="inline-flex items-center gap-0.5 font-bold text-amber-800">
                      <MdBolt /> Flash {formatPrice(p.flashSalePrice || 0)}
                    </span>
                  ) : pr.discountPercent ? (
                    <span className="font-bold text-sale">-{pr.discountPercent}% off</span>
                  ) : (
                    <span className="text-ink-muted">No deal</span>
                  )}
                  {pr.flashStatus === "live" && <span>· ends in <b>{timeLeft(pr.flashEndsAt)}</b></span>}
                  {pr.flashStatus === "upcoming" && <span>· starts {fmtDate(pr.flashStartsAt)}</span>}
                  {pr.flashStatus !== "none" && (
                    <span>
                      · {p.flashSaleSold ?? 0}
                      {pr.flashTotal !== null ? ` / ${pr.flashTotal}` : ""} sold
                    </span>
                  )}
                </div>
                <div className="flex gap-1.5">
                  <button
                    onClick={() => setEditing(p)}
                    className="flex-1 h-8 inline-flex items-center justify-center gap-1 rounded-lg bg-amber-50 text-amber-800 border border-amber-200 text-[11px] font-bold"
                  >
                    <MdBolt /> {pr.flashStatus === "none" && !pr.discountPercent ? "Set deal" : "Edit deal"}
                  </button>
                  {(pr.flashStatus === "live" || pr.flashStatus === "upcoming") && (
                    <button
                      onClick={() => endFlash(p)}
                      className="flex-1 h-8 rounded-lg bg-sale-100 text-sale text-[11px] font-bold"
                    >
                      {pr.flashStatus === "live" ? "End now" : "Cancel"}
                    </button>
                  )}
                </div>
              </li>
            ))
          )}
        </ul>

        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-surface text-[11px] uppercase tracking-wider text-ink-muted">
              <tr>
                <th className="py-3 px-4">Product</th>
                <th className="py-3 px-4">Price now</th>
                <th className="py-3 px-4">Deal</th>
                <th className="py-3 px-4">Timing</th>
                <th className="py-3 px-4">Flash units</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-field">
              {visible.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-ink-muted">
                    {tab === "all" ? "No products match your search." : "Nothing here yet."}
                  </td>
                </tr>
              ) : (
                visible.map(({ p, pr }) => (
                  <tr key={p.id} className="hover:bg-surface/70">
                    <td className="py-3 px-4">
                      <span className="font-bold text-ink block max-w-xs truncate" title={p.name}>
                        {p.name}
                      </span>
                      <span className="text-[11px] text-ink-muted">{p.category}</span>
                    </td>
                    <td className="py-3 px-4 font-mono">
                      <span className="font-extrabold text-ink">{formatPrice(pr.price)}</span>
                      {pr.originalPrice && (
                        <span className="block text-[10px] text-ink-muted line-through">
                          {formatPrice(pr.originalPrice)}
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      {pr.flashStatus !== "none" ? (
                        <span className="inline-flex items-center gap-1 font-bold text-amber-800">
                          <MdBolt /> Flash {formatPrice(p.flashSalePrice || 0)}
                        </span>
                      ) : pr.discountPercent ? (
                        <span className="font-bold text-sale">-{pr.discountPercent}% off</span>
                      ) : (
                        <span className="text-ink-muted">None</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-ink-soft">
                      {pr.flashStatus === "live" && <>Ends in <b>{timeLeft(pr.flashEndsAt)}</b></>}
                      {pr.flashStatus === "upcoming" && <>Starts {fmtDate(pr.flashStartsAt)}</>}
                      {(pr.flashStatus === "ended" || pr.flashStatus === "soldout") && (
                        <>{pr.flashStatus === "soldout" ? "Sold out" : "Ended"} {fmtDate(pr.flashEndsAt)}</>
                      )}
                      {pr.flashStatus === "none" && "—"}
                    </td>
                    <td className="py-3 px-4 text-ink-soft">
                      {pr.flashStatus === "none"
                        ? "—"
                        : pr.flashTotal === null
                        ? `${p.flashSaleSold ?? 0} sold · no limit`
                        : `${p.flashSaleSold ?? 0} / ${pr.flashTotal} sold`}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex justify-end gap-1.5">
                        <button
                          onClick={() => setEditing(p)}
                          className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-amber-50 text-amber-800 hover:bg-amber-100 border border-amber-200 font-bold"
                        >
                          <MdBolt /> {pr.flashStatus === "none" && !pr.discountPercent ? "Set deal" : "Edit"}
                        </button>
                        {(pr.flashStatus === "live" || pr.flashStatus === "upcoming") && (
                          <button
                            onClick={() => endFlash(p)}
                            className="px-3 py-2 rounded-lg text-sale hover:bg-sale-100 font-bold"
                          >
                            {pr.flashStatus === "live" ? "End now" : "Cancel"}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {editing && (
        <DealEditorModal
          product={editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            router.refresh();
          }}
        />
      )}
    </div>
  );
};

export default FlashSalesAdminClient;
