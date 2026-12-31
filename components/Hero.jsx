"use client";
import T from "@/components/T";

import Link from "next/link";
import { useState } from "react";
import { imageSrc, productUrl } from "@/lib/catalog";

/* Hero flavour panels — hovering (or tabbing to) a panel expands it.
   Receives the live product list from the server (admin edits included). */

const PANELS = [
  { id: "sp-tum-tum", blurb: "Our best-selling Gujarati mixture" },
  { id: "palak-sev", blurb: "Real spinach, no artificial colours" },
  { id: "chana-jor-garam", blurb: "Spiced flattened chickpeas" },
  { id: "sp-dal-mix", blurb: "Crisp dals, herbs and warm spice" },
  { id: "masala-chivda", blurb: "Our special corn mixture" },
];

export default function Hero({ products }) {
  const [open, setOpen] = useState(0);

  const panels = PANELS.map((p) => ({
    ...p,
    product: products.find((x) => x.id === p.id),
  })).filter((p) => p.product);

  return (
    <section className="hero">
      <div className="hero-top">
        <h1>
          Dil bole,
          <br />
          thoda aur.
        </h1>
        <div className="hero-side">
          <p>
            Sweet, tangy and spicy Gujarati namkeen, made in Vadodara with our
            own blended spices since 1987.
          </p>
          <Link className="btn btn-dark" href="/shop">
            <T>Shop the range</T>
          </Link>
        </div>
      </div>
      <div className="panels">
        {panels.map((panel, i) => (
          <Link
            key={panel.id}
            href={productUrl(panel.product)}
            className={`panel${open === i ? " open" : ""}`}
            style={{ "--c": panel.product.color }}
            onMouseEnter={() => setOpen(i)}
            onFocus={() => setOpen(i)}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={imageSrc(panel.product, "macro")}
              alt=""
              width="1200"
              height="1366"
            />
            <span className="panel-txt">
              <b>{panel.product.name}</b>
              <span>{panel.blurb}</span>
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
