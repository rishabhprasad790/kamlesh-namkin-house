"use client";
import { useEffect, useState } from "react";
import T from "@/components/T";

export default function LoginPage() {
  const [user, setUser] = useState(null);
  const [mode, setMode] = useState("login");
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/auth").then((r) => r.json()).then((d) => setUser(d.email)).catch(() => {});
  }, []);

  async function submit(e) {
    e.preventDefault();
    setError("");
    const body = { ...Object.fromEntries(new FormData(e.currentTarget)), mode };
    try {
      const r = await fetch("/api/auth", { method: "POST", body: JSON.stringify(body) });
      const d = await r.json();
      if (r.ok) setUser(d.email); else setError(d.error);
    } catch { setError("Something went wrong. Please try again."); }
  }

  if (user) return (
    <div className="adm-login">
      <p>{user}</p>
      <button className="btn" onClick={async () => { await fetch("/api/auth", { method: "DELETE" }); setUser(null); }}><T>Logout</T></button>
    </div>
  );

  const title = mode === "login" ? "Login" : "Sign up";
  return (
    <div className="adm-login">
      <form onSubmit={submit}>
        <h1><T>{title}</T></h1>
        <label><T>Email</T><input name="email" type="email" autoComplete="email" required /></label>
        <label><T>Password</T><input name="password" type="password" minLength={8} required /></label>
        {error && <p role="alert">{error}</p>}
        <button className="btn"><T>{title}</T></button>
        <button type="button" className="text-btn" onClick={() => setMode(mode === "login" ? "signup" : "login")}>
          <T>{mode === "login" ? "Sign up" : "Login"}</T>
        </button>
      </form>
    </div>
  );
}
