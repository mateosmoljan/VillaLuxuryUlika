"use client";

import { useEffect, useState } from "react";

type Status = {
  source: string;
  blob: boolean;
  env: Record<string, boolean>;
  notice: string;
};

const envHelp = [
  ["HOST_PASSWORD_HASH", "Postavke · Hash lozinke za prijavu", "Bcrypt hash, ne sama lozinka. Naredba ispiše samo hash: node -e \"console.log(require('bcryptjs').hashSync(process.argv[1], 12))\" -- zamijeni-ovaj-tekst"],
  ["SESSION_SECRET", "Postavke · Tajna za prijavnu sesiju", "Duga slučajna tajna za potpis kolačića. Na Productionu već postoji."],
  ["DATABASE_URL", "Postavke · Adresa baze sadržaja", "Neon je postavlja sam kad spojiš besplatnu bazu."],
  ["BLOB_READ_WRITE_TOKEN", "Postavke · Pristup spremištu fotografija", "Vercel Blob. Na ovom projektu je već spojen."],
];

export default function SettingsPanel() {
  const [status, setStatus] = useState<Status | null>(null);

  useEffect(() => {
    fetch("/api/admin/status", { cache: "no-store" })
      .then((response) => (response.ok ? response.json() : null))
      .then(setStatus)
      .catch(() => undefined);
  }, []);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Postavke</h1>
        <p className="mt-1 text-sm text-stone-500">Isti izgled može se prenijeti na drugu kuću: mijenjaju se samo logo i boja.</p>
      </div>
      {status?.notice ? <p className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm">{status.notice}</p> : null}
      <section className="rounded-2xl border border-stone-200 bg-white p-4">
        <h2 className="font-semibold">Neon Postgres, besplatni plan</h2>
        <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-stone-600">
          <li>Otvori Vercel → projekt <strong>villa-luxury-ulika</strong>.</li>
          <li>Storage → <strong>Create Database</strong> → <strong>Neon</strong>.</li>
          <li>Odaberi plan <strong>Free</strong>. Kartica nije potrebna.</li>
          <li>Spoji bazu na Production, Preview i Development.</li>
          <li>Otvori /admin. Postojeći tekstovi, slike i cijene uvezu se sami. Javna stranica ostaje ista dok nešto ne promijeniš.</li>
        </ol>
        <p className="mt-3 text-sm">{status?.env.DATABASE_URL ? "DATABASE_URL je postavljen u ovom okruženju." : "DATABASE_URL još nije postavljen u ovom okruženju."}</p>
      </section>
      <section className="rounded-2xl border border-stone-200 bg-white p-4">
        <h2 className="font-semibold">Varijable</h2>
        <ul className="mt-3 space-y-3">
          {envHelp.map(([key, label, help]) => (
            <li key={key} className="text-sm">
              <p className="font-medium text-stone-800">
                {label}{" "}
                <span className={status?.env[key] ? "text-emerald-700" : "text-stone-400"}>{status?.env[key] ? "postavljeno" : "nije postavljeno ovdje"}</span>
              </p>
              <p className="text-[11px] text-stone-400">{key}</p>
              <p className="text-stone-500">{help}</p>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-sm text-stone-500">Blob: {status?.blob ? "spojen" : "nije spojen u ovom okruženju"}.</p>
      </section>
    </div>
  );
}
