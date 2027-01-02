import type { Metadata } from "next";
import { EmailList } from "@/components/admin/EmailList";

export const metadata: Metadata = { title: "Email list" };

export default function AdminEmailsPage() {
  return <EmailList />;
}
