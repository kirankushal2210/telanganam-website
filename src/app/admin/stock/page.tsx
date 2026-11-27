import type { Metadata } from "next";
import { AdminStock } from "@/components/admin/AdminStock";

export const metadata: Metadata = { title: "Stock & batches" };

export default function AdminStockPage() {
  return <AdminStock />;
}
