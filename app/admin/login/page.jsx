"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminLoginPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Wrong password.");
      router.replace("/admin");
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <div className="adm-login">
      <form onSubmit={submit}>
        <h1>Admin</h1>
        <p className="lead">Manage the shop: prices, photos, offers and orders.</p>
        <label>
          Password
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoFocus
            required
          />
        </label>
        {error && <p className="co-status error">{error}</p>}
        <button className="btn" type="submit" disabled={busy}>
          {busy ? "Checking…" : "Log in"}
        </button>
        <p className="note">
          Default password for local testing: <b>namkin1987</b> — change it by
          setting the ADMIN_PASSWORD environment variable.
        </p>
      </form>
    </div>
  );
}
