"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { rupees } from "@/lib/catalog";

/* Dashboard — the state of the shop at a glance. */

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/admin/stats")
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error("Login expired."))))
      .then(setStats)
      .catch((e) => setError(e.message));
  }, []);

  if (error) return <p className="co-status error">{error}</p>;
  if (!stats) return <p>Loading…</p>;

  const cards = [
    { label: "Namkeens", value: stats.products, href: "/admin/products" },
    { label: "Offer packs", value: stats.combos, href: "/admin/combos" },
    {
      label: "Active coupons",
      value: stats.coupons.filter((c) => c.active).length,
      href: "/admin/coupons",
    },
    { label: "Orders", value: stats.orders, href: "/admin/orders" },
    { label: "Order value", value: rupees(stats.revenue), href: "/admin/orders" },
  ];

  return (
    <>
      <h1>Dashboard</h1>
      <div className="adm-grid">
        {cards.map((c) => (
          <Link key={c.label} className="adm-card" href={c.href}>
            <span>{c.label}</span>
            <b>{c.value}</b>
          </Link>
        ))}
      </div>

      <h2>Latest orders</h2>
      {stats.recentOrders.length === 0 ? (
        <p className="adm-empty">No orders yet — they will appear here as they come in.</p>
      ) : (
        <div className="adm-scroll">
          <table className="adm-table">
            <thead>
              <tr>
                <th>Ref</th>
                <th>Customer</th>
                <th>Packs</th>
                <th>Total</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {stats.recentOrders.map((o) => (
                <tr key={o.ref}>
                  <td>{o.ref}</td>
                  <td>
                    {o.customer?.name}
                    <span className="adm-dim"> · {o.customer?.phone}</span>
                  </td>
                  <td>{o.itemCount}</td>
                  <td>{rupees(o.total ?? o.subtotal)}</td>
                  <td>
                    <span className={`adm-status ${o.status}`}>{o.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p style={{ marginTop: 20 }}>
        <Link className="link" href="/admin/orders">
          See all orders
        </Link>
      </p>
    </>
  );
}
