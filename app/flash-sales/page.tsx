import { getLiveFlashSales, getUpcomingFlashSales } from "@/actions/getDeals";
import FlashSalesClient from "./FlashSalesClient";

export const dynamic = "force-dynamic";

export const metadata = { title: "Flash Sales | Brooklyn Hub Kenya" };

export default async function FlashSalesPage() {
  const [live, upcoming] = await Promise.all([getLiveFlashSales(), getUpcomingFlashSales()]);
  const iso = (d: Date | null) => (d ? d.toISOString() : null);
  const clean = (list: typeof live) =>
    list.map((p) => ({ ...p, flashSaleStart: iso(p.flashSaleStart), flashSaleEnd: iso(p.flashSaleEnd) }));

  return (
    <div className="bg-surface min-h-screen pb-10">
      <FlashSalesClient live={clean(live)} upcoming={clean(upcoming)} />
    </div>
  );
}
