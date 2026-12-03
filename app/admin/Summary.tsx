"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import AddProductDialog from "../components/admin/AddProductDialog";
import Link from "next/link";
import { formatPrice } from "@/utils/formatPrice";
import { formatNumber } from "@/utils/formatNumber";
import {
  FiCreditCard,
  FiShoppingBag,
  FiCheckCircle,
  FiClock,
  FiBox,
  FiUsers,
  FiAlertTriangle,
  FiArrowUpRight,
  FiPlus,
  FiTruck,
  FiLayers,
} from "react-icons/fi";
import { MdPayments, MdDeliveryDining } from "react-icons/md";

interface SummaryProps {
  orders: any[];
  products: any[];
  users: any[];
}

const Summary: React.FC<SummaryProps> = ({
  orders = [],
  products = [],
  users = [],
}) => {
  const router = useRouter();
  const [addOpen, setAddOpen] = useState(false);

  const stats = useMemo(() => {
    const totalSales = orders.reduce((acc, order) => {
      if (order.status === "complete") {
        return acc + (order.amount || 0);
      }
      return acc;
    }, 0);

    const paidOrders = orders.filter((o) => o.status === "complete");
    const pendingOrders = orders.filter((o) => o.status === "pending");
    const needsDelivery = orders.filter((o) => o.deliveryStatus !== "delivered");
    const delivered = orders.filter((o) => o.deliveryStatus === "delivered");

    const totalWarehouseUnits = products.reduce(
      (acc, p) => acc + (p.stockQuantity !== undefined ? p.stockQuantity : 10),
      0
    );

    const outOfStock = products.filter(
      (p) =>
        p.inStock === false ||
        (p.stockQuantity !== undefined && p.stockQuantity <= 0)
    );

    const lowStock = products.filter(
      (p) =>
        p.stockQuantity !== undefined &&
        p.stockQuantity > 0 &&
        p.stockQuantity <= 5
    );

    return {
      totalSales,
      totalOrders: orders.length,
      paidCount: paidOrders.length,
      pendingCount: pendingOrders.length,
      needsDeliveryCount: needsDelivery.length,
      deliveredCount: delivered.length,
      totalProducts: products.length,
      totalWarehouseUnits,
      outOfStockCount: outOfStock.length,
      lowStockCount: lowStock.length,
      totalUsers: users.length,
    };
  }, [orders, products, users]);

  const cards = [
    {
      label: "Gross Sales Revenue",
      value: formatPrice(stats.totalSales),
      subtext: "Confirmed via M-Pesa & Card",
      badge: "+Live",
      badgeColor: "bg-brand/10 text-brand border-brand-200",
      icon: MdPayments,
      iconBg: "bg-brand-50 text-brand border-brand-100",
    },
    {
      label: "Paid Orders",
      value: formatNumber(stats.paidCount),
      subtext: `${(
        (stats.paidCount / (stats.totalOrders || 1)) *
        100
      ).toFixed(0)}% completion rate`,
      badge: `${stats.totalOrders} total`,
      badgeColor: "bg-blue-500/10 text-blue-600 border-blue-200",
      icon: FiCheckCircle,
      iconBg: "bg-blue-50 text-blue-600 border-blue-100",
    },
    {
      label: "Needs Delivery / Dispatch",
      value: formatNumber(stats.needsDeliveryCount),
      subtext: "Orders awaiting final fulfillment",
      badge: stats.needsDeliveryCount > 0 ? "Action" : "Clear",
      badgeColor:
        stats.needsDeliveryCount > 0
          ? "bg-amber-500/10 text-amber-700 border-amber-200"
          : "bg-surface-field text-ink-soft border-surface-line",
      icon: MdDeliveryDining,
      iconBg: "bg-amber-50 text-amber-600 border-amber-100",
    },
    {
      label: "Warehouse Stock",
      value: `${stats.totalWarehouseUnits.toLocaleString()} units`,
      subtext: `Across ${stats.totalProducts} catalog products`,
      badge: "In Stock",
      badgeColor: "bg-brand/10 text-brand border-brand-200",
      icon: FiLayers,
      iconBg: "bg-brand-50 text-brand border-brand-100",
    },
    {
      label: "Inventory Alerts",
      value: `${stats.lowStockCount + stats.outOfStockCount} Alerts`,
      subtext: `${stats.outOfStockCount} out of stock • ${stats.lowStockCount} low stock`,
      badge:
        stats.lowStockCount + stats.outOfStockCount > 0
          ? "Restock"
          : "Optimal",
      badgeColor:
        stats.lowStockCount + stats.outOfStockCount > 0
          ? "bg-sale/10 text-sale-text border-[#F3CDB4]"
          : "bg-brand/10 text-brand-800 border-brand-200",
      icon: FiAlertTriangle,
      iconBg:
        stats.lowStockCount + stats.outOfStockCount > 0
          ? "bg-sale-100 text-sale border-sale-100"
          : "bg-surface text-ink-muted border-surface-field",
    },
    {
      label: "Active Customers",
      value: formatNumber(stats.totalUsers),
      subtext: "Registered shoppers & buyers",
      badge: "Accounts",
      badgeColor: "bg-brand/10 text-brand border-brand-200",
      icon: FiUsers,
      iconBg: "bg-brand-50 text-brand border-brand-100",
    },
  ];

  return (
    <div className="w-full flex flex-col gap-4 sm:gap-6">
      {/* Clean Dashboard Header & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 pb-3 sm:pb-2 border-b border-surface-line/80">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-3xl font-extrabold tracking-tight text-ink">
              Dashboard & Analytics
            </h1>
            <span className="w-2 h-2 rounded-full bg-brand animate-pulse"></span>
          </div>
          <p className="hidden sm:block text-xs sm:text-sm text-ink-muted mt-1 font-medium">
            Real-time storefront performance, warehouse inventory levels, and Kopo Kopo payments.
          </p>
        </div>

        {/* Quick Action Buttons */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setAddOpen(true)}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-brand hover:bg-brand-800 text-white text-xs font-bold transition shadow-2xs"
          >
            <FiPlus className="text-sm" />
            <span>Add Product</span>
          </button>

          <Link
            href="/admin/manage-orders"
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white hover:bg-surface text-ink text-xs font-bold border border-surface-line transition shadow-2xs"
          >
            <FiTruck className="text-sm text-ink-muted" />
            <span>Orders ({stats.needsDeliveryCount})</span>
          </Link>

          <Link
            href="/admin/manage-banners"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-surface text-ink-soft text-xs font-bold border border-surface-line transition shadow-2xs"
          >
            <span>Banners</span>
            <FiArrowUpRight className="text-xs text-ink-muted" />
          </Link>
        </div>
      </div>

      {/* 6 Large High-Visibility Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-2.5 sm:gap-4">
        {cards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <div
              key={idx}
              className="bg-white rounded-2xl sm:rounded-2xl border border-surface-line/80 p-3 sm:p-5 shadow-2xs hover:shadow-md hover:border-surface-strong transition-all flex flex-col justify-between min-w-0"
            >
              <div>
                <div className="flex items-center justify-between gap-1 mb-2 sm:mb-3">
                  <div
                    className={`w-7 h-7 sm:w-9 sm:h-9 rounded-lg sm:rounded-xl border flex items-center justify-center text-sm sm:text-lg ${card.iconBg}`}
                  >
                    <Icon />
                  </div>
                  <span
                    className={`px-1.5 sm:px-2 py-0.5 rounded-md text-[9px] sm:text-[10px] font-bold border truncate ${card.badgeColor}`}
                  >
                    {card.badge}
                  </span>
                </div>

                <span className="text-[10px] sm:text-[11px] font-bold text-ink-muted uppercase tracking-wider block mb-1 truncate">
                  {card.label}
                </span>

                <div className="text-lg sm:text-2xl font-extrabold text-ink font-sans tracking-tight truncate">
                  {card.value}
                </div>
              </div>

              <p className="hidden sm:block text-[11px] text-ink-muted font-medium mt-3 pt-3 border-t border-surface-field truncate">
                {card.subtext}
              </p>
            </div>
          );
        })}
      </div>

      <AddProductDialog open={addOpen} onClose={() => setAddOpen(false)} onCreated={() => router.refresh()} />
    </div>
  );
};

export default Summary;
