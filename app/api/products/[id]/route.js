import { getProduct } from "@/lib/storage";

/* GET /api/products/sp-tum-tum → one product from the live catalog, 404 if unknown */

export async function GET(request, { params }) {
  const { id } = await params;
  const product = getProduct(id);
  if (!product) {
    return Response.json({ error: `No namkeen with id "${id}"` }, { status: 404 });
  }
  return Response.json({ product });
}
