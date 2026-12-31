import Link from "next/link";
import { notFound } from "next/navigation";
import ProductView from "@/components/ProductView";
import ProductCard from "@/components/ProductCard";
import { shop } from "@/lib/catalog";
import { getProducts } from "@/lib/storage";

/* Product page — /product/sp-tum-tum. Rendered per request from the live
   catalog, so admin changes (prices, new namkeens, uploaded photos) show
   up immediately, including for products added after the last build. */

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  const { id } = await params;
  const product = getProducts().find((p) => p.id === id);
  if (!product) return { title: "Namkeen | Kamlesh Namkin House" };
  return {
    title: `${product.name} | Kamlesh Namkin House`,
    description: product.short,
  };
}

export default async function ProductPage({ params }) {
  const { id } = await params;
  const products = getProducts();
  const product = products.find((p) => p.id === id);
  if (!product) notFound();

  // Related namkeens: same category first, then best sellers, then the rest.
  const related = [
    ...products.filter((x) => x !== product && x.cat === product.cat),
    ...products.filter((x) => x !== product && x.cat !== product.cat && x.best),
    ...products.filter((x) => x !== product && x.cat !== product.cat && !x.best),
  ].slice(0, 4);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.text,
    brand: { "@type": "Brand", name: shop.name },
    offers: Object.entries(product.prices).map(([pack, price]) => ({
      "@type": "Offer",
      name: pack,
      price,
      priceCurrency: "INR",
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ProductView product={product} />
      <section className="section wrap best">
        <div className="head-row">
          <h2>Thoda aur?</h2>
          <Link className="link" href="/shop">
            See the full range
          </Link>
        </div>
        <div className="cards" id="related">
          {related.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>
    </>
  );
}
