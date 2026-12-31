import { requireAdmin } from "@/lib/admin-auth";
import { saveUpload, deleteUpload } from "@/lib/storage";

/* POST   /api/admin/upload  (multipart: product, kind, file) → save a photo
   DELETE /api/admin/upload?product=sp-tum-tum&kind=macro     → remove it
   Uploaded photos live in data/uploads/ and are served by /api/media/. */

export async function POST(request) {
  const denied = await requireAdmin();
  if (denied) return denied;
  try {
    const form = await request.formData();
    const file = form.get("file");
    const product = form.get("product");
    const kind = form.get("kind");
    if (!file || !product || !kind) {
      return Response.json({ error: "product, kind and file are required." }, { status: 400 });
    }
    const buffer = Buffer.from(await file.arrayBuffer());
    const url = saveUpload(product, kind, file.type, buffer);
    return Response.json({ ok: true, url }, { status: 201 });
  } catch (err) {
    return Response.json({ error: err.message }, { status: 400 });
  }
}

export async function DELETE(request) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const { searchParams } = new URL(request.url);
  const product = searchParams.get("product");
  const kind = searchParams.get("kind");
  if (!product || !kind) {
    return Response.json({ error: "product and kind are required." }, { status: 400 });
  }
  const removed = deleteUpload(product, kind);
  return Response.json({ ok: true, removed });
}
