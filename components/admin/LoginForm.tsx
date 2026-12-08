"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { adminBrand } from "@/lib/admin/brand";

export default function LoginForm({ configured }: { configured: boolean }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setPending(true);
    setError("");
    const response = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    setPending(false);
    if (response.status === 503) {
      setError("Prijava nije postavljena. U Vercelu dodaj HOST_EMAIL, HOST_PASSWORD_HASH i SESSION_SECRET.");
      return;
    }
    if (response.status === 429) {
      setError("Previše pokušaja. Pričekaj 15 minuta.");
      return;
    }
    if (!response.ok) {
      setError("E-mail ili lozinka nisu točni.");
      return;
    }
    router.push("/admin");
    router.refresh();
  }

  return (
    <form className="login" onSubmit={submit}>
      <img src={adminBrand.logoSrc} alt="" className="mb-4 h-12 w-12 rounded-xl" />
      <h1>Prijava domaćina</h1>
      <p className="mb-4 text-sm text-stone-500">Samo za domaćina. Nema javne registracije.</p>
      {configured ? null : (
        <p className="mb-4 text-sm text-stone-600">
          Za Production u Vercelu postavi <code>HOST_EMAIL</code>, <code>HOST_PASSWORD_HASH</code> i <code>SESSION_SECRET</code>.
          Javna stranica radi i bez toga.
        </p>
      )}
      <label>
        E-mail
        <input type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} required />
      </label>
      <label>
        Lozinka
        <input type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required />
      </label>
      {error ? <p className="error">{error}</p> : null}
      <button className="gold" type="submit" disabled={pending || !configured}>
        {pending ? "Prijavljujem…" : "Prijava"}
      </button>
    </form>
  );
}
