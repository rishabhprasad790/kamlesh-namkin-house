import { requireAdmin } from "@/lib/admin-auth";
import { getProducts, saveProduct, deleteProduct } from "@/lib/storage";
import { filterProducts } from "@/lib/catalog";

/* GET  /api/admin/products            → full list for the admin panel
   POST /api/admin/products            → create (body = product)
   DELETE /api/admin/products?id=x     → delete and tidy combos */

export async function GET(request) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const { searchParams } = new URL(request.url);
  return Response.json({
    ...filterProducts(getProducts(), {
      cat: searchParams.get("cat") || "all",
      q: searchParams.get("q") || "",
    }),
  });
}

export async function POST(request) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const product = await request.json();
  const saved = saveProduct(product);
  return Response.json({ ok: true, product: saved }, { status: 201 });
}

export async function DELETE(request) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const id = new URL(request.url).searchParams.get("id");
  if (!id) return Response.json({ error: "Which product?" }, { status: 400 });
  deleteProduct(id);
  return Response.json({ ok: true });
}
