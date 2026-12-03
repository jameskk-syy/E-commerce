"use client";

import React, { useState, useCallback, useEffect } from "react";
import axios from "axios";
import { useRouter, useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import Image from "next/image";
import { formatPrice } from "@/utils/formatPrice";
import AdminPagination from "@/app/components/admin/AdminPagination";
import {
  MdDns,
  MdAdd,
  MdDelete,
  MdSearch,
  MdCheckCircle,
  MdWarning,
  MdBlock,
  MdClose,
  MdAddShoppingCart,
  MdVisibility,
  MdVisibilityOff,
  MdLayers,
  MdCategory,
  MdOutlineImage,
  MdBolt,
} from "react-icons/md";
import DealEditorModal from "@/app/components/admin/DealEditorModal";
import AddProductDialog from "@/app/components/admin/AddProductDialog";
import { getPricing } from "@/utils/pricing";

interface ManageProductsClientProps {
  products?: any[];
}


const getProductImage = (images: any): string => {
  if (!images) return "";
  if (Array.isArray(images) && images.length > 0) {
    return images[0]?.image || "";
  }
  if (typeof images === "string") {
    try {
      const parsed = JSON.parse(images);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed[0]?.image || "";
      }
      return images;
    } catch {
      return images;
    }
  }
  return "";
};

const ManageProductsClient: React.FC<ManageProductsClientProps> = ({
  products: initialProducts = [],
}) => {
  const router = useRouter();

  // Paginated Data & Stats from API
  const [products, setProducts] = useState<any[]>(initialProducts.slice(0, 8));
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(initialProducts.length);
  const [loading, setLoading] = useState(false);

  // Statistics
  const [stats, setStats] = useState({
    totalProducts: initialProducts.length,
    totalUnits: initialProducts.reduce((sum, p) => sum + (p.stockQuantity || 0), 0),
    inStockCount: initialProducts.filter((p) => p.inStock && (p.stockQuantity || 0) > 0).length,
    lowStockCount: initialProducts.filter((p) => (p.stockQuantity || 0) > 0 && (p.stockQuantity || 0) <= 5).length,
    outOfStockCount: initialProducts.filter((p) => !p.inStock || (p.stockQuantity || 0) === 0).length,
  });

  // Search & Filter state
  const [searchTerm, setSearchTerm] = useState("");
  const [stockFilter, setStockFilter] = useState<string>("all");
  // Dialog states
  const [isAddProductOpen, setIsAddProductOpen] = useState(false);
  const [restockProduct, setRestockProduct] = useState<any | null>(null);

  // /admin/manage-products?add=1 (sidebar "Add Product") opens the Add dialog.
  const searchParams = useSearchParams();
  const wantsAdd = searchParams?.get("add") === "1";
  useEffect(() => {
    if (!wantsAdd) return;
    setIsAddProductOpen(true);
    router.replace("/admin/manage-products", { scroll: false });
  }, [wantsAdd, router]);



  // Restock Dialog Form State
  const [restockQty, setRestockQty] = useState("10");
  const [buyingPrice, setBuyingPrice] = useState("0.0");
  const [sellingPrice, setSellingPrice] = useState("0.0");
  const [isSubmittingRestock, setIsSubmittingRestock] = useState(false);

  // Discount / flash sale editor
  const [dealProduct, setDealProduct] = useState<any | null>(null);

  // Fetch paginated products from backend API (8 per page)
  const fetchProducts = useCallback(async (page: number, search: string, filter: string) => {
    setLoading(true);
    try {
      const res = await axios.get("/api/product", {
        params: {
          page,
          limit: 8,
          search: search.trim(),
          stockFilter: filter,
        },
      });

      if (res.data) {
        setProducts(res.data.products || []);
        setTotalCount(res.data.totalCount || 0);
        setTotalPages(res.data.totalPages || 1);
        setCurrentPage(res.data.currentPage || 1);
        if (res.data.stats) {
          setStats(res.data.stats);
        }
      }
    } catch (err) {
      console.error("Failed to load paginated products:", err);
      toast.error("Failed to load products");
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch on mount or when page/filter changes
  useEffect(() => {
    fetchProducts(currentPage, searchTerm, stockFilter);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fetchProducts, currentPage, stockFilter]);

  // Debounced search handling
  useEffect(() => {
    const timer = setTimeout(() => {
      setCurrentPage(1);
      fetchProducts(1, searchTerm, stockFilter);
    }, 350);

    return () => clearTimeout(timer);
  }, [searchTerm, stockFilter, fetchProducts]);


  // Open Restock Dialog
  const handleOpenRestock = (product: any) => {
    setRestockProduct(product);
    setRestockQty("10");
    setBuyingPrice("0.0");
    setSellingPrice(String(product.price || "0.0"));
  };

  // Submit Restock & Price update
  const handleSubmitRestock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!restockProduct) return;

    const unitsToAdd = parseInt(restockQty, 10);
    if (isNaN(unitsToAdd) || unitsToAdd <= 0) {
      toast.error("Please enter a valid number of units to add");
      return;
    }

    const updatedSelling = parseFloat(sellingPrice || "0");
    if (isNaN(updatedSelling) || updatedSelling < 0) {
      toast.error("Please enter a valid selling price");
      return;
    }

    setIsSubmittingRestock(true);
    try {
      await axios.put("/api/product", {
        id: restockProduct.id,
        addStock: unitsToAdd,
        price: updatedSelling,
      });

      toast.success(
        `Added ${unitsToAdd} units to stock! Selling price set to ${formatPrice(
          updatedSelling
        )}.`
      );
      setRestockProduct(null);
      fetchProducts(currentPage, searchTerm, stockFilter);
      router.refresh();
    } catch (err: any) {
      console.error(err);
      toast.error(err?.response?.data?.error || "Failed to update stock");
    } finally {
      setIsSubmittingRestock(false);
    }
  };

  // Toggle inStock availability
  const handleToggleStock = async (id: string, currentInStock: boolean) => {
    try {
      await axios.put("/api/product", {
        id,
        inStock: !currentInStock,
      });
      toast.success("Product visibility updated");
      fetchProducts(currentPage, searchTerm, stockFilter);
      router.refresh();
    } catch (err) {
      console.error(err);
      toast.error("Failed to toggle product status");
    }
  };

  // Delete product
  const handleDeleteProduct = async (id: string, name: string) => {
    if (!window.confirm(`Are you sure you want to delete "${name}"?`)) return;

    try {
      await axios.delete(`/api/product/${id}`);
      toast.success("Product deleted successfully");
      fetchProducts(currentPage, searchTerm, stockFilter);
      router.refresh();
    } catch (err) {
      console.error(err);
      toast.error("Failed to delete product");
    }
  };

  return (
    <div className="w-full space-y-3 sm:space-y-6">
      {/* Top Header & Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 pb-3 sm:pb-6 border-b border-surface-line">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2.5 h-2.5 rounded-full bg-brand animate-pulse" />
            <h1 className="text-xl sm:text-2xl font-extrabold text-ink tracking-tight">
              Products & Inventory Stock
            </h1>
          </div>
          <p className="hidden sm:block text-xs text-ink-muted font-medium">
            Manage live catalog items, stock purchases, selling prices, and availability with backend 8-per-page pagination.
          </p>
        </div>

        <button
          onClick={() => setIsAddProductOpen(true)}
          className="inline-flex justify-center items-center gap-2 px-5 py-2.5 rounded-xl bg-brand text-white font-bold text-xs hover:bg-brand-800 transition shadow-sm active:scale-95 cursor-pointer shrink-0"
        >
          <MdAdd className="text-base" />
          <span>Add New Product</span>
        </button>
      </div>

      {/* KPI Statistic Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-surface-line/80 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] sm:text-[11px] font-bold text-ink-muted uppercase tracking-wider">
              Total SKUs
            </span>
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-brand-50 text-brand flex items-center justify-center">
              <MdDns className="text-base sm:text-lg" />
            </div>
          </div>
          <div className="text-xl sm:text-2xl font-extrabold text-ink">
            {stats.totalProducts}
          </div>
          <span className="text-[10px] text-ink-muted mt-1 block truncate">
            Cataloged items
          </span>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-surface-line/80 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] sm:text-[11px] font-bold text-ink-muted uppercase tracking-wider">
              Units In Stock
            </span>
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-brand-50 text-brand flex items-center justify-center">
              <MdLayers className="text-base sm:text-lg" />
            </div>
          </div>
          <div className="text-xl sm:text-2xl font-extrabold text-ink">
            {stats.totalUnits.toLocaleString()}
          </div>
          <span className="text-[10px] text-brand font-bold mt-1 block truncate">
            Total physical inventory
          </span>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-surface-line/80 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] sm:text-[11px] font-bold text-ink-muted uppercase tracking-wider">
              Healthy Stock
            </span>
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
              <MdCheckCircle className="text-base sm:text-lg" />
            </div>
          </div>
          <div className="text-xl sm:text-2xl font-extrabold text-ink">
            {stats.inStockCount}
          </div>
          <span className="text-[10px] text-ink-muted mt-1 block truncate">
            &gt; 5 units available
          </span>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-surface-line/80 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] sm:text-[11px] font-bold text-ink-muted uppercase tracking-wider">
              Low Stock Alert
            </span>
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
              <MdWarning className="text-base sm:text-lg" />
            </div>
          </div>
          <div className="text-xl sm:text-2xl font-extrabold text-ink">
            {stats.lowStockCount}
          </div>
          <span className="text-[10px] text-amber-600 font-bold mt-1 block truncate">
            1 to 5 units remaining
          </span>
        </div>

        <div className="col-span-2 lg:col-span-1 bg-white p-4 sm:p-5 rounded-2xl border border-surface-line/80 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] sm:text-[11px] font-bold text-ink-muted uppercase tracking-wider">
              Out of Stock
            </span>
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-sale-100 text-sale flex items-center justify-center">
              <MdBlock className="text-base sm:text-lg" />
            </div>
          </div>
          <div className="text-xl sm:text-2xl font-extrabold text-sale">
            {stats.outOfStockCount}
          </div>
          <span className="hidden sm:block text-[10px] text-sale font-medium mt-1 truncate">
            Zero inventory or disabled
          </span>
        </div>
      </div>

      {/* Main Table Container */}
      <div className="bg-white rounded-2xl border border-surface-line/80 shadow-xs overflow-hidden">
        {/* Controls Bar */}
        <div className="p-3 sm:p-5 border-b border-surface-field flex flex-col md:flex-row md:items-center justify-between gap-2.5 sm:gap-4">
          {/* Search */}
          <div className="relative w-full md:w-80">
            <MdSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted text-base" />
            <input
              type="text"
              placeholder="Search by name, category, brand, ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-surface border border-surface-line rounded-xl text-xs text-ink focus:outline-hidden focus:ring-2 focus:ring-brand/20 focus:border-brand transition"
            />
          </div>

          {/* Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
            {[
              { id: "all", label: "All Items" },
              { id: "in_stock", label: "In Stock" },
              { id: "low_stock", label: "Low Stock (≤5)" },
              { id: "out_of_stock", label: "Out of Stock" },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => {
                  setStockFilter(tab.id);
                  setCurrentPage(1);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition whitespace-nowrap cursor-pointer ${
                  stockFilter === tab.id
                    ? "bg-ink text-white shadow-xs"
                    : "bg-surface-field text-ink-soft hover:bg-surface-line"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Phones: one compact card per product */}
        <ul className="md:hidden m-0 p-0 list-none divide-y divide-surface-field">
          {loading && products.length === 0 ? (
            <li className="py-10 text-center text-xs font-bold text-ink-muted">Loading products…</li>
          ) : products.length === 0 ? (
            <li className="py-10 text-center text-xs font-bold text-ink-muted">No products found</li>
          ) : (
            products.map((p) => {
              const qty = p.stockQuantity ?? 0;
              const isLow = qty > 0 && qty <= 5;
              const isOut = qty === 0 || !p.inStock;
              const imgSrc = getProductImage(p.images);
              const pr = getPricing(p);
              return (
                <li key={p.id} className="p-3 flex flex-col gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="w-12 h-12 rounded-xl bg-surface-field border border-surface-line/80 overflow-hidden shrink-0 relative flex items-center justify-center">
                      {imgSrc ? (
                        <Image src={imgSrc} alt="" fill sizes="48px" className="object-contain p-1" />
                      ) : (
                        <MdOutlineImage className="text-ink-muted text-xl" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-[13px] font-extrabold text-ink truncate">{p.name}</div>
                      <div className="text-[11px] text-ink-muted truncate">
                        {p.category || "Unassigned"}
                        {p.brand ? ` · ${p.brand}` : ""}
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5 mt-0.5">
                        <span className="font-extrabold text-xs text-ink">{formatPrice(pr.price)}</span>
                        {pr.originalPrice && (
                          <span className="text-[10px] text-ink-muted line-through">{formatPrice(pr.originalPrice)}</span>
                        )}
                        {pr.flashStatus === "live" ? (
                          <span className="text-[10px] font-bold text-amber-700">⚡ Flash</span>
                        ) : pr.discountPercent ? (
                          <span className="text-[10px] font-bold text-sale">-{pr.discountPercent}%</span>
                        ) : null}
                      </div>
                    </div>
                    <span
                      className={`shrink-0 font-mono text-[10px] font-bold px-1.5 py-0.5 rounded-md ${
                        isOut ? "bg-sale-100 text-sale-text" : isLow ? "bg-amber-100 text-amber-800" : "bg-brand-100 text-brand-800"
                      }`}
                    >
                      {qty} units
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleOpenRestock(p)}
                      className="flex-1 h-8 rounded-lg bg-brand-50 text-brand-800 border border-brand-200 text-[11px] font-bold flex items-center justify-center gap-1"
                    >
                      <MdAddShoppingCart className="text-sm" /> Stock
                    </button>
                    <button
                      type="button"
                      onClick={() => setDealProduct(p)}
                      className="flex-1 h-8 rounded-lg bg-amber-50 text-amber-800 border border-amber-200 text-[11px] font-bold flex items-center justify-center gap-1"
                    >
                      <MdBolt className="text-sm" /> Deal
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleStock(p.id, p.inStock)}
                      aria-label={p.inStock ? `Hide ${p.name} from storefront` : `Show ${p.name} on storefront`}
                      className="w-8 h-8 rounded-lg bg-surface-field text-ink-soft flex items-center justify-center"
                    >
                      {p.inStock ? <MdVisibility className="text-base" /> : <MdVisibilityOff className="text-base text-ink-muted" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteProduct(p.id, p.name)}
                      aria-label={`Delete ${p.name}`}
                      className="w-8 h-8 rounded-lg bg-sale-100 text-sale flex items-center justify-center"
                    >
                      <MdDelete className="text-base" />
                    </button>
                  </div>
                </li>
              );
            })
          )}
        </ul>

        {/* Data Table (tablet and desktop) */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface/70 border-b border-surface-field text-[11px] font-bold text-ink-muted uppercase tracking-wider">
                <th className="py-3.5 px-4">Product Details</th>
                <th className="py-3.5 px-4">Category</th>
                <th className="py-3.5 px-4">Brand</th>
                <th className="py-3.5 px-4">Selling Price</th>
                <th className="py-3.5 px-4">Current Stock</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-field text-xs">
              {loading && products.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-14 text-center text-ink-muted">
                    <span className="w-6 h-6 border-2 border-brand/30 border-t-brand rounded-full animate-spin inline-block mb-2" />
                    <p className="font-bold text-ink-soft text-xs">
                      Loading products...
                    </p>
                  </td>
                </tr>
              ) : products.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-14 text-center text-ink-muted">
                    <MdDns className="mx-auto text-4xl mb-2 text-surface-strong" />
                    <p className="font-bold text-ink-soft text-sm">
                      No products found
                    </p>
                    <p className="text-[11px] mt-0.5">
                      {searchTerm
                        ? "Try adjusting your search or stock filters"
                        : "Click 'Add New Product' above to catalog your first product"}
                    </p>
                  </td>
                </tr>
              ) : (
                products.map((p) => {
                  const qty = p.stockQuantity ?? 0;
                  const isLow = qty > 0 && qty <= 5;
                  const isOut = qty === 0 || !p.inStock;
                  const imgSrc = getProductImage(p.images);

                  return (
                    <tr
                      key={p.id}
                      className="hover:bg-surface/70 transition group"
                    >
                      {/* Product Name & Thumbnail */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 rounded-xl bg-surface-field border border-surface-line/80 overflow-hidden shrink-0 relative flex items-center justify-center">
                            {imgSrc ? (
                              <Image
                                src={imgSrc}
                                alt={p.name}
                                fill
                                sizes="48px"
                                className="object-contain p-1"
                              />
                            ) : (
                              <MdOutlineImage className="text-ink-muted text-xl" />
                            )}
                          </div>
                          <div className="min-w-0 max-w-xs">
                            <span
                              className="font-extrabold text-ink text-xs block truncate"
                              title={p.name}
                            >
                              {p.name}
                            </span>
                            <span className="font-mono text-[10px] text-ink-muted">
                              SKU: {p.id.slice(0, 10)}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Category */}
                      <td className="py-3.5 px-4">
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-surface-field text-ink-soft font-semibold text-[11px]">
                          <MdCategory className="text-[10px] text-ink-muted" />
                          <span>{p.category || "Unassigned"}</span>
                        </span>
                      </td>

                      {/* Brand */}
                      <td className="py-3.5 px-4 text-ink-soft font-medium">
                        {p.brand || "—"}
                      </td>

                      {/* Selling Price (+ active deal) */}
                      <td className="py-3.5 px-4 text-xs">
                        {(() => {
                          const pr = getPricing(p);
                          return (
                            <div className="flex flex-col gap-0.5">
                              <span className="font-extrabold text-ink font-mono">
                                {formatPrice(pr.price)}
                              </span>
                              {pr.originalPrice && (
                                <span className="font-mono text-[10px] text-ink-muted line-through">
                                  {formatPrice(pr.originalPrice)}
                                </span>
                              )}
                              {pr.flashStatus === "live" ? (
                                <span className="text-[10px] font-bold text-amber-700">⚡ Flash live</span>
                              ) : pr.flashStatus === "upcoming" ? (
                                <span className="text-[10px] font-bold text-sky-700">⚡ Flash scheduled</span>
                              ) : pr.discountPercent ? (
                                <span className="text-[10px] font-bold text-sale">-{pr.discountPercent}% discount</span>
                              ) : null}
                            </div>
                          );
                        })()}
                      </td>

                      {/* Stock Units */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`font-mono text-[11px] font-bold px-2 py-0.5 rounded-md ${
                              isOut
                                ? "bg-sale-100 text-sale-text"
                                : isLow
                                ? "bg-amber-100 text-amber-800"
                                : "bg-brand-100 text-brand-800"
                            }`}
                          >
                            {qty} units
                          </span>
                          {isLow && (
                            <span
                              className="text-[10px] text-amber-600 font-bold"
                              title="Low stock alert"
                            >
                              ⚠️
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            p.inStock && qty > 0
                              ? "bg-brand-50 text-brand-800 border border-brand-200"
                              : "bg-surface-field text-ink-soft border border-surface-line"
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              p.inStock && qty > 0
                                ? "bg-brand"
                                : "bg-ink-muted"
                            }`}
                          />
                          <span>
                            {p.inStock && qty > 0 ? "Active" : "Unavailable"}
                          </span>
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* Add Stock Dialog Trigger */}
                          <button
                            onClick={() => handleOpenRestock(p)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-brand-50 text-brand-800 hover:bg-brand-100 border border-brand-200 transition text-[11px] font-bold cursor-pointer"
                            title="Add Stock & Update Pricing"
                          >
                            <MdAddShoppingCart className="text-sm" />
                            <span>Add Stock</span>
                          </button>

                          {/* Discount / flash sale */}
                          <button
                            onClick={() => setDealProduct(p)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-amber-50 text-amber-800 hover:bg-amber-100 border border-amber-200 transition text-[11px] font-bold cursor-pointer"
                            title="Set discount or flash sale"
                          >
                            <MdBolt className="text-sm" />
                            <span>Deal</span>
                          </button>

                          {/* Toggle Active Status */}
                          <button
                            onClick={() => handleToggleStock(p.id, p.inStock)}
                            className="p-1.5 rounded-lg text-ink-muted hover:text-ink hover:bg-surface-field transition cursor-pointer"
                            title={p.inStock ? "Hide from Storefront" : "Show on Storefront"}
                          >
                            {p.inStock ? (
                              <MdVisibility className="text-base" />
                            ) : (
                              <MdVisibilityOff className="text-base text-ink-muted" />
                            )}
                          </button>

                          {/* Delete */}
                          <button
                            onClick={() => handleDeleteProduct(p.id, p.name)}
                            className="p-1.5 rounded-lg text-sale hover:text-sale-text hover:bg-sale-100 transition cursor-pointer"
                            title="Delete Product"
                          >
                            <MdDelete className="text-base" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* 8-per-page Backend Pagination Component */}
        <AdminPagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalCount={totalCount}
          limit={8}
          onPageChange={(page) => setCurrentPage(page)}
          loading={loading}
        />
      </div>

      {dealProduct && (
        <DealEditorModal
          product={dealProduct}
          onClose={() => setDealProduct(null)}
          onSaved={() => {
            setDealProduct(null);
            fetchProducts(currentPage, searchTerm, stockFilter);
          }}
        />
      )}

      {/* DIALOG 1: Add New Product (shared with the dashboard and sidebar) */}
      <AddProductDialog
        open={isAddProductOpen}
        onClose={() => setIsAddProductOpen(false)}
        onCreated={() => {
          fetchProducts(1, searchTerm, stockFilter);
          router.refresh();
        }}
      />

      {/* DIALOG 2: Add Stock Dialog */}
      {restockProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/50 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white w-full max-w-lg rounded-2xl p-6 sm:p-7 shadow-2xl border border-surface-line flex flex-col">
            <div className="flex items-center justify-between pb-4 border-b border-surface-field mb-5">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-brand-50 text-brand flex items-center justify-center">
                  <MdAddShoppingCart className="text-xl" />
                </div>
                <div>
                  <h3 className="font-extrabold text-base text-ink">
                    Restock Product Inventory
                  </h3>
                  <p className="text-[11px] text-ink-muted">
                    Add purchased stock units and set updated retail selling price
                  </p>
                </div>
              </div>
              <button
                onClick={() => setRestockProduct(null)}
                className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-surface-field text-ink-muted hover:text-ink-soft transition"
              >
                <MdClose className="text-lg" />
              </button>
            </div>

            <div className="p-3.5 bg-surface rounded-2xl border border-surface-line/80 mb-5 flex items-center justify-between">
              <div className="min-w-0">
                <span className="text-[10px] font-bold text-ink-muted uppercase tracking-wider block">
                  Product
                </span>
                <span className="text-xs font-extrabold text-ink block truncate">
                  {restockProduct.name}
                </span>
                <span className="text-[10px] text-ink-muted font-medium">
                  Current Stock:{" "}
                  <strong className="text-ink font-mono">
                    {restockProduct.stockQuantity ?? 0} units
                  </strong>
                </span>
              </div>
              <div className="text-right">
                <span className="text-[10px] font-bold text-ink-muted uppercase tracking-wider block">
                  Current Price
                </span>
                <span className="text-xs font-extrabold text-brand font-mono">
                  {formatPrice(restockProduct.price || 0)}
                </span>
              </div>
            </div>

            <form onSubmit={handleSubmitRestock} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-ink mb-1.5">
                  Stock Units Purchased to Add <span className="text-sale">*</span>
                </label>
                <input
                  type="number"
                  min="1"
                  required
                  placeholder="e.g. 20"
                  value={restockQty}
                  onChange={(e) => setRestockQty(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-surface border border-surface-line rounded-xl text-xs font-semibold text-ink focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-brand/20 focus:border-brand transition font-mono"
                />
                <span className="hidden sm:block text-[10px] text-ink-muted mt-1">
                  New total will be:{" "}
                  <strong className="text-ink-soft font-mono">
                    {(restockProduct.stockQuantity ?? 0) +
                      (parseInt(restockQty, 10) || 0)}{" "}
                    units
                  </strong>
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-ink mb-1.5">
                    Buying Price per Unit (KES)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder="e.g. 25000"
                    value={buyingPrice}
                    onChange={(e) => setBuyingPrice(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-surface border border-surface-line rounded-xl text-xs font-semibold text-ink focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-brand/20 focus:border-brand transition font-mono"
                  />
                  <span className="hidden sm:block text-[10px] text-ink-muted mt-1">
                    Acquisition cost per unit
                  </span>
                </div>

                <div>
                  <label className="block text-xs font-bold text-ink mb-1.5">
                    New Selling Price (KES) <span className="text-sale">*</span>
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    placeholder="e.g. 32000"
                    value={sellingPrice}
                    onChange={(e) => setSellingPrice(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-surface border border-surface-line rounded-xl text-xs font-semibold text-ink focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-brand/20 focus:border-brand transition font-mono"
                  />
                  <span className="hidden sm:block text-[10px] text-ink-muted mt-1">
                    Retail price shown to customers
                  </span>
                </div>
              </div>

              {parseFloat(sellingPrice) > 0 && parseFloat(buyingPrice) > 0 && (
                <div className="p-3 bg-brand-50/70 border border-brand-200/60 rounded-xl text-[11px] text-brand-800 flex items-center justify-between">
                  <span>Gross Margin per Unit:</span>
                  <span className="font-extrabold font-mono">
                    {formatPrice(parseFloat(sellingPrice) - parseFloat(buyingPrice))} (
                    {(
                      ((parseFloat(sellingPrice) - parseFloat(buyingPrice)) /
                        parseFloat(sellingPrice)) *
                      100
                    ).toFixed(1)}
                    %)
                  </span>
                </div>
              )}

              <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-surface-field">
                <button
                  type="button"
                  onClick={() => setRestockProduct(null)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-ink-soft hover:bg-surface-field transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingRestock}
                  className="px-5 py-2.5 rounded-xl text-xs font-bold bg-brand hover:bg-brand-800 text-white transition disabled:opacity-50 flex items-center gap-2 cursor-pointer shadow-sm"
                >
                  {isSubmittingRestock && (
                    <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  )}
                  <span>Save Restock & Price</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageProductsClient;
