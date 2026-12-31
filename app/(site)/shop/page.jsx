import { Suspense } from "react";
import ShopClient from "@/components/ShopClient";
import ComboCard from "@/components/ComboCard";
import { getProducts, getCombos } from "@/lib/storage";

export const metadata = {
  title: "Shop namkeen | Kamlesh Namkin House",
  description:
    "Shop 14 Gujarati namkeens and combo packs from Kamlesh Namkin House, Vadodara. Free express shipping over ₹500.",
};

/* Shop — the grid is a client component that talks to /api/products;
   the combo packs below it are rendered from the live catalog. */

export const dynamic = "force-dynamic";

export default function ShopPage() {
  const products = getProducts();
  const combos = getCombos();

  return (
    <>
      <section className="page-top wrap">
        <h1>Pick your crunch</h1>
        <p className="lead">
          {products.length} namkeens, fresh-fried and sealed in Vadodara. Express
          shipping, free on orders over ₹500.
        </p>
      </section>

      <Suspense fallback={<div className="wrap">Setting out the bowls…</div>}>
        <ShopClient />
      </Suspense>

      <section
        className="wrap"
        id="combos"
        style={{ paddingBottom: "var(--gap)", scrollMarginTop: "190px" }}
      >
        <div className="head-row">
          <h2>Combo packs</h2>
          <p className="lead">
            Family favourites packed for gifting, travel and evening chai.
          </p>
        </div>
        <div className="combos">
          {combos.map((c) => (
            <ComboCard key={c.id} combo={c} products={products} />
          ))}
        </div>
      </section>
    </>
  );
}
