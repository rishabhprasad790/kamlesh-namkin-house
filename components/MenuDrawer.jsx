"use client";
import T, { LangSelect } from "@/components/T";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { useCart } from "@/lib/cart-context";

/* Mobile menu — a native <dialog> sliding in from the right, like the cart. */
export default function MenuDrawer() {
  const { menuOpen, setMenuOpen } = useCart();
  const ref = useRef(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (menuOpen && !d.open) d.showModal();
    if (!menuOpen && d.open) d.close();
  }, [menuOpen]);

  return (
    <dialog
      id="menu"
      ref={ref}
      aria-labelledby="menu-title"
      onClick={(e) => {
        if (e.target === ref.current) setMenuOpen(false);
      }}
      onClose={() => setMenuOpen(false)}
    >
      <div className="drawer">
        <div className="drawer-head">
          <h2 id="menu-title"><T>Menu</T></h2>
          <button
            type="button"
            className="icon"
            aria-label="Close menu"
            onClick={() => setMenuOpen(false)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="m5 5 14 14M19 5 5 19" />
            </svg>
          </button>
        </div>
        <nav
          aria-label="Mobile"
          onClick={(e) => {
            if (e.target.closest("a")) setMenuOpen(false);
          }}
        >
          <Link href="/"><T>Home</T></Link>
          <Link href="/shop"><T>Shop</T></Link>
          <Link href="/shop#combos"><T>Combos</T></Link>
          <Link href="/story"><T>Our story</T></Link>
          <Link href="/contact"><T>Contact</T></Link>
          <Link href="/login"><T>Login</T></Link>
        </nav>
        <LangSelect />
      </div>
    </dialog>
  );
}
