"use client";

import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { adminLocales, localeLabels, type AdminLocale } from "@/lib/admin/brand";
import { pageOrder } from "@/lib/content/fieldLabels";
import { useUnsaved } from "@/components/admin/useUnsaved";

type Entry = {
  key: string;
  page: string;
  section: string;
  label: string;
  order: number;
  hr: string;
  en: string;
  de: string;
  it: string;
};

export default function TextsEditor() {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [saved, setSaved] = useState<Record<string, Entry>>({});
  const [page, setPage] = useState("Početna");
  const [query, setQuery] = useState("");
  const [locale, setLocale] = useState<AdminLocale>("hr");
  const [writable, setWritable] = useState(false);
  const [notice, setNotice] = useState("");
  const [pending, setPending] = useState(false);

  useEffect(() => {
    fetch("/api/admin/texts", { cache: "no-store" })
      .then((response) => (response.ok ? response.json() : null))
      .then((data) => {
        if (!data) return;
        setEntries(data.entries || []);
        setSaved(Object.fromEntries((data.entries || []).map((entry: Entry) => [entry.key, entry])));
        setWritable(Boolean(data.writable));
        setNotice(data.notice || "");
      })
      .catch(() => toast.error("Tekstovi se nisu učitali."));
  }, []);

  const pages = useMemo(() => {
    const present = new Set(entries.map((entry) => entry.page));
    const ordered = pageOrder.filter((item) => present.has(item));
    present.forEach((item) => {
      if (!ordered.includes(item)) ordered.push(item);
    });
    return ordered;
  }, [entries]);
  const dirty = entries.filter((entry) => {
    const base = saved[entry.key];
    return base && adminLocales.some((code) => entry[code] !== base[code]);
  });
  useUnsaved(dirty.length > 0);

  const visible = entries.filter((entry) => {
    if (entry.page !== page) return false;
    if (!query.trim()) return true;
    const haystack = `${entry.label} ${entry.hr} ${entry.en} ${entry.de} ${entry.it}`.toLowerCase();
    return haystack.includes(query.trim().toLowerCase());
  });
  const orderedVisible = visible.slice().sort((a, b) => a.order - b.order || a.label.localeCompare(b.label, "hr"));
  const sections = orderedVisible.reduce<string[]>((list, entry) => {
    if (!list.includes(entry.section)) list.push(entry.section);
    return list;
  }, []);

  function update(key: string, value: string) {
    setEntries((current) => current.map((entry) => (entry.key === key ? { ...entry, [locale]: value } : entry)));
  }

  async function save() {
    setPending(true);
    const response = await fetch("/api/admin/texts", {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ entries: dirty }),
    });
    setPending(false);
    if (!response.ok) {
      toast.error(writable ? "Spremanje nije uspjelo." : "Baza nije spojena.");
      return;
    }
    setSaved(Object.fromEntries(entries.map((entry) => [entry.key, entry])));
    toast.success("Tekst je spremljen. Stranica se osvježava.");
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Tekstovi</h1>
          <p className="text-sm text-stone-500">Svaki blok na hrvatskom, engleskom, njemačkom i talijanskom.</p>
        </div>
        <button type="button" onClick={save} disabled={!dirty.length || pending || !writable} className="inline-flex h-11 items-center rounded-full bg-stone-900 px-4 text-sm font-semibold text-white disabled:opacity-40">
          {pending ? "Spremam…" : `Spremi${dirty.length ? ` (${dirty.length})` : ""}`}
        </button>
      </div>
      {notice ? <p className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm">{notice}</p> : null}
      <label className="block text-sm font-medium text-stone-800 sm:hidden">
        Stranica
        <select value={page} onChange={(event) => setPage(event.target.value)} className="mt-1 h-11 w-full rounded-xl border border-stone-300 bg-white px-3 font-normal">
          {pages.map((item) => (
            <option key={item} value={item}>{item}</option>
          ))}
        </select>
      </label>
      <div className="hidden max-w-full flex-wrap gap-2 sm:flex">
        {pages.map((item) => (
          <button key={item} type="button" onClick={() => setPage(item)} className={`inline-flex h-11 items-center rounded-full px-3 text-sm ${item === page ? "bg-stone-900 text-white" : "bg-white text-stone-600 ring-1 ring-stone-200"}`}>
            {item}
          </button>
        ))}
      </div>
      <div className="flex max-w-full flex-wrap items-center gap-2">
        <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Pretraži tekst" className="h-11 min-w-0 w-full flex-1 rounded-xl border border-stone-300 bg-white px-3 text-sm sm:w-auto" />
        <div className="flex rounded-full border border-stone-300 bg-white p-0.5 text-xs">
          {adminLocales.map((code) => (
            <button key={code} type="button" onClick={() => setLocale(code)} className={`hit inline-flex h-11 w-11 items-center justify-center rounded-full ${locale === code ? "bg-[var(--accent)] font-semibold text-stone-950" : "text-stone-500"}`}>
              {localeLabels[code]}
            </button>
          ))}
        </div>
      </div>
      {sections.map((section) => (
        <section key={section} className="space-y-3">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-stone-400">{section}</h2>
          {orderedVisible
            .filter((entry) => entry.section === section)
            .map((entry) => (
              <label key={entry.key} className="block rounded-2xl border border-stone-200 bg-white p-3">
                <span className="mb-2 block text-sm font-medium text-stone-800">{entry.label}</span>
                <textarea
                  value={entry[locale]}
                  onChange={(event) => update(entry.key, event.target.value)}
                  rows={Math.min(10, Math.max(2, Math.ceil(entry[locale].length / 90)))}
                  className="w-full max-w-full resize-y rounded-xl border border-stone-200 px-3 py-2 text-sm leading-relaxed"
                />
              </label>
            ))}
        </section>
      ))}
    </div>
  );
}
