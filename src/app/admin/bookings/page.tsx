import { redirect } from "next/navigation";

// The real booking enquiries are the bookings list now
export default function AdminBookingsPage() {
  redirect("/admin/enquiries");
}
