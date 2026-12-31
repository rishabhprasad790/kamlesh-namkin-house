"use client";
import T from "@/components/T";

import Link from "next/link";
import { useState } from "react";
import { useCart } from "@/lib/cart-context";
import { firstPack, imageSrc, productUrl, rupees } from "@/lib/catalog";

/* A namkeen card for the grids: picture, pack picker, price, add to cart. */
export default function ProductCard({ product }) {
  const packs = Object.keys(product.prices);
  const [pack, setPack] = useState(firstPack(product));
  const { add } = useCart();

  return (
    <article className="card" style={{ "--c": product.color }}>
      <Link
        className="card-pic"
        href={productUrl(product)}
        tabIndex="-1"
        aria-hidden="true"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          loading="lazy"
          src={imageSrc(product, "macro")}
          alt=""
          width="1200"
          height="1366"
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          className="alt"
          loading="lazy"
          src={imageSrc(product, "table")}
          alt=""
          width="1200"
          height="1366"
        />
        {product.best && <span className="badge"><T>Best seller</T></span>}
      </Link>
      <div className="card-body">
        <h3>
          <Link href={productUrl(product)}>{product.name}</Link>
        </h3>
        <p className="card-tag">{product.short}</p>

        {packs.length > 1 ? (
          <div className="packs" role="group" aria-label={`Pack size for ${product.name}`}>
            {packs.map((k) => (
              <button
                key={k}
                type="button"
                aria-pressed={pack === k}
                onClick={() => setPack(k)}
              >
                {k}
              </button>
            ))}
          </div>
        ) : (
          <p className="one-pack">{packs[0]}</p>
        )}

        <div className="card-buy">
          <span className="price">{rupees(product.prices[pack])}</span>
          <button
            type="button"
            className="btn btn-light"
            onClick={() => add(product.id, pack, 1)}
            aria-label={`Add ${product.name} to cart`}
          >
            <T>Add to cart</T>
          </button>
        </div>
      </div>
    </article>
  );
}
