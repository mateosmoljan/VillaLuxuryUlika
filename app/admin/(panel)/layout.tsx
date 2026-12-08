import { redirect } from "next/navigation";
import AdminShell from "@/components/admin/AdminShell";
import { hasSession, isAuthConfigured } from "@/lib/adminSession";

export const dynamic = "force-dynamic";

export default function PanelLayout({ children }: { children: React.ReactNode }) {
  if (!isAuthConfigured() || !hasSession()) redirect("/admin/login");
  return <AdminShell>{children}</AdminShell>;
}
