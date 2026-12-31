"use client";

import { useEffect, useState } from "react";
import { rupees } from "@/lib/catalog";

/* Orders — the order book: check, confirm, dispatch, delete. */

const STATUSES = ["new", "confirmed", "dispatched", "delivered"];

export default function AdminOrders() {
  const [orders, setOrders] = useState(null);

  useEffect(() => {
    fetch("/api/admin/orders")
      .then((r) => (r.ok ? r.json() : { orders: [] }))
      .then((d) => setOrders(d.orders));
  }, []);

  async function setStatus(ref, status) {
    await fetch(`/api/admin/orders/${ref}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    setOrders((list) => list.map((o) => (o.ref === ref ? { ...o, status } : o)));
  }

  async function remove(ref) {
    if (!confirm(`Delete order ${ref}?`)) return;
    await fetch(`/api/admin/orders/${ref}`, { method: "DELETE" });
    setOrders((list) => list.filter((o) => o.ref !== ref));
  }

  if (!orders) return <p>Loading…</p>;

  return (
    <>
      <h1>Orders</h1>
      {orders.length === 0 ? (
        <p className="adm-empty">
          No orders yet. Place one from the shop to see how it works — it will
          appear here instantly.
        </p>
      ) : (
        <div className="adm-scroll">
          <table className="adm-table">
            <thead>
              <tr>
                <th>Ref</th>
                <th>When</th>
                <th>Customer</th>
                <th>Items</th>
                <th>Subtotal</th>
                <th>Coupon</th>
                <th>Total</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.ref}>
                  <td>
                    <b>{o.ref}</b>
                  </td>
                  <td className="adm-dim">
                    {new Date(o.createdAt).toLocaleString("en-IN", { dateStyle: "short", timeStyle: "short" })}
                  </td>
                  <td>
                    {o.customer?.name}
                    <br />
                    <span className="adm-dim">
                      {o.customer?.phone} · {o.customer?.address}
                    </span>
                  </td>
                  <td title={o.items.map((l) => `${l.name} (${l.pack}) × ${l.qty}`).join("\n")}>
                    {o.items.map((l) => `${l.name} (${l.pack}) × ${l.qty}`).join(", ")}
                  </td>
                  <td>{rupees(o.subtotal)}</td>
                  <td>{o.coupon ? `${o.coupon} (−${rupees(o.discount || 0)})` : "—"}</td>
                  <td>
                    <b>{rupees(o.total ?? o.subtotal)}</b>
                  </td>
                  <td>
                    <select value={o.status} onChange={(e) => setStatus(o.ref, e.target.value)}>
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <button type="button" className="text-btn" onClick={() => remove(o.ref)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="note">
        Orders are stored locally (data/orders.json, kept out of GitHub). On
        Vercel they last only while the server is warm — connect a database for
        permanent orders.
      </p>
    </>
  );
}
