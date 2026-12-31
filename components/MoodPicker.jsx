"use client";
import T from "@/components/T";

import Link from "next/link";
import { useState } from "react";
import { firstPack, imageSrc, moods, productUrl, rupees } from "@/lib/catalog";

/* "What are you in the mood for?" — Spicy / Savoury / Sweet.
   Receives the live product list from the server (admin edits included). */
export default function MoodPicker({ products }) {
  const [mood, setMood] = useState("spicy");
  const m = moods[mood];

  const photo = products.find((p) => p.id === m.photo) || products[0];
  const items = m.items
    .map((id) => products.find((p) => p.id === id))
    .filter(Boolean);

  return (
    <div className="mood">
      <div className="mood-tabs" role="group" aria-label="Choose a taste">
        {Object.keys(moods).map((k) => (
          <button
            key={k}
            type="button"
            aria-pressed={mood === k}
            onClick={() => setMood(k)}
          >
            <T>{k[0].toUpperCase() + k.slice(1)}</T>
          </button>
        ))}
      </div>

      <figure>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          id="mood-pic"
          src={mood === "spicy" ? "/images/tamtam-bowl.avif" : imageSrc(photo, "table")}
          alt=""
          width="1200"
          height="1366"
        />
      </figure>

      <div aria-live="polite">
        <p className="lead" id="mood-text">
          {m.text}
        </p>
        <ul className="mood-list" id="mood-list">
          {items.map((p) => (
            <li key={p.id}>
              <Link href={productUrl(p)}>
                <span>{p.name}</span>
                <b>{rupees(p.prices[firstPack(p)])}</b>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
