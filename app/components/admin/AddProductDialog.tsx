"use client";

import React, { useEffect, useRef, useState } from "react";
import axios from "axios";
import Image from "next/image";
import toast from "react-hot-toast";
import { MdAdd, MdClose } from "react-icons/md";
import { FiUpload, FiX } from "react-icons/fi";

interface CategoryOption {
  id: string;
  name: string;
}

interface AddProductDialogProps {
  open: boolean;
  onClose: () => void;
  /** Called after the product is saved (e.g. to refresh a list). */
  onCreated?: () => void;
}

const fileToBase64 = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = (error) => reject(error);
  });

const field =
  "w-full px-3.5 py-2.5 bg-surface border border-surface-line rounded-xl text-base sm:text-xs font-medium text-ink focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-brand/20 focus:border-brand transition";
const label = "block text-xs font-bold text-ink mb-1.5";

/** "Add New Product" dialog, shared by the dashboard, products page and sidebar. */
const AddProductDialog: React.FC<AddProductDialogProps> = ({ open, onClose, onCreated }) => {
  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [brand, setBrand] = useState("");
  const [category, setCategory] = useState("");
  const [price, setPrice] = useState("0.0");
  const [stock, setStock] = useState("0");
  const [image, setImage] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);

  // Load categories each time the dialog opens.
  useEffect(() => {
    if (!open) return;
    axios
      .get("/api/category?all=true")
      .then((res) => {
        if (Array.isArray(res.data)) {
          setCategories(res.data);
          setCategory((c) => c || res.data[0]?.name || "");
        }
      })
      .catch((err) => console.warn("Could not load categories:", err));
  }, [open]);

  // Escape closes; focus the panel when it opens.
  useEffect(() => {
    if (!open) return;
    panelRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && !saving && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, saving, onClose]);

  if (!open) return null;

  const reset = () => {
    setName("");
    setDescription("");
    setBrand("");
    setPrice("0.0");
    setStock("0");
    setImage(null);
  };

  const onImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setImage(await fileToBase64(file));
      toast.success("Product image ready");
    } catch {
      toast.error("Failed to read image file");
    }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return toast.error("Please enter a product name");
    if (!category) return toast.error("Please select a category");
    if (!image) return toast.error("Please upload a product image");

    setSaving(true);
    try {
      await axios.post("/api/product", {
        name: name.trim(),
        description: description.trim() || name.trim(),
        brand: brand.trim() || "General",
        category,
        price: parseFloat(price || "0"),
        stockQuantity: parseInt(stock || "0", 10),
        images: [{ color: "Standard", colorCode: "#000000", image }],
      });
      toast.success("Product created successfully!");
      reset();
      onClose();
      onCreated?.();
    } catch (err: any) {
      console.error(err);
      toast.error(err?.response?.data?.error || "Failed to create product");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-ink/50 backdrop-blur-xs">
      <div className="absolute inset-0" onClick={() => !saving && onClose()} aria-hidden="true" />
      <div
        ref={panelRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-product-title"
        className="relative bg-white w-full max-w-2xl rounded-t-2xl sm:rounded-2xl p-4 sm:p-8 shadow-2xl border border-surface-line flex flex-col max-h-[92vh] overflow-y-auto outline-none"
      >
        <div className="flex items-center justify-between pb-3 sm:pb-4 border-b border-surface-field mb-4 sm:mb-6">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-brand-50 text-brand flex items-center justify-center">
              <MdAdd className="text-2xl" />
            </div>
            <div>
              <h3 id="add-product-title" className="font-extrabold text-base sm:text-lg text-ink">
                Add New Product
              </h3>
              <p className="text-[11px] text-ink-muted">Price and stock can be updated later with Add Stock.</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            aria-label="Close"
            className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-surface-field text-ink-muted hover:text-ink-soft transition"
          >
            <MdClose className="text-lg" />
          </button>
        </div>

        <form onSubmit={submit} className="space-y-3.5 sm:space-y-4">
          <div>
            <label htmlFor="ap-name" className={label}>
              Product name <span className="text-sale">*</span>
            </label>
            <input id="ap-name" type="text" placeholder="e.g. Smart TV 43&quot; Full HD" value={name} onChange={(e) => setName(e.target.value)} required className={field} />
          </div>

          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            <div>
              <label htmlFor="ap-cat" className={label}>
                Category <span className="text-sale">*</span>
              </label>
              <select id="ap-cat" value={category} onChange={(e) => setCategory(e.target.value)} required className={`${field} cursor-pointer`}>
                {categories.length === 0 ? (
                  <option value="General">General (Default)</option>
                ) : (
                  categories.map((c) => (
                    <option key={c.id} value={c.name}>
                      {c.name}
                    </option>
                  ))
                )}
              </select>
            </div>
            <div>
              <label htmlFor="ap-brand" className={label}>Brand</label>
              <input id="ap-brand" type="text" placeholder="e.g. Samsung" value={brand} onChange={(e) => setBrand(e.target.value)} className={field} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            <div>
              <label htmlFor="ap-price" className={label}>Selling price (KES)</label>
              <input id="ap-price" type="number" step="0.01" min="0" inputMode="decimal" value={price} onChange={(e) => setPrice(e.target.value)} className={field} />
            </div>
            <div>
              <label htmlFor="ap-stock" className={label}>Initial stock</label>
              <input id="ap-stock" type="number" min="0" inputMode="numeric" value={stock} onChange={(e) => setStock(e.target.value)} className={field} />
            </div>
          </div>

          <div>
            <label htmlFor="ap-desc" className={label}>Description</label>
            <textarea id="ap-desc" rows={3} placeholder="Key features, specifications, warranty…" value={description} onChange={(e) => setDescription(e.target.value)} className={`${field} resize-none`} />
          </div>

          <div>
            <span className={label}>
              Product image <span className="text-sale">*</span>
            </span>
            {image ? (
              <div className="relative w-full h-36 sm:h-40 bg-surface rounded-2xl border border-surface-line overflow-hidden flex items-center justify-center">
                <Image src={image} alt="Uploaded preview" fill unoptimized className="object-contain p-2" />
                <button
                  type="button"
                  onClick={() => setImage(null)}
                  aria-label="Remove image"
                  className="absolute top-2 right-2 w-8 h-8 rounded-full bg-ink/80 text-white flex items-center justify-center hover:bg-sale transition"
                >
                  <FiX className="text-sm" />
                </button>
              </div>
            ) : (
              <label className="w-full h-28 sm:h-32 rounded-2xl border-2 border-dashed border-surface-line hover:border-brand bg-surface/70 hover:bg-surface flex flex-col items-center justify-center cursor-pointer transition">
                <FiUpload className="text-2xl text-ink-muted mb-2" />
                <span className="text-xs font-bold text-ink-soft">Upload product image</span>
                <span className="text-[10px] text-ink-muted mt-0.5">PNG, JPG or WebP</span>
                <input type="file" accept="image/*" onChange={onImage} className="sr-only" />
              </label>
            )}
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-3 sm:pt-4 border-t border-surface-field">
            <button type="button" onClick={onClose} disabled={saving} className="px-4 py-2.5 rounded-xl text-xs font-bold text-ink-soft hover:bg-surface-field transition">
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 rounded-xl text-xs font-bold bg-brand hover:bg-brand-800 text-white transition disabled:opacity-50 flex items-center gap-2 shadow-sm"
            >
              {saving && <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
              Create Product
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddProductDialog;
