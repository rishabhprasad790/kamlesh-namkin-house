import { requireAdmin } from "@/lib/admin-auth";
import { getCoupons, saveCoupon, deleteCoupon } from "@/lib/storage";
import { validateCoupon } from "@/lib/catalog";

/* GET    /api/admin/coupons                → list
   PUT    /api/admin/coupons               → create/update (body = coupon)
   DELETE /api/admin/coupons?code=SAVE10   → remove */

export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;
  return Response.json({ coupons: getCoupons() });
}

export async function PUT(request) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const body = await request.json();
  if (!body?.code) return Response.json({ error: "Coupon needs a code." }, { status: 400 });
  const saved = saveCoupon(body);
  return Response.json({ ok: true, coupon: saved });
}

export async function DELETE(request) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const code = new URL(request.url).searchParams.get("code");
  if (!code) return Response.json({ error: "Which coupon?" }, { status: 400 });
  deleteCoupon(code);
  return Response.json({ ok: true });
}
