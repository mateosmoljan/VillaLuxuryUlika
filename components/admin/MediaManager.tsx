"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  DndContext,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { SortableContext, arrayMove, rectSortingStrategy, useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { adminLocales, localeLabels, type AdminLocale } from "@/lib/admin/brand";
import { useUnsaved } from "@/components/admin/useUnsaved";
import type { MediaRow } from "@/lib/db/types";
import { mediaFieldLabel } from "@/lib/content/fieldLabels";

type Payload = {
  writable: boolean;
  notice: string;
  collections: Record<string, string>;
  items: MediaRow[];
};

export default function MediaManager() {
  const [collection, setCollection] = useState("hero");
  const [collections, setCollections] = useState<Record<string, string>>({});
  const [items, setItems] = useState<MediaRow[]>([]);
  const [baseline, setBaseline] = useState("");
  const [locale, setLocale] = useState<AdminLocale>("hr");
  const [writable, setWritable] = useState(false);
  const [notice, setNotice] = useState("");
  const [pending, setPending] = useState(false);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }));
  const dirty = JSON.stringify(items) !== baseline;
  useUnsaved(dirty);

  async function load(next = collection) {
    const response = await fetch(`/api/admin/media?collection=${next}`, { cache: "no-store" });
    if (!response.ok) return;
    const data = (await response.json()) as Payload;
    setCollections(data.collections || {});
    setItems(data.items || []);
    setBaseline(JSON.stringify(data.items || []));
    setWritable(Boolean(data.writable));
    setNotice(data.notice || "");
  }

  useEffect(() => {
    load(collection).catch(() => toast.error("Slike se nisu učitale."));
  }, [collection]);

  function onDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    setItems((current) => {
      const from = current.findIndex((item) => item.id === active.id);
      const to = current.findIndex((item) => item.id === over.id);
      return arrayMove(current, from, to);
    });
  }

  function setAlt(id: string, value: string) {
    const field = `alt_${locale}` as keyof MediaRow;
    setItems((current) => current.map((item) => (item.id === id ? { ...item, [field]: value } : item)));
  }

  async function upload(file: File, replaceId?: string) {
    const body = new FormData();
    body.set("file", file);
    const response = await fetch("/api/admin/media", { method: "POST", body });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data.src) {
      toast.error(typeof data.error === "string" ? data.error : "Slike: spremanje ne radi.");
      return;
    }
    setItems((current) => {
      if (replaceId) {
        return current.map((item) => (item.id === replaceId ? { ...item, src: data.src, avif: data.avif, width: data.width, height: data.height } : item));
      }
      return [
        ...current,
        {
          id: `new-${Date.now()}`,
          collection,
          position: current.length,
          src: data.src,
          avif: data.avif,
          width: data.width,
          height: data.height,
          alt_hr: "",
          alt_en: "",
          alt_de: "",
          alt_it: "",
        },
      ];
    });
    toast.success("Fotografija je spremljena.");
  }

  async function save() {
    setPending(true);
    const response = await fetch("/api/admin/media", {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ collection, items }),
    });
    setPending(false);
    if (!response.ok) {
      toast.error("Spremanje nije uspjelo.");
      return;
    }
    setBaseline(JSON.stringify(items));
    toast.success("Galerija je spremljena.");
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Slike</h1>
          <p className="text-sm text-stone-500">Povuci za promjenu reda. Nova fotografija se smanji i spremi.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <label className="inline-flex h-11 cursor-pointer items-center rounded-full border border-stone-300 bg-white px-4 text-sm font-medium">
            Dodaj
            <input type="file" accept="image/*" className="hidden" onChange={(event) => { const file = event.target.files?.[0]; if (file) upload(file); event.target.value = ""; }} />
          </label>
          <button type="button" onClick={save} disabled={!dirty || pending || !writable} className="inline-flex h-11 items-center rounded-full bg-stone-900 px-4 text-sm font-semibold text-white disabled:opacity-40">
            {pending ? "Spremam…" : "Spremi"}
          </button>
        </div>
      </div>
      {notice ? <p className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm">{notice}</p> : null}
      <div className="flex max-w-full flex-wrap gap-2">
        {Object.entries(collections).map(([id, label]) => (
          <button key={id} type="button" onClick={() => setCollection(id)} className={`inline-flex h-11 items-center rounded-full px-3 text-sm ${collection === id ? "bg-stone-900 text-white" : "bg-white ring-1 ring-stone-200"}`}>
            {label}
          </button>
        ))}
        <div className="flex rounded-full border border-stone-300 bg-white p-0.5 text-xs sm:ml-auto">
          {adminLocales.map((code) => (
            <button key={code} type="button" onClick={() => setLocale(code)} className={`hit inline-flex h-11 w-11 items-center justify-center rounded-full ${locale === code ? "bg-[var(--accent)] font-semibold" : "text-stone-500"}`}>
              {localeLabels[code]}
            </button>
          ))}
        </div>
      </div>
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
        <SortableContext items={items.map((item) => item.id)} strategy={rectSortingStrategy}>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {items.map((item, index) => (
              <SortableCard key={item.id} item={item} index={index} locale={locale} onAlt={(value) => setAlt(item.id, value)} onReplace={(file) => upload(file, item.id)} onDelete={() => setItems((current) => current.filter((row) => row.id !== item.id))} />
            ))}
          </div>
        </SortableContext>
      </DndContext>
    </div>
  );
}

function SortableCard({
  item,
  index,
  locale,
  onAlt,
  onReplace,
  onDelete,
}: {
  item: MediaRow;
  index: number;
  locale: AdminLocale;
  onAlt: (value: string) => void;
  onReplace: (file: File) => void;
  onDelete: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: item.id });
  const alt = item[`alt_${locale}`];
  return (
    <article ref={setNodeRef} style={{ transform: CSS.Transform.toString(transform), transition }} className="overflow-hidden rounded-2xl border border-stone-200 bg-white">
      <button type="button" className="block w-full cursor-grab active:cursor-grabbing" {...attributes} {...listeners} aria-label="Povuci za promjenu reda">
        <img src={item.src} alt="" className="h-40 w-full object-cover" />
      </button>
      <div className="space-y-2 p-3">
        <p className="text-sm font-medium text-stone-800">{mediaFieldLabel(item.collection, index)}</p>
        <p className="text-[11px] text-stone-400">Alt tekst · {localeLabels[locale]}</p>
        <input value={alt} onChange={(event) => onAlt(event.target.value)} aria-label={`${mediaFieldLabel(item.collection, index)}, alt tekst ${localeLabels[locale]}`} className="h-11 w-full max-w-full rounded-xl border border-stone-200 px-3 text-sm" />
        <div className="flex gap-2 text-sm">
          <label className="inline-flex h-11 cursor-pointer items-center rounded-full border border-stone-300 px-3">
            Zamijeni
            <input type="file" accept="image/*" className="hidden" onChange={(event) => { const file = event.target.files?.[0]; if (file) onReplace(file); event.target.value = ""; }} />
          </label>
          <button type="button" onClick={onDelete} className="inline-flex h-11 items-center rounded-full px-3 text-red-700">
            Obriši
          </button>
        </div>
      </div>
    </article>
  );
}
