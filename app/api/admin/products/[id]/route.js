import { requireAdmin } from "@/lib/admin-auth";
import { getProducts, saveProduct, deleteProduct } from "@/lib/storage";

/* PUT    /api/admin/products/sp-tum-tum  → save (body = product)
   DELETE /api/admin/products/sp-tum-tum  → remove */

export async function PUT(request, { params }) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const { id } = await params;
  const body = await request.json();
  if (body?.id !== id) {
    return Response.json({ error: "Product id cannot change after creation." }, { status: 400 });
  }
  const saved = saveProduct(body);
  return Response.json({ ok: true, product: saved });
}

export async function DELETE(request, { params }) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const { id } = await params;
  deleteProduct(id);
  return Response.json({ ok: true });
}
