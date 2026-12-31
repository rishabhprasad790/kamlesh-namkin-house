import {
  getProducts,
  getCombos,
  findCoupon,
  addOrder,
  bumpCouponUsage,
} from "@/lib/storage";
import { makeLineInfo, rupees, validateCoupon, shop } from "@/lib/catalog";
import { requireAdmin } from "@/lib/admin-auth";

/* ─── Orders API ───────────────────────────────────────────────────────────
   POST /api/orders   { name, phone, address, items: [{ id, pack, qty }],
                        coupon? }
                       → validates the cart server-side, recomputes every
                         price from the live catalog (client totals are
                         never trusted), applies the coupon if valid, and
                         returns the stored order.
   GET  /api/orders    → admin only now (customer data) — use /admin/orders. */

function makeRef() {
  const stamp = Date.now().toString(36).toUpperCase().slice(-4);
  const rand = Math.random().toString(36).toUpperCase().slice(2, 6);
  return `KNH-${stamp}${rand}`;
}

function bad(message) {
  return Response.json({ error: message }, { status: 400 });
}

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return bad("Request body must be JSON.");
  }

  const name = String(body?.name ?? "").trim();
  const phone = String(body?.phone ?? "").replace(/\D/g, "");
  const address = String(body?.address ?? "").trim();
  const items = Array.isArray(body?.items) ? body.items : [];
  const couponCode = String(body?.coupon ?? "").trim();

  if (name.length < 2 || name.length > 80) {
    return bad("Please give us your name (2–80 characters).");
  }
  if (phone.length < 10 || phone.length > 13) {
    return bad("Please give a valid phone number (10–13 digits).");
  }
  if (address.length < 8 || address.length > 300) {
    return bad("Please give a delivery address (at least 8 characters).");
  }
  if (!items.length) return bad("Your cart is empty.");
  if (items.length > 40) return bad("That is a lot of crunch — please order in two goes.");

  // Rebuild every line from the live catalog: id, pack and qty are checked,
  // prices come from the server, never from the browser.
  const lineInfo = makeLineInfo(getProducts(), getCombos());
  const lines = [];
  for (const item of items) {
    const info = lineInfo({ id: item?.id, pack: item?.pack });
    const qty = Number(item?.qty);
    if (!info) return bad(`We do not stock "${item?.id}" in "${item?.pack}".`);
    if (!Number.isInteger(qty) || qty < 1 || qty > 99) {
      return bad(`Quantity for ${info.name} must be a whole number from 1 to 99.`);
    }
    lines.push({
      id: item.id,
      name: info.name,
      pack: info.pack,
      qty,
      unitPrice: info.price,
      lineTotal: info.price * qty,
    });
  }

  const subtotal = lines.reduce((s, l) => s + l.lineTotal, 0);

  // Coupon — checked here again, so the final discount is authoritative.
  let coupon = null;
  let discount = 0;
  if (couponCode) {
    const found = findCoupon(couponCode);
    const check = validateCoupon(found, subtotal);
    if (check.ok) {
      coupon = found.code;
      discount = check.discount;
      bumpCouponUsage(found.code);
    }
  }

  const total = Math.max(0, subtotal - discount);

  const order = {
    ref: makeRef(),
    createdAt: new Date().toISOString(),
    status: "new", // new → confirmed → dispatched → delivered
    customer: { name, phone, address },
    items: lines,
    itemCount: lines.reduce((s, l) => s + l.qty, 0),
    subtotal,
    discount,
    total,
    coupon,
    shipping:
      total >= shop.freeShippingOver ? "free-express" : "to-confirm-on-call",
    currency: "INR",
  };

  addOrder(order);

  return Response.json({ ok: true, order }, { status: 201 });
}

export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;
  const { getOrders } = await import("@/lib/storage");
  return Response.json({ count: getOrders().length, orders: getOrders() });
}
