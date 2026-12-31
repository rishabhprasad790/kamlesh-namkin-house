import { getCombos, getProducts } from "@/lib/storage";
import { firstPack } from "@/lib/catalog";

/* GET /api/combos → combo packs (offers) with their items expanded,
   from the live catalog the admin panel edits. */

export async function GET() {
  const products = getProducts();
  const combos = getCombos().map((c) => ({
    ...c,
    expandedItems: c.items
      .map((id) => {
        const p = products.find((x) => x.id === id);
        return p
          ? { id, name: p.name, color: p.color, priceFrom: p.prices[firstPack(p)] }
          : null;
      })
      .filter(Boolean),
  }));
  return Response.json({ count: combos.length, combos });
}
