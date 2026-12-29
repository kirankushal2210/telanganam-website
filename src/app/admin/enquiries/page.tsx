import type { Metadata } from "next";
import { AdminEnquiries } from "@/components/admin/AdminEnquiries";

export const metadata: Metadata = { title: "Events & Catering" };

export default function AdminEnquiriesPage() {
  return <AdminEnquiries />;
}
