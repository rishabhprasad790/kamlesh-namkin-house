"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { firstPack, imageSrc, rupees } from "@/lib/catalog";

/* Products — every namkeen in one table, with add / edit / delete. */

export default function AdminProducts() {
  const [list, setList] = useState(null);
  const [error, setError] = useState("");

  async function load() {
    const res = await fetch("/api/admin/products");
    if (!res.ok) return setError("Could not load products.");
    setList((await res.json()).products);
  }
  useEffect(() => {
    load();
  }, []);

  async function remove(product) {
    if (!confirm(`Delete ${product.name}? It will also be removed from combos.`)) return;
    const res = await fetch(`/api/admin/products/${product.id}`, { method: "DELETE" });
    if (!res.ok) {
      setError("Could not delete — is storage read-only?");
      return;
    }
    load();
  }

  if (error) return <p className="co-status error">{error}</p>;
  if (!list) return <p>Loading…</p>;

  return (
    <>
      <div className="adm-head">
        <h1>Products</h1>
        <Link className="btn" href="/admin/products/new">
          Add namkeen
        </Link>
      </div>

      <div className="adm-scroll">
        <table className="adm-table">
          <thead>
            <tr>
              <th aria-hidden="true"></th>
              <th>Name</th>
              <th>Category</th>
              <th>Packs &amp; prices</th>
              <th>Best</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {list.map((p) => (
              <tr key={p.id}>
                <td>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img className="adm-thumb" src={imageSrc(p, "macro")} alt="" width="56" height="56" />
                </td>
                <td>
                  <b>{p.name}</b>
                  <span className="adm-dim"> · {p.id}</span>
                  <br />
                  <span className="adm-dim">{p.tag}</span>
                </td>
                <td>{p.cat}</td>
                <td>
                  {Object.entries(p.prices)
                    .map(([pack, price]) => `${pack} ${rupees(price)}`)
                    .join(" · ")}
                </td>
                <td>{p.best ? "★" : ""}</td>
                <td className="adm-row-actions">
                  <Link className="link" href={`/admin/products/${p.id}`}>
                    Edit
                  </Link>
                  <button type="button" className="text-btn" onClick={() => remove(p)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="note">Uploaded photos and price changes appear on the site immediately.</p>
    </>
  );
}
