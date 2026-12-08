"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type Status = {
  source: string;
  writable: boolean;
  notice: string;
  blob: boolean;
  counts: { texts: number; media: number; blocked: number; priced: number };
};

export default function Overview() {
  const [status, setStatus] = useState<Status | null>(null);

  useEffect(() => {
    fetch("/api/admin/status", { cache: "no-store" })
      .then((response) => (response.ok ? response.json() : null))
      .then(setStatus)
      .catch(() => undefined);
  }, []);

  const cards = [
    { href: "/admin/tekstovi", title: "Tekstovi", value: status ? String(status.counts.texts) : "…", note: "blokova na 4 jezika" },
    { href: "/admin/slike", title: "Slike", value: status ? String(status.counts.media) : "…", note: "u galerijama" },
    { href: "/admin/kalendar", title: "Zatvorene noći", value: status ? String(status.counts.blocked) : "…", note: "blokirano za rezervacije" },
    { href: "/admin/kalendar", title: "Cijene", value: status ? String(status.counts.priced) : "…", note: "datuma s cijenom" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Pregled</h1>
        <p className="mt-1 max-w-2xl text-sm text-stone-500">
          Izmjene se spremaju u bazu i pojave na stranici u roku od nekoliko sekundi. Ako baza nije dostupna, stranica ostaje na ugrađenom sadržaju.
        </p>
      </div>
      {status?.notice ? <p className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">{status.notice}</p> : null}
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <Link key={card.title} href={card.href} className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
            <p className="text-sm text-stone-500">{card.title}</p>
            <p className="mt-2 text-3xl font-semibold">{card.value}</p>
            <p className="mt-1 text-xs text-stone-400">{card.note}</p>
          </Link>
        ))}
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        <div className="rounded-2xl border border-stone-200 bg-white p-4">
          <p className="text-sm font-medium">Baza</p>
          <p className="mt-1 text-sm text-stone-500">{status?.source === "postgres" ? "Neon Postgres je spojen." : status?.source === "file" ? "Lokalna datoteka (samo ovaj računalni razvoj)." : "Neon još nije spojen. Upute su u Postavkama."}</p>
        </div>
        <div className="rounded-2xl border border-stone-200 bg-white p-4">
          <p className="text-sm font-medium">Fotografije</p>
          <p className="mt-1 text-sm text-stone-500">{status?.blob ? "Vercel Blob je spojen. Novi uploadi idu tamo, u WebP i AVIF." : "Blob token nije vidljiv u ovom okruženju."}</p>
        </div>
      </div>
    </div>
  );
}
