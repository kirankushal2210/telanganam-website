import type { Metadata } from "next";
import { ContentManager } from "@/components/admin/ContentManager";

export const metadata: Metadata = { title: "Content" };

export default function AdminContentPage() {
  return <ContentManager />;
}
