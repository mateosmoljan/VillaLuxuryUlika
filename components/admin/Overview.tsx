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
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {cards.map((card) => (
          <Link key={card.title} href={card.href} className="min-h-11 min-w-0 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
            <p className="text-sm leading-snug text-stone-500">{card.title}</p>
            <p className="mt-2 text-3xl font-semibold tabular-nums">{card.value}</p>
            <p className="mt-1 text-sm leading-snug text-stone-500">{card.note}</p>
          </Link>
        ))}
      </div>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <div className="min-w-0 rounded-2xl border border-stone-200 bg-white p-4">
          <p className="text-base font-medium">{bazaLine(status)}</p>
          <p className="mt-1 text-sm leading-relaxed text-stone-500">{bazaHint(status)}</p>
        </div>
        <div className="min-w-0 rounded-2xl border border-stone-200 bg-white p-4">
          <p className="text-base font-medium">{slikeLine(status)}</p>
          <p className="mt-1 text-sm leading-relaxed text-stone-500">{slikeHint(status)}</p>
        </div>
      </div>
    </div>
  );
}

function bazaLine(status: Status | null) {
  if (!status) return "Baza: …";
  if (status.source === "postgres") return "Baza: spojena";
  if (status.source === "file") return "Baza: spremljena na ovom računalu";
  return "Baza: nije spojena";
}

function bazaHint(status: Status | null) {
  if (!status || status.source === "none") return "Stranica i dalje prikazuje postojeći sadržaj. Upute su u Postavkama.";
  if (status.source === "file") return "Na objavljenoj stranici treba spojiti bazu. Upute su u Postavkama.";
  return "Tekstovi, slike i cijene spremaju se ovdje.";
}

function slikeLine(status: Status | null) {
  if (!status) return "Slike: …";
  return status.blob ? "Slike: spremanje radi" : "Slike: spremanje ne radi";
}

function slikeHint(status: Status | null) {
  if (!status?.blob) return "Nove fotografije se još ne mogu spremiti. Postojeće slike na stranici ostaju.";
  return "Nove fotografije spremaju se i smanjuju same.";
}
