import type { Metadata } from "next";
import { CouponsManager } from "@/components/admin/CouponsManager";

export const metadata: Metadata = { title: "Coupons" };

export default function AdminCouponsPage() {
  return <CouponsManager />;
}
