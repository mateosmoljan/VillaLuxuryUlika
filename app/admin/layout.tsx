import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { Toaster } from "sonner";
import { adminBrand } from "@/lib/admin/brand";
import "./admin.css";

const inter = Inter({ subsets: ["latin", "latin-ext"] });

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false, nocache: true },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export const dynamic = "force-dynamic";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="hr">
      <body className={`admin ${inter.className}`} style={{ ["--accent" as string]: adminBrand.accent }}>
        <Toaster position="top-center" richColors />
        {children}
      </body>
    </html>
  );
}
