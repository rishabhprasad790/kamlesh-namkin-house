"use client";
import T from "@/components/T";

import Link from "next/link";
import { useState } from "react";
import { useCart } from "@/lib/cart-context";
import {
  categories,
  firstPack,
  imageSrc,
  rupees,
  shop,
} from "@/lib/catalog";

/* The interactive half of the product page: photo gallery, pack picker,
   quantity stepper and the add-to-cart button. */

const SHOTS = [
  ["macro", "close up"],
  ["photo", "in the bowl"],
  ["side", "from the side"],
  ["top", "from above"],
  ["table", "on the table"],
];

export default function ProductView({ product }) {
  const { add } = useCart();
  const [pack, setPack] = useState(firstPack(product));
  const [qty, setQty] = useState(1);
  const [shot, setShot] = useState("macro");

  const price = product.prices[pack] * qty;

  return (
    <section id="product" style={{ "--c": product.color }}>
      <div className="gallery">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          id="shot"
          src={imageSrc(product, shot)}
          alt={`${product.name}, ${SHOTS.find((s) => s[0] === shot)[1]}`}
          width="1200"
          height="1366"
        />
        <div className="thumbs" role="group" aria-label="Photos">
          {SHOTS.map(([kind, label], i) => (
            <button
              key={kind}
              type="button"
              aria-pressed={shot === kind}
              aria-label={`${product.name}, ${label}`}
              onClick={() => setShot(kind)}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={imageSrc(product, kind)} alt="" width="72" height="72" />
            </button>
          ))}
        </div>
      </div>

      <div className="info">
        <nav className="crumbs" aria-label="Breadcrumb">
          <Link href="/shop"><T>Shop</T></Link>
          <span aria-hidden="true">/</span>
          <Link href={`/shop?c=${product.cat}`}>{categories[product.cat]}</Link>
        </nav>

        <h1>{product.name}</h1>
        <p className="info-tag">{product.tag}</p>
        <p className="info-text">{product.text}</p>

        <div className="info-price">
          <span className="price">{rupees(price)}</span>
          <span>{qty > 1 ? `${qty} × ${pack}` : pack}</span>
        </div>

        {Object.keys(product.prices).length > 1 ? (
          <div className="packs" role="group" aria-label={`Pack size for ${product.name}`}>
            {Object.keys(product.prices).map((k) => (
              <button key={k} type="button" aria-pressed={pack === k} onClick={() => setPack(k)}>
                {k}
              </button>
            ))}
          </div>
        ) : (
          <p className="one-pack">{pack}</p>
        )}

        <div className="info-buy">
          <div className="qty" role="group" aria-label="Quantity">
            <button type="button" aria-label="One fewer" disabled={qty < 2} onClick={() => setQty((n) => Math.max(1, n - 1))}>
              −
            </button>
            <span aria-live="polite">{qty}</span>
            <button type="button" aria-label="One more" onClick={() => setQty((n) => Math.min(99, n + 1))}>
              +
            </button>
          </div>
          <button type="button" className="btn btn-light" onClick={() => add(product.id, pack, qty)}>
            <T>Add to cart</T>
          </button>
        </div>

        <dl>
          {product.ingredients && (
            <div>
              <dt>Ingredients</dt>
              <dd>{product.ingredients}</dd>
            </div>
          )}
          {product.allergy && (
            <div>
              <dt>Allergy advice</dt>
              <dd>{product.allergy}</dd>
            </div>
          )}
          <div>
            <dt>Serve</dt>
            <dd>{product.serve}</dd>
          </div>
          <div>
            <dt>Storage</dt>
            <dd>Keep in a cool, dry place, sealed after opening.</dd>
          </div>
          <div>
            <dt>Delivery</dt>
            <dd>Express shipping, free on orders over {rupees(shop.freeShippingOver)}.</dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
