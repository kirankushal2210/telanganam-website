import type { Metadata } from "next";
import "./admin.css";
import { AdminWorkspaceShell } from "@/app/admin/_components/AdminWorkspaceShell";

export const metadata: Metadata = {
  title: { default: "Overview", template: "%s · Telanganam Admin" },
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <AdminWorkspaceShell>{children}</AdminWorkspaceShell>;
}
