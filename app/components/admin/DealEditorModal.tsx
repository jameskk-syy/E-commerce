"use client";

import React, { useMemo, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { MdBolt, MdClose, MdLocalOffer } from "react-icons/md";
import { formatPrice } from "@/utils/formatPrice";
import { getFlashStatus } from "@/utils/pricing";

export interface DealProduct {
  id: string;
  name: string;
  price: number;
  compareAtPrice?: number | null;
  flashSalePrice?: number | null;
  flashSaleStart?: string | Date | null;
  flashSaleEnd?: string | Date | null;
  flashSaleStock?: number | null;
  flashSaleSold?: number | null;
}

interface DealEditorModalProps {
  product: DealProduct;
  onClose: () => void;
  onSaved: (updated: any) => void;
}

// <input type="datetime-local"> wants local "YYYY-MM-DDTHH:mm".
const toLocalInput = (d?: string | Date | null) => {
  if (!d) return "";
  const date = new Date(d);
  if (Number.isNaN(date.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}`;
};

const pct = (now: number, was: number) =>
  was > 0 && now < was ? Math.round((1 - now / was) * 100) : null;

const inputCls =
  "w-full p-2.5 border border-surface-strong rounded-xl bg-white text-sm outline-none focus:border-ink focus:ring-2 focus:ring-surface-field font-mono";
const labelCls = "text-xs font-bold text-ink-soft block mb-1";

const DealEditorModal: React.FC<DealEditorModalProps> = ({ product, onClose, onSaved }) => {
  const [compareAt, setCompareAt] = useState(
    product.compareAtPrice != null ? String(product.compareAtPrice) : ""
  );
  const [flashOn, setFlashOn] = useState(product.flashSalePrice != null);
  const [flashPrice, setFlashPrice] = useState(
    product.flashSalePrice != null ? String(product.flashSalePrice) : ""
  );
  const [start, setStart] = useState(toLocalInput(product.flashSaleStart) || toLocalInput(new Date()));
  const [end, setEnd] = useState(
    toLocalInput(product.flashSaleEnd) || toLocalInput(new Date(Date.now() + 24 * 3600 * 1000))
  );
  const [stock, setStock] = useState(
    product.flashSaleStock != null ? String(product.flashSaleStock) : ""
  );
  const [resetSold, setResetSold] = useState(false);
  const [saving, setSaving] = useState(false);

  const status = getFlashStatus(product);
  const sold = product.flashSaleSold ?? 0;
  const discountPct = pct(product.price, Number(compareAt) || 0);
  const flashPct = useMemo(() => {
    const was = Math.max(product.price, Number(compareAt) || 0);
    return pct(Number(flashPrice) || 0, was);
  }, [product.price, compareAt, flashPrice]);

  const startNowFor = (hours: number) => {
    const now = new Date();
    setStart(toLocalInput(now));
    setEnd(toLocalInput(new Date(now.getTime() + hours * 3600 * 1000)));
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const body: any = { compareAtPrice: compareAt.trim() === "" ? null : Number(compareAt) };
      body.flash = flashOn
        ? {
            price: Number(flashPrice),
            start: start ? new Date(start).toISOString() : null,
            end: end ? new Date(end).toISOString() : null,
            stock: stock.trim() === "" ? null : Number(stock),
          }
        : null;
      if (flashOn && resetSold) body.resetSold = true;
      const res = await axios.put(`/api/product/${product.id}/deal`, body);
      toast.success("Deal saved");
      onSaved(res.data);
    } catch (err: any) {
      toast.error(err?.response?.data?.error || "Could not save the deal");
    } finally {
      setSaving(false);
    }
  };

  const statusChip: Record<string, string> = {
    live: "bg-brand-100 text-brand-800",
    upcoming: "bg-sky-100 text-sky-800",
    soldout: "bg-amber-100 text-amber-800",
    ended: "bg-surface-line text-ink-soft",
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/50 backdrop-blur-xs">
      <form
        onSubmit={save}
        className="bg-white w-full max-w-lg rounded-2xl p-6 shadow-2xl border border-surface-line flex flex-col gap-5 max-h-[92vh] overflow-y-auto"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h2 className="text-lg font-extrabold text-ink">Discount &amp; flash sale</h2>
            <p className="text-xs text-ink-muted truncate" title={product.name}>
              {product.name} · selling price{" "}
              <span className="font-bold text-ink">{formatPrice(product.price)}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-10 h-10 shrink-0 rounded-xl hover:bg-surface-field flex items-center justify-center text-ink-muted"
          >
            <MdClose className="text-xl" />
          </button>
        </div>

        {/* Discount */}
        <section className="rounded-2xl border border-surface-line p-4 flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <MdLocalOffer className="text-sale" />
            <h3 className="font-bold text-sm text-ink">Discount</h3>
          </div>
          <div>
            <label htmlFor="deal-compare" className={labelCls}>
              Original price (was), KES
            </label>
            <input
              id="deal-compare"
              type="number"
              min="0"
              step="0.01"
              value={compareAt}
              onChange={(e) => setCompareAt(e.target.value)}
              placeholder="Leave empty for no discount"
              className={inputCls}
            />
            <p className="text-[11px] text-ink-muted mt-1">
              {discountPct
                ? `Customers see ${formatPrice(product.price)} with ${formatPrice(
                    Number(compareAt)
                  )} crossed out (-${discountPct}%). It also appears in “Top deals”.`
                : "Must be higher than the selling price. To change the selling price, use Add Stock."}
            </p>
          </div>
        </section>

        {/* Flash sale */}
        <section className="rounded-2xl border border-surface-line p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <MdBolt className="text-amber-500 text-lg" />
              <h3 className="font-bold text-sm text-ink">Flash sale</h3>
              {status !== "none" && (
                <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${statusChip[status]}`}>
                  {status === "soldout" ? "sold out" : status}
                </span>
              )}
            </div>
            <label className="flex items-center gap-2 text-xs font-bold text-ink-soft cursor-pointer">
              <input
                type="checkbox"
                checked={flashOn}
                onChange={(e) => setFlashOn(e.target.checked)}
                className="w-4 h-4 accent-ink"
              />
              {flashOn ? "On" : "Off"}
            </label>
          </div>

          {flashOn && (
            <>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="deal-flash-price" className={labelCls}>
                    Flash price, KES
                  </label>
                  <input
                    id="deal-flash-price"
                    type="number"
                    min="1"
                    step="0.01"
                    required
                    value={flashPrice}
                    onChange={(e) => setFlashPrice(e.target.value)}
                    className={inputCls}
                  />
                  {flashPct && <p className="text-[11px] font-bold text-sale mt-1">-{flashPct}% off</p>}
                </div>
                <div>
                  <label htmlFor="deal-flash-stock" className={labelCls}>
                    Units at flash price
                  </label>
                  <input
                    id="deal-flash-stock"
                    type="number"
                    min="1"
                    step="1"
                    value={stock}
                    onChange={(e) => setStock(e.target.value)}
                    placeholder="No limit"
                    className={inputCls}
                  />
                  {product.flashSaleStock != null && (
                    <p className="text-[11px] text-ink-muted mt-1">{sold} sold so far</p>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <span className="text-[11px] font-semibold text-ink-muted self-center">Start now for:</span>
                {[
                  ["6 hours", 6],
                  ["24 hours", 24],
                  ["3 days", 72],
                  ["1 week", 168],
                ].map(([label, h]) => (
                  <button
                    type="button"
                    key={label as string}
                    onClick={() => startNowFor(h as number)}
                    className="px-3 py-1.5 rounded-lg border border-surface-line text-[11px] font-bold text-ink-soft hover:border-ink-muted"
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="deal-start" className={labelCls}>
                    Starts
                  </label>
                  <input
                    id="deal-start"
                    type="datetime-local"
                    required
                    value={start}
                    onChange={(e) => setStart(e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label htmlFor="deal-end" className={labelCls}>
                    Ends
                  </label>
                  <input
                    id="deal-end"
                    type="datetime-local"
                    required
                    value={end}
                    onChange={(e) => setEnd(e.target.value)}
                    className={inputCls}
                  />
                </div>
              </div>

              {sold > 0 && (
                <label className="flex items-center gap-2 text-xs text-ink-soft cursor-pointer">
                  <input
                    type="checkbox"
                    checked={resetSold}
                    onChange={(e) => setResetSold(e.target.checked)}
                    className="w-4 h-4 accent-ink"
                  />
                  Reset “sold” count to 0 (for a new sale)
                </label>
              )}
              <p className="text-[11px] text-ink-muted">
                During the sale the product shows on the Flash Sales row and page with a countdown. When
                it ends or the units run out, the normal price returns automatically.
              </p>
            </>
          )}
        </section>

        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl text-sm font-bold text-ink-soft hover:bg-surface-field"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2.5 rounded-xl text-sm font-bold bg-brand text-white hover:bg-brand-800 disabled:opacity-60"
          >
            {saving ? "Saving…" : "Save deal"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default DealEditorModal;
