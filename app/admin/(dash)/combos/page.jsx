"use client";

import { useEffect, useState } from "react";
import { imageSrc } from "@/lib/catalog";

/* Offers (combo packs) — edit what is in them and what they cost. */

export default function AdminCombos() {
  const [combos, setCombos] = useState(null);
  const [products, setProducts] = useState([]);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetch("/api/admin/combos")
      .then((r) => r.json())
      .then((d) => setCombos(d.combos));
    fetch("/api/admin/products")
      .then((r) => r.json())
      .then((d) => setProducts(d.products));
  }, []);

  if (!combos) return <p>Loading…</p>;

  const set = (i, key, value) =>
    setCombos((list) => list.map((c, idx) => (idx === i ? { ...c, [key]: value } : c)));

  const toggleItem = (i, id) =>
    setCombos((list) =>
      list.map((c, idx) =>
        idx === i
          ? {
              ...c,
              items: c.items.includes(id) ? c.items.filter((x) => x !== id) : [...c.items, id],
            }
          : c
      )
    );

  function addCombo() {
    setCombos((list) => [
      ...list,
      {
        id: `combo-${Date.now().toString(36)}`,
        name: "New combo",
        text: "",
        weight: "",
        price: 0,
        mrp: 0,
        items: [],
      },
    ]);
  }

  async function save() {
    setBusy(true);
    setStatus("");
    try {
      const res = await fetch("/api/admin/combos", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ combos }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not save.");
      setCombos(data.combos);
      setStatus("Saved ✓");
    } catch (err) {
      setStatus(err.message);
    } finally {
      setBusy(false);
    }
  }

  function removeCombo(i) {
    if (combos[i].items.length && !confirm(`Delete "${combos[i].name}"?`)) return;
    setCombos((list) => list.filter((_, idx) => idx !== i));
  }

  return (
    <>
      <div className="adm-head">
        <h1>Offers &amp; combos</h1>
        <button type="button" className="btn" onClick={addCombo}>
          Add combo
        </button>
      </div>

      {combos.map((combo, i) => (
        <div key={combo.id} className="adm-combo">
          <div className="adm-form">
            <label className="adm-field">
              Name
              <input value={combo.name} onChange={(e) => set(i, "name", e.target.value)} />
            </label>
            <label className="adm-field">
              Price (₹)
              <input
                type="number"
                min="1"
                value={combo.price}
                onChange={(e) => set(i, "price", Number(e.target.value))}
              />
            </label>
            <label className="adm-field">
              MRP (₹, shown struck through)
              <input
                type="number"
                min="0"
                value={combo.mrp}
                onChange={(e) => set(i, "mrp", Number(e.target.value))}
              />
            </label>
            <label className="adm-field">
              Weight note (e.g. “1 kg in total”)
              <input value={combo.weight} onChange={(e) => set(i, "weight", e.target.value)} />
            </label>
            <label className="adm-field adm-span">
              Description
              <input value={combo.text} onChange={(e) => set(i, "text", e.target.value)} />
            </label>
          </div>

          <p className="adm-field">Namkeens inside (each shows as a bowl):</p>
          <div className="adm-pick">
            {products.map((p) => (
              <label key={p.id} className="adm-pick-item">
                <input
                  type="checkbox"
                  checked={combo.items.includes(p.id)}
                  onChange={() => toggleItem(i, p.id)}
                />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={imageSrc(p, "top")} alt="" width="40" height="40" />
                {p.name}
              </label>
            ))}
          </div>

          <button type="button" className="text-btn adm-dim" onClick={() => removeCombo(i)}>
            Delete this combo
          </button>
        </div>
      ))}

      <div className="adm-save">
        <button className="btn" type="button" onClick={save} disabled={busy}>
          {busy ? "Saving…" : "Save all combos"}
        </button>
        {status && <span className="co-status">{status}</span>}
      </div>
    </>
  );
}
