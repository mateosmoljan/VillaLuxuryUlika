"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { eachDate } from "@/lib/calendarData";
import type { RuleRow, SeasonRow } from "@/lib/db/types";
import { useUnsaved } from "@/components/admin/useUnsaved";

export default function StayRules() {
  const [rules, setRules] = useState<RuleRow[]>([]);
  const [seasons, setSeasons] = useState<SeasonRow[]>([]);
  const [base, setBase] = useState("");
  const [writable, setWritable] = useState(false);
  const [name, setName] = useState("");
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [price, setPrice] = useState("");
  const dirty = JSON.stringify({ rules, seasons }) !== base && base !== "";
  useUnsaved(dirty);

  useEffect(() => {
    fetch("/api/admin/rules", { cache: "no-store" })
      .then((response) => (response.ok ? response.json() : null))
      .then((data) => {
        if (!data) return;
        setRules(data.rules || []);
        setSeasons(data.seasons || []);
        setBase(JSON.stringify({ rules: data.rules || [], seasons: data.seasons || [] }));
        setWritable(Boolean(data.writable));
      })
      .catch(() => undefined);
  }, []);

  async function saveRules(nextRules = rules, nextSeasons = seasons) {
    const response = await fetch("/api/admin/rules", {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ rules: nextRules, seasons: nextSeasons }),
    });
    if (!response.ok) {
      toast.error("Pravila nisu spremljena.");
      return;
    }
    setBase(JSON.stringify({ rules: nextRules, seasons: nextSeasons }));
    toast.success("Pravila boravka su spremljena.");
  }

  async function applySeason() {
    const amount = Number(price);
    if (!name || !start || !end || !Number.isFinite(amount)) {
      toast.error("Upiši naziv, raspon i cijenu.");
      return;
    }
    const response = await fetch("/api/admin/calendar", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ from: start, to: end, action: "save", price: amount }),
    });
    if (!response.ok) {
      toast.error("Cijena za sezonu nije upisana.");
      return;
    }
    const next = [...seasons, { id: `season-${Date.now()}`, name, start, end, price: amount, sort: seasons.length }];
    setSeasons(next);
    await saveRules(rules, next);
    setName("");
    setStart("");
    setEnd("");
    setPrice("");
    toast.success(`Cijena ${amount} € upisana je za ${eachDate(start, end).length} noći.`);
  }

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <section className="rounded-2xl border border-stone-200 bg-white p-4">
        <h2 className="font-semibold">Minimalni boravak</h2>
        <p className="mt-1 text-sm text-stone-500">Zima 3 noći, Nova godina i Uskrs 4, 8.5.–4.6. 4, 5.6.–10.9. 7, 11.9.–1.10. 4. Datumi su oni koji su sada na stranici.</p>
        <div className="mt-3 space-y-2">
          {rules.map((rule) => (
            <label key={rule.id} className="flex flex-col gap-2 text-sm sm:flex-row sm:items-center sm:justify-between">
              <span className="min-w-0 leading-snug">
                Vila · Minimalni boravak · {rule.label}
                {rule.kind === "window" ? null : (
                  <span className="block text-xs font-normal text-stone-400">
                    {rule.kind === "easter" ? "Veliki četvrtak do Uskrsnog ponedjeljka" : "Ostatak godine, uključujući zimu"}
                  </span>
                )}
              </span>
              <input
                inputMode="numeric"
                value={rule.nights}
                onChange={(event) => setRules((current) => current.map((item) => item.id === rule.id ? { ...item, nights: Number(event.target.value) || 1 } : item))}
                className="h-11 w-full shrink-0 rounded-xl border border-stone-200 px-2 text-center sm:w-20"
              />
            </label>
          ))}
        </div>
        <button type="button" disabled={!writable} onClick={() => saveRules()} className="mt-3 inline-flex h-11 items-center rounded-full bg-stone-900 px-4 text-sm font-semibold text-white disabled:opacity-40">
          Spremi pravila
        </button>
      </section>
      <section className="rounded-2xl border border-stone-200 bg-white p-4">
        <h2 className="font-semibold">Sezona</h2>
        <p className="mt-1 text-sm text-stone-500">Postavi istu noćnu cijenu za cijeli raspon. Pojedinačne dane i dalje mijenjaš na kalendaru.</p>
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="block min-w-0 text-sm font-medium text-stone-800">
            Vila · Sezona · Naziv
            <input value={name} onChange={(event) => setName(event.target.value)} className="mt-1 h-11 w-full max-w-full rounded-xl border border-stone-200 px-3 text-sm font-normal" />
          </label>
          <label className="block min-w-0 text-sm font-medium text-stone-800">
            Vila · Sezona · Cijena po noći (€)
            <input value={price} onChange={(event) => setPrice(event.target.value)} inputMode="decimal" className="mt-1 h-11 w-full max-w-full rounded-xl border border-stone-200 px-3 text-sm font-normal" />
          </label>
          <label className="block min-w-0 text-sm font-medium text-stone-800">
            Vila · Sezona · Prvi dan
            <input type="date" value={start} onChange={(event) => setStart(event.target.value)} className="mt-1 h-11 w-full max-w-full rounded-xl border border-stone-200 px-3 text-sm font-normal" />
          </label>
          <label className="block min-w-0 text-sm font-medium text-stone-800">
            Vila · Sezona · Zadnji dan
            <input type="date" value={end} onChange={(event) => setEnd(event.target.value)} className="mt-1 h-11 w-full max-w-full rounded-xl border border-stone-200 px-3 text-sm font-normal" />
          </label>
        </div>
        <button type="button" disabled={!writable} onClick={applySeason} className="mt-3 inline-flex h-11 items-center rounded-full bg-[var(--accent)] px-4 text-sm font-semibold text-stone-950 disabled:opacity-40">
          Primijeni sezonu
        </button>
        <ul className="mt-4 space-y-2 text-sm text-stone-600">
          {seasons.map((season) => (
            <li key={season.id} className="break-words rounded-xl bg-stone-50 px-3 py-2">
              <span className="font-medium text-stone-800">{season.name}</span>
              <span className="mt-0.5 block">{season.start} – {season.end}</span>
              <span className="block">{season.price} € po noći</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
