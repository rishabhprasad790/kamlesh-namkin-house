"use client";
import T from "@/components/T";

import Link from "next/link";
import { useCart } from "@/lib/cart-context";
import { imageSrc, productUrl, rupees } from "@/lib/catalog";

/* A combo pack: circles of the namkeens inside, price vs MRP, add to cart.
   Receives the live product list from the server (admin edits included). */
export default function ComboCard({ combo, products }) {
  const { add } = useCart();

  const bowls = combo.items
    .map((id) => products.find((p) => p.id === id))
    .filter(Boolean);

  return (
    <article className="combo">
      <div className={`bowls n${bowls.length}`}>
        {bowls.map((p) => (
          <Link key={p.id} href={productUrl(p)}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              loading="lazy"
              src={imageSrc(p, "top")}
              alt={p.name}
              width="650"
              height="650"
            />
            <span>{p.name}</span>
          </Link>
        ))}
      </div>
      <div className="combo-body">
        <h3>{combo.name}</h3>
        <p>
          {combo.text} {bowls.length} packs of 250 g, {combo.weight}.
        </p>
        <div className="combo-buy">
          <p>
            <span className="price">{rupees(combo.price)}</span>{" "}
            <s>MRP {rupees(combo.mrp)}</s>
          </p>
          <button
            type="button"
            className="btn"
            onClick={() => add(combo.id, combo.weight, 1)}
          >
            <T>Add combo to cart</T>
          </button>
        </div>
      </div>
    </article>
  );
}
