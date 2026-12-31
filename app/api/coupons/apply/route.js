import { findCoupon } from "@/lib/storage";
import { validateCoupon } from "@/lib/catalog";

/* POST /api/coupons/apply { code, subtotal } → check a coupon for this cart
   (public — used by the cart drawer; the checkout recomputes everything). */

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Request body must be JSON." }, { status: 400 });
  }
  const coupon = findCoupon(body?.code);
  const result = validateCoupon(coupon, Math.max(0, Number(body?.subtotal) || 0));
  if (!result.ok) {
    return Response.json({ ok: false, error: result.error }, { status: 404 });
  }
  return Response.json({
    ok: true,
    coupon: {
      code: coupon.code,
      type: coupon.type,
      value: coupon.value,
      description: result.description,
    },
    discount: result.discount,
  });
}
