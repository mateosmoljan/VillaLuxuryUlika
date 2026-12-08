"use client";

import { useEffect, useState } from "react";

type Status = {
  source: string;
  blob: boolean;
  env: Record<string, boolean>;
  notice: string;
};

const envHelp = [
  ["HOST_PASSWORD_HASH", "Postavke · Lozinka za prijavu", "Lozinka je spremljena u zaštićenom obliku, ne kao običan tekst."],
  ["SESSION_SECRET", "Postavke · Prijava ostaje spremljena", "Čuva prijavu da ne moraš unositi lozinku na svakoj stranici."],
  ["DATABASE_URL", "Postavke · Baza sadržaja", "Uključi se sama kad spojiš bazu."],
  ["BLOB_READ_WRITE_TOKEN", "Postavke · Spremanje fotografija", "Nove fotografije spremaju se ovdje."],
];

export default function SettingsPanel() {
  const [status, setStatus] = useState<Status | null>(null);

  useEffect(() => {
    fetch("/api/admin/status", { cache: "no-store" })
      .then((response) => (response.ok ? response.json() : null))
      .then(setStatus)
      .catch(() => undefined);
  }, []);

  const bazaSpojena = status?.source === "postgres" || Boolean(status?.env.DATABASE_URL);
  const bazaNaslov = !status ? "Baza: …" : bazaSpojena ? "Baza: spojena" : status.source === "file" ? "Baza: spremljena na ovom računalu" : "Baza: nije spojena";

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Postavke</h1>
        <p className="mt-1 text-sm text-stone-500">Isti izgled može se prenijeti na drugu kuću: mijenjaju se samo logo i boja.</p>
      </div>
      {status?.notice ? <p className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm">{status.notice}</p> : null}
      <section className="rounded-2xl border border-stone-200 bg-white p-4">
        <h2 className="font-semibold">{bazaNaslov}</h2>
        <p className="mt-1 text-sm leading-relaxed text-stone-500">Besplatno spremište za tekstove, slike i cijene.</p>
        {bazaSpojena ? null : (
          <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-stone-600">
            <li>Otvori projekt <strong>villa-luxury-ulika</strong>.</li>
            <li>Storage → <strong>Create Database</strong> → <strong>Neon</strong>.</li>
            <li>Odaberi besplatni plan. Kartica nije potrebna.</li>
            <li>Spoji bazu na objavu, pretpregled i razvoj.</li>
            <li>Otvori ovu stranicu ponovno. Postojeći tekstovi, slike i cijene uvezu se sami. Javna stranica ostaje ista dok nešto ne promijeniš.</li>
          </ol>
        )}
      </section>
      <section className="rounded-2xl border border-stone-200 bg-white p-4">
        <h2 className="font-semibold">{!status ? "Slike: …" : status.blob ? "Slike: spremanje radi" : "Slike: spremanje ne radi"}</h2>
        {status && !status.blob ? <p className="mt-1 text-sm text-stone-500">Nove fotografije se još ne mogu spremiti. Postojeće slike na stranici ostaju.</p> : null}
        <ul className="mt-3 space-y-3">
          {envHelp.map(([key, label, help]) => (
            <li key={key} className="text-sm">
              <p className="font-medium text-stone-800">
                {label}{" "}
                <span className={(key === "BLOB_READ_WRITE_TOKEN" ? status?.blob : status?.env[key]) ? "text-emerald-700" : "text-stone-400"}>{(key === "BLOB_READ_WRITE_TOKEN" ? status?.blob : status?.env[key]) ? "postavljeno" : "nije postavljeno ovdje"}</span>
              </p>
              <p className="text-sm font-normal text-stone-500">{help}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
