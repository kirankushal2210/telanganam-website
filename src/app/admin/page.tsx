import type { Metadata } from "next";
import { OrdersNotice } from "@/components/admin/OrdersNotice";
import { MetricCards } from "@/app/admin/_components/MetricCards";
import { SalesReportSection } from "@/app/admin/_components/SalesReportSection";
import { LatestOrdersCard } from "@/app/admin/_components/LatestOrdersCard";
import { CongratulationsCarousel } from "@/app/admin/_components/CongratulationsCarousel";

export const metadata: Metadata = { title: "Overview" };

export default function AdminHomePage() {
  return (
    <div className="flex flex-1 flex-col gap-3">
      <OrdersNotice />
      <MetricCards />
      <SalesReportSection />
      <div className="grid shrink-0 grid-cols-1 gap-3 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-8">
          <LatestOrdersCard />
        </div>
        <div className="min-w-0 lg:col-span-4">
          <CongratulationsCarousel />
        </div>
      </div>
    </div>
  );
}
