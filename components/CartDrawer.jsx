"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useCart } from "@/lib/cart-context";
import { rupees, shop } from "@/lib/catalog";

/* The cart drawer. Quantities and totals live in the cart context.
   "Place order" sends the cart to POST /api/orders, where it is
   validated and priced again on the server — the browser is never trusted. */

export default function CartDrawer() {
  const {
    lines,
    count,
    subtotal,
    discount,
    total,
    coupon,
    applyCoupon,
    clearCoupon,
    setQty,
    remove,
    clear,
    lineInfo,
    cartOpen,
    setCartOpen,
    whatsappUrl,
    emailUrl,
  } = useCart();

  const ref = useRef(null);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [couponError, setCouponError] = useState("");
  const [placed, setPlaced] = useState(null); // the stored order after success

  // Keep the native <dialog> in sync with the React open state.
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (cartOpen && !d.open) d.showModal();
    if (!cartOpen && d.open) d.close();
  }, [cartOpen]);

  // Closing via Esc or backdrop resets the form state for next time.
  function closeDrawer() {
    setCartOpen(false);
    if (placed) {
      setPlaced(null);
      setError("");
    }
  }

  async function placeOrder(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setError("");
    setSending(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.get("name"),
          phone: data.get("phone"),
          address: data.get("address"),
          coupon: coupon?.code || "",
          items: lines.map((l) => ({ id: l.id, pack: l.pack, qty: l.qty })),
        }),
      });
      const body = await res.json();
      if (!res.ok) throw new Error(body.error || "Something went wrong.");
      setPlaced(body.order);
      clear(); // cart is now an order — empty it
      form.reset();
    } catch (err) {
      setError(
        err.message +
          " You can still order on WhatsApp or by email — we will sort it out."
      );
    } finally {
      setSending(false);
    }
  }

  async function tryCoupon(event) {
    event.preventDefault();
    const code = new FormData(event.currentTarget).get("coupon");
    setCouponError("");
    try {
      await applyCoupon(code);
    } catch (err) {
      setCouponError(err.message);
    }
  }

  const left = shop.freeShippingOver - subtotal;
  const items = lines.map((l) => ({ line: l, info: lineInfo(l) }));

  return (
    <dialog
      id="cart"
      ref={ref}
      aria-labelledby="cart-title"
      onClick={(e) => {
        if (e.target === ref.current) closeDrawer();
      }}
      onClose={closeDrawer}
    >
      <div className="drawer">
        <div className="drawer-head">
          <h2 id="cart-title">Your cart</h2>
          <button
            type="button"
            className="icon"
            aria-label="Close cart"
            onClick={closeDrawer}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="m5 5 14 14M19 5 5 19" />
            </svg>
          </button>
        </div>

        <div id="cart-body">
          {placed ? (
            /* ── Order placed ── */
            <div className="order-done">
              <p className="h3">Order placed!</p>
              <p>
                Reference <b>{placed.ref}</b>
              </p>
              <p>
                {placed.itemCount} pack{placed.itemCount === 1 ? "" : "s"} ·{" "}
                {rupees(placed.total)}
                {placed.discount > 0 && (
                  <span className="save-note"> (saved {rupees(placed.discount)} with {placed.coupon})</span>
                )}{" "}
                ·{" "}
                {placed.shipping === "free-express"
                  ? "free express shipping"
                  : "shipping confirmed on call"}
                .
              </p>
              <p>
                We will call you on{" "}
                <b>{placed.customer.phone}</b> to confirm delivery and payment.
              </p>
              <button type="button" className="btn" onClick={closeDrawer}>
                Keep shopping
              </button>
            </div>
          ) : !items.length ? (
            /* ── Empty cart ── */
            <div className="cart-empty">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/sp-tum-tum-top.avif" alt="" width="180" height="180" />
              <p className="h3">Nothing here yet</p>
              <p>Start with Tam Tam, our best seller.</p>
              <Link className="btn" href="/shop" onClick={closeDrawer}>
                Shop the range
              </Link>
            </div>
          ) : (
            /* ── Cart with items ── */
            <>
              <div className="ship">
                <p>
                  {left > 0
                    ? `Add ${rupees(left)} more for free express shipping`
                    : "Your order ships free by express"}
                </p>
                <div className="ship-bar">
                  <i
                    style={{
                      width: `${Math.min(100, (subtotal / shop.freeShippingOver) * 100)}%`,
                    }}
                  />
                </div>
              </div>

              <ul className="lines">
                {items.map(({ line, info }, i) => (
                  <li key={`${line.id}|${line.pack}`}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={info.pic} alt="" width="84" height="84" />
                    <div>
                      <p className="line-name">{info.name}</p>
                      <p className="line-pack">{info.pack}</p>
                      <div className="qty" role="group" aria-label={`Quantity of ${info.name}`}>
                        <button
                          type="button"
                          aria-label={`One fewer ${info.name}`}
                          onClick={() => setQty(i, line.qty - 1)}
                        >
                          −
                        </button>
                        <span>{line.qty}</span>
                        <button
                          type="button"
                          aria-label={`One more ${info.name}`}
                          onClick={() => setQty(i, line.qty + 1)}
                        >
                          +
                        </button>
                      </div>
                    </div>
                    <div className="line-end">
                      <b>{rupees(info.price * line.qty)}</b>
                      <button
                        type="button"
                        className="text-btn"
                        aria-label={`Remove ${info.name}`}
                        onClick={() => remove(i)}
                      >
                        Remove
                      </button>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="cart-foot">
                <p className="sub">
                  <span>Subtotal ({count} item{count === 1 ? "" : "s"})</span>
                  <b>{rupees(subtotal)}</b>
                </p>

                {coupon && discount > 0 ? (
                  <p className="coupon-on">
                    <b>{coupon.code}</b> {coupon.description} — you save{" "}
                    {rupees(discount)}{" "}
                    <button type="button" className="text-btn" onClick={clearCoupon}>
                      Remove
                    </button>
                  </p>
                ) : (
                  <form className="coupon" onSubmit={tryCoupon}>
                    <input
                      name="coupon"
                      placeholder="Coupon code"
                      aria-label="Coupon code"
                      required
                    />
                    <button className="btn btn-light" type="submit">
                      Apply
                    </button>
                  </form>
                )}
                {couponError && <p className="co-status error">{couponError}</p>}

                {discount > 0 && (
                  <p className="sub sub-save">
                    <span>Total after coupon</span>
                    <b>{rupees(total)}</b>
                  </p>
                )}

                <form className="co" onSubmit={placeOrder}>
                  <label>
                    Your name
                    <input name="name" autoComplete="name" required minLength={2} maxLength={80} />
                  </label>
                  <label>
                    Phone
                    <input
                      name="phone"
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      required
                      pattern="[0-9+()\s-]{10,17}"
                      title="10-digit mobile number"
                    />
                  </label>
                  <label>
                    Delivery address
                    <input name="address" autoComplete="street-address" required minLength={8} maxLength={300} />
                  </label>
                  <button type="submit" className="btn" disabled={sending}>
                    {sending ? "Placing order…" : "Place order"}
                  </button>
                  {error && <p className="co-status error">{error}</p>}
                </form>

                <a
                  className="btn btn-light btn-wide"
                  target="_blank"
                  rel="noopener"
                  href={whatsappUrl}
                >
                  Order on WhatsApp
                </a>

                <p className="note">
                  We confirm delivery and payment with you directly. Prefer email?{" "}
                  <a href={emailUrl}>Send this order by email</a>
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </dialog>
  );
}

/* The empty-cart bowl: the live Tam Tam picture if it is still stocked. */
function emptyPic() {
  return "/images/sp-tum-tum-top.avif";
}
