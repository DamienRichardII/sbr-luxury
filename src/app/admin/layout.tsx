import type { Metadata } from "next";
import { AdminProvider } from "@/features/admin/context";

export const metadata: Metadata = { title: "Administration", robots: { index: false, follow: false } };
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <AdminProvider>{children}</AdminProvider>;
}
