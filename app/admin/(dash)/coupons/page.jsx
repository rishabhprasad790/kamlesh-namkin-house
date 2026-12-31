"use client";

import { useEffect, useState } from "react";
import { rupees } from "@/lib/catalog";

/* Coupons — create discount codes, turn them on/off, delete them.
   Customers apply these in the cart; the server re-checks at checkout. */

const BLANK = {
  code: "",
  type: "percent",
  value: 10,
  minSubtotal: 0,
  expiresAt: "",
  maxUses: 0,
  active: true,
};

export default function AdminCoupons() {
  const [coupons, setCoupons] = useState(null);
  const [draft, setDraft] = useState({ ...BLANK });
  const [status, setStatus] = useState("");

  useEffect(() => {
    fetch("/api/admin/coupons")
      .then((r) => r.json())
      .then((d) => setCoupons(d.coupons));
  }, []);

  async function refresh() {
    const d = await (await fetch("/api/admin/coupons")).json();
    setCoupons(d.coupons);
  }

  async function create(event) {
    event.preventDefault();
    setStatus("");
    const res = await fetch("/api/admin/coupons", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(draft),
    });
    const data = await res.json();
    if (!res.ok) return setStatus(data.error || "Could not save.");
    setDraft({ ...BLANK });
    setStatus(`Coupon ${data.coupon.code} saved ✓`);
    refresh();
  }

  async function toggle(coupon) {
    await fetch("/api/admin/coupons", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...coupon, active: !coupon.active }),
    });
    refresh();
  }

  async function remove(coupon) {
    if (!confirm(`Delete coupon ${coupon.code}?`)) return;
    const params = new URLSearchParams({ code: coupon.code });
    await fetch(`/api/admin/coupons?${params}`, { method: "DELETE" });
    refresh();
  }

  if (!coupons) return <p>Loading…</p>;

  return (
    <>
      <h1>Coupons</h1>

      <form className="adm-form adm-combo" onSubmit={create}>
        <h2>New coupon</h2>
        <div className="adm-form">
          <label className="adm-field">
            Code
            <input
              value={draft.code}
              onChange={(e) => setDraft((d) => ({ ...d, code: e.target.value.toUpperCase() }))}
              placeholder="SAVE10"
              required
            />
          </label>
          <label className="adm-field">
            Type
            <select value={draft.type} onChange={(e) => setDraft((d) => ({ ...d, type: e.target.value }))}>
              <option value="percent">Percentage off</option>
              <option value="flat">Flat ₹ off</option>
            </select>
          </label>
          <label className="adm-field">
            {draft.type === "percent" ? "Percent (1–90)" : "Amount (₹)"}
            <input
              type="number"
              min="1"
              value={draft.value}
              onChange={(e) => setDraft((d) => ({ ...d, value: Number(e.target.value) }))}
              required
            />
          </label>
          <label className="adm-field">
            Minimum order (₹)
            <input
              type="number"
              min="0"
              value={draft.minSubtotal}
              onChange={(e) => setDraft((d) => ({ ...d, minSubtotal: Number(e.target.value) }))}
            />
          </label>
          <label className="adm-field">
            Expires on (optional)
            <input
              type="date"
              value={draft.expiresAt}
              onChange={(e) => setDraft((d) => ({ ...d, expiresAt: e.target.value }))}
            />
          </label>
          <label className="adm-field">
            Max uses (0 = unlimited)
            <input
              type="number"
              min="0"
              value={draft.maxUses}
              onChange={(e) => setDraft((d) => ({ ...d, maxUses: Number(e.target.value) }))}
            />
          </label>
          <label className="adm-check">
            <input
              type="checkbox"
              checked={draft.active}
              onChange={(e) => setDraft((d) => ({ ...d, active: e.target.checked }))}
            />
            Active right away
          </label>
        </div>
        <div className="adm-save">
          <button className="btn" type="submit">
            Save coupon
          </button>
          {status && <span className="co-status">{status}</span>}
        </div>
      </form>

      {coupons.length === 0 ? (
        <p className="adm-empty">No coupons yet — create the first one above.</p>
      ) : (
        <div className="adm-scroll">
          <table className="adm-table">
            <thead>
              <tr>
                <th>Code</th>
                <th>Discount</th>
                <th>Min order</th>
                <th>Expires</th>
                <th>Used</th>
                <th>Active</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {coupons.map((c) => (
                <tr key={c.code}>
                  <td>
                    <b>{c.code}</b>
                  </td>
                  <td>{c.type === "percent" ? `${c.value}%` : rupees(c.value)}</td>
                  <td>{c.minSubtotal ? rupees(c.minSubtotal) : "—"}</td>
                  <td>{c.expiresAt || "never"}</td>
                  <td>
                    {c.timesUsed}
                    {c.maxUses > 0 ? ` / ${c.maxUses}` : ""}
                  </td>
                  <td>
                    <label className="adm-switch">
                      <input type="checkbox" checked={c.active} onChange={() => toggle(c)} />
                      {c.active ? "on" : "off"}
                    </label>
                  </td>
                  <td>
                    <button type="button" className="text-btn" onClick={() => remove(c)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
