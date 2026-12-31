import { getProducts } from "@/lib/storage";
import { filterProducts } from "@/lib/catalog";

/* GET /api/products            → all namkeens
   GET /api/products?cat=sev    → one category ("best" = best sellers)
   GET /api/products?q=chivda   → server-side search
   Reads the live catalog (admin edits included). */

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const result = filterProducts(getProducts(), {
    cat: searchParams.get("cat") || "all",
    q: searchParams.get("q") || "",
  });
  return Response.json(result);
}
