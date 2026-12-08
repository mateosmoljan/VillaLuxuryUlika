"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { CalendarRange, ImageIcon, LayoutDashboard, LogOut, Menu, Settings, Text, X } from "lucide-react";
import { adminBrand, adminLocales, localeLabels, type AdminLocale } from "@/lib/admin/brand";

const links = [
  { href: "/admin", label: "Pregled", icon: LayoutDashboard },
  { href: "/admin/tekstovi", label: "Tekstovi", icon: Text },
  { href: "/admin/slike", label: "Slike", icon: ImageIcon },
  { href: "/admin/kalendar", label: "Kalendar i cijene", icon: CalendarRange },
  { href: "/admin/postavke", label: "Postavke", icon: Settings },
];

export default function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [locale, setLocale] = useState<AdminLocale>("hr");
  const preview = previewHref(pathname, locale);

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <div className="dash min-h-screen bg-[#f6f5f4] text-stone-900">
      <div className="flex min-h-screen">
        <aside className={`${open ? "translate-x-0" : "-translate-x-full"} fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-stone-950 text-stone-100 transition-transform lg:static lg:translate-x-0`}>
          <div className="flex items-center gap-3 px-5 py-5">
            <img src={adminBrand.logoSrc} alt="" className="h-10 w-10 rounded-xl object-cover" />
            <div>
              <p className="text-sm font-semibold leading-tight">{adminBrand.name}</p>
              <p className="text-xs text-stone-400">Upravljanje sadržajem</p>
            </div>
          </div>
          <nav className="flex-1 space-y-1 px-3">
            {links.map((link) => {
              const active = pathname === link.href;
              const Icon = link.icon;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm ${active ? "bg-[var(--accent)] text-stone-950" : "text-stone-300 hover:bg-white/10"}`}
                >
                  <Icon size={18} />
                  {link.label}
                </Link>
              );
            })}
          </nav>
          <button type="button" onClick={logout} className="m-3 flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-stone-300 hover:bg-white/10">
            <LogOut size={16} /> Odjava
          </button>
        </aside>
        {open ? <button className="fixed inset-0 z-30 bg-black/40 lg:hidden" aria-label="Zatvori izbornik" onClick={() => setOpen(false)} /> : null}
        <div className="min-w-0 flex-1">
          <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-stone-200 bg-[#f6f5f4]/95 px-4 py-3 backdrop-blur">
            <button type="button" className="rounded-lg border border-stone-300 p-2 lg:hidden" onClick={() => setOpen(true)} aria-label="Izbornik">
              {open ? <X size={18} /> : <Menu size={18} />}
            </button>
            <p className="hidden text-sm font-medium text-stone-500 sm:block">{links.find((link) => link.href === pathname)?.label}</p>
            <div className="ml-auto flex items-center gap-2">
              <div className="flex rounded-full border border-stone-300 p-0.5 text-xs">
                {adminLocales.map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setLocale(code)}
                    className={`rounded-full px-2 py-1 ${locale === code ? "bg-stone-900 text-white" : "text-stone-500"}`}
                  >
                    {localeLabels[code]}
                  </button>
                ))}
              </div>
              <a href={preview} target="_blank" rel="noreferrer" className="rounded-full bg-[var(--accent)] px-3 py-2 text-sm font-semibold text-stone-950">
                Pogledaj stranicu
              </a>
            </div>
          </header>
          <div className="px-4 py-5 sm:px-6">{children}</div>
        </div>
      </div>
    </div>
  );
}

function previewHref(pathname: string, locale: AdminLocale) {
  if (pathname.startsWith("/admin/tekstovi")) return `/${locale}`;
  if (pathname.startsWith("/admin/slike")) return `/${locale}/photogallery`;
  if (pathname.startsWith("/admin/kalendar")) return `/${locale}/villa-luxury-ulika`;
  return `/${locale}`;
}
