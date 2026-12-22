import type { Metadata } from "next";
import { CustomersDirectory } from "@/components/admin/CustomersDirectory";

export const metadata: Metadata = { title: "Customers" };

export default function AdminCustomersPage() {
  return <CustomersDirectory />;
}
