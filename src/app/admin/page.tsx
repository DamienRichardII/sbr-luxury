import type { Metadata } from "next";
import { AdminApp } from "@/features/admin/admin-app";

export const metadata: Metadata = { title: "Administration", robots: { index: false, follow: false } };
export default function Page() {
  return <AdminApp />;
}
