import { requireAdmin } from "@/lib/admin-auth";
import { getCombos, saveCombos } from "@/lib/storage";

/* GET /api/admin/combos → combos + products for the checkbox list
   PUT /api/admin/combos  { combos: [...] } → save the whole offer list */

export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;
  return Response.json({ combos: getCombos() });
}

export async function PUT(request) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const body = await request.json();
  if (!Array.isArray(body?.combos)) {
    return Response.json({ error: "Body must be { combos: [...] }." }, { status: 400 });
  }
  const combos = saveCombos(body.combos);
  return Response.json({ ok: true, combos });
}
