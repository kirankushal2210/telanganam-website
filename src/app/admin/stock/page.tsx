import { redirect } from "next/navigation";

// Stock is counted beside each product now
export default function AdminStockPage() {
  redirect("/admin/products");
}
