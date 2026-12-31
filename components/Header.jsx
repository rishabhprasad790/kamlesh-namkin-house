"use client";
import T, { LangSelect } from "@/components/T";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCart } from "@/lib/cart-context";

const LINKS = [
  { href: "/shop", label: "Shop" },
  { href: "/shop#combos", label: "Combos" },
  { href: "/story", label: "Our story" },
  { href: "/contact", label: "Contact" },
  { href: "/login", label: "Login" },
];

export default function Header() {
  const { count, setCartOpen, setMenuOpen } = useCart();
  const pathname = usePathname();

  return (
    <header className="site-head">
      <button
        type="button"
        className="icon menu-btn"
        aria-label="Open menu"
        onClick={() => setMenuOpen(true)}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M3 8h18M3 16h18" />
        </svg>
      </button>

      <nav aria-label="Main">
        {LINKS.map((l) => {
          const active =
            pathname === l.href ||
            (l.href === "/shop" && pathname === "/shop");
          return (
            <Link
              key={l.href}
              href={l.href}
              {...(active ? { "aria-current": "page" } : {})}
            >
              <T>{l.label}</T>
            </Link>
          );
        })}
      </nav>

      <Link aria-label="Kamlesh Namkin House, home" className="logo" href="/">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/logo.png" alt="" width={478} height={271} />
      </Link>

      <div className="head-tools">
        <LangSelect />
        <Link aria-label="Search namkeen" className="icon" href="/shop#shop-search">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path d="m16.5 16.5 4.5 4.5" />
          </svg>
        </Link>
        <button
          type="button"
          className="cart-btn"
          onClick={() => setCartOpen(true)}
          aria-label={`Cart, ${count} ${count === 1 ? "item" : "items"}`}
        >
          <T>Cart</T> <span>{count}</span>
        </button>
      </div>
    </header>
  );
}
