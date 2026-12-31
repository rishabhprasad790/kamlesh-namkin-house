"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { categories, imageSrc } from "@/lib/catalog";

/* Product editor — new (id = "new") or existing. Prices, text, and photo
   uploads for the five shots used around the site. */

const SHOTS = [
  ["macro", "Close up"],
  ["photo", "In the bowl"],
  ["side", "From the side"],
  ["top", "From above"],
  ["table", "On the table"],
];

const BLANK = {
  id: "",
  name: "",
  tag: "",
  cat: "mix",
  best: false,
  color: "#C8501A",
  prices: { "250 g": 120 },
  short: "",
  text: "",
  ingredients: "",
  allergy: "",
  serve: "",
};

export default function AdminProductEditor() {
  const router = useRouter();
  const [isNew, setIsNew] = useState(false);
  const [product, setProduct] = useState(null);
  const [uploads, setUploads] = useState({}); // kind → uploaded url
  const [status, setStatus] = useState(""); // "Saved ✓" / error
  const [busy, setBusy] = useState(false);
  const [loadedId, setLoadedId] = useState(null);
  const idRef = useRef(null);

  useEffect(() => {
    const parts = window.location.pathname.split("/");
    const id = parts[parts.length - 1];
    setIsNew(id === "new");
    if (id === "new") {
      setProduct({ ...BLANK });
      setLoadedId("new");
      return;
    }
    fetch("/api/admin/products")
      .then((r) => r.json())
      .then((d) => {
        const found = d.products.find((p) => p.id === id);
        if (!found) {
          setStatus("That product does not exist.");
          return;
        }
        setProduct({ ...found });
        setUploads(found.images || {});
        setLoadedId(found.id);
      });
  }, []);

  if (!product) return <p>{status || "Loading…"}</p>;

  const set = (key, value) => setProduct((p) => ({ ...p, [key]: value }));

  function setPack(i, key, value) {
    const entries = Object.entries(product.prices);
    entries[i] = key === "label" ? [value, entries[i][1]] : [entries[i][0], Number(value) || 0];
    setProduct((p) => ({ ...p, prices: Object.fromEntries(entries) }));
  }
  function addPack() {
    const entries = Object.entries(product.prices);
    entries.push([`Pack ${entries.length + 1}`, 0]);
    setProduct((p) => ({ ...p, prices: Object.fromEntries(entries) }));
  }
  function removePack(i) {
    const entries = Object.entries(product.prices).filter((_, idx) => idx !== i);
    setProduct((p) => ({ ...p, prices: Object.fromEntries(entries) }));
  }

  async function upload(kind, file) {
    if (!file) return;
    setStatus("");
    const form = new FormData();
    form.append("product", product.id);
    form.append("kind", kind);
    form.append("file", file);
    const res = await fetch("/api/admin/upload", { method: "POST", body: form });
    const data = await res.json();
    if (!res.ok) {
      setStatus(data.error || "Upload failed.");
      return;
    }
    setUploads((u) => ({ ...u, [kind]: data.url }));
    setStatus("Photo uploaded ✓");
  }

  async function removeUpload(kind) {
    const params = new URLSearchParams({ product: product.id, kind });
    const res = await fetch(`/api/admin/upload?${params}`, { method: "DELETE" });
    if (!res.ok) return setStatus("Could not remove photo.");
    setUploads((u) => {
      const next = { ...u };
      delete next[kind];
      return next;
    });
  }

  async function save(event) {
    event.preventDefault();
    setBusy(true);
    setStatus("");
    try {
      const res = await fetch(isNew ? "/api/admin/products" : `/api/admin/products/${product.id}`, {
        method: isNew ? "POST" : "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(product),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not save.");
      setStatus("Saved ✓");
      if (isNew) router.replace(`/admin/products/${data.product.id}`);
    } catch (err) {
      setStatus(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (!confirm(`Delete ${product.name}?`)) return;
    const res = await fetch(`/api/admin/products/${product.id}`, { method: "DELETE" });
    if (res.ok) router.push("/admin/products");
    else setStatus("Could not delete.");
  }

  return (
    <form onSubmit={save}>
      <p>
        <Link className="link" href="/admin/products">
          ← All products
        </Link>
      </p>
      <div className="adm-head">
        <h1>{isNew ? "Add namkeen" : product.name}</h1>
        {!isNew && (
          <button type="button" className="adm-danger" onClick={remove}>
            Delete product
          </button>
        )}
      </div>

      <div className="adm-form">
        <label className="adm-field">
          Name
          <input value={product.name} onChange={(e) => set("name", e.target.value)} required maxLength={60} />
        </label>

        {isNew ? (
          <label className="adm-field">
            ID (used in links and photo names)
            <input
              ref={idRef}
              value={product.id}
              onChange={(e) => set("id", e.target.value.toLowerCase().replace(/[^a-z0-9-]+/g, "-"))}
              placeholder="e.g. masala-peanuts"
              pattern="[a-z0-9-]+"
              required
            />
          </label>
        ) : (
          <p className="adm-field adm-dim">ID: {product.id} (fixed after creation)</p>
        )}

        <label className="adm-field">
          Tag line
          <input value={product.tag} onChange={(e) => set("tag", e.target.value)} maxLength={80} />
        </label>

        <label className="adm-field">
          Category
          <select value={product.cat} onChange={(e) => set("cat", e.target.value)}>
            {Object.entries(categories).filter(([k]) => k !== "best").map(([k, label]) => (
              <option key={k} value={k}>
                {label}
              </option>
            ))}
          </select>
        </label>

        <label className="adm-field">
          Colour (card background)
          <input type="color" value={product.color} onChange={(e) => set("color", e.target.value)} />
        </label>

        <label className="adm-check">
          <input
            type="checkbox"
            checked={Boolean(product.best)}
            onChange={(e) => set("best", e.target.checked)}
          />
          Best seller (shown on the home page)
        </label>

        <div className="adm-field adm-span">
          Packs &amp; prices
          <div className="adm-packs">
            {Object.entries(product.prices).map(([label, price], i) => (
              <div key={i} className="adm-pack-row">
                <input value={label} onChange={(e) => setPack(i, "label", e.target.value)} required />
                <input
                  type="number"
                  min="1"
                  step="1"
                  value={price}
                  onChange={(e) => setPack(i, "price", e.target.value)}
                  required
                />
                <span>₹</span>
                <button type="button" className="text-btn" onClick={() => removePack(i)}>
                  Remove
                </button>
              </div>
            ))}
          </div>
          <button type="button" className="text-btn" onClick={addPack}>
            + Add pack size
          </button>
        </div>

        <label className="adm-field adm-span">
          Short description (card text)
          <input value={product.short} onChange={(e) => set("short", e.target.value)} maxLength={160} />
        </label>
        <label className="adm-field adm-span">
          Full description
          <textarea rows={3} value={product.text} onChange={(e) => set("text", e.target.value)} />
        </label>
        <label className="adm-field adm-span">
          Ingredients
          <textarea rows={2} value={product.ingredients} onChange={(e) => set("ingredients", e.target.value)} />
        </label>
        <label className="adm-field">
          Allergy advice
          <input value={product.allergy} onChange={(e) => set("allergy", e.target.value)} />
        </label>
        <label className="adm-field">
          Serve it with
          <input value={product.serve} onChange={(e) => set("serve", e.target.value)} />
        </label>
      </div>

      <h2>Photos</h2>
      {!isNew ? (
        <div className="adm-kinds">
          {SHOTS.map(([kind, label]) => (
            <figure key={kind} className="adm-kind">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={uploads[kind] || imageSrc(product, kind)}
                alt={label}
                width="160"
                height="160"
              />
              <figcaption>
                {label}
                {uploads[kind] && <span className="adm-dim"> (custom)</span>}
                <input type="file" accept="image/*" onChange={(e) => upload(kind, e.target.files?.[0])} />
                {uploads[kind] && (
                  <button type="button" className="text-btn" onClick={() => removeUpload(kind)}>
                    Reset to original
                  </button>
                )}
              </figcaption>
            </figure>
          ))}
        </div>
      ) : (
        <p className="note">Save the product first — then you can upload its photos.</p>
      )}

      <div className="adm-save">
        <button className="btn" type="submit" disabled={busy}>
          {busy ? "Saving…" : isNew ? "Create product" : "Save changes"}
        </button>
        {status && <span className="co-status">{status}</span>}
      </div>
    </form>
  );
}
