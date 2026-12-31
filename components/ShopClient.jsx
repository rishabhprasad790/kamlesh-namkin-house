"use client";
import T from "@/components/T";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import ProductCard from "@/components/ProductCard";
import { useCart } from "@/lib/cart-context";
import { categories, imageSrc, productUrl, rupees } from "@/lib/catalog";

/* The interactive shop grid. It fetches the namkeens from our own API
   (GET /api/products?cat=&q=) so the filtering happens on the server,
   and keeps the ?cat=&q= URL in sync like the original site. */

export default function ShopClient() {
  const sp = useSearchParams();
  const [state, setState] = useState(() => ({
    c: sp.get("c") || "all",
    q: sp.get("q") || "",
  }));
  const [view, setView] = useState("grid"); // grid | price-list
  const [data, setData] = useState({ count: 0, products: [] });
  const [loading, setLoading] = useState(true);

  // A footer link like /shop?c=sev was clicked — pick the new query up.
  useEffect(() => {
    const c = sp.get("c") || "all";
    const q = sp.get("q") || "";
    setState((s) => (s.c === c && s.q === q ? s : { c, q }));
  }, [sp]);

  // Fetch from the API whenever the filter changes (search is debounced).
  useEffect(() => {
    let live = true;
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (state.c !== "all") params.set("cat", state.c);
        if (state.q) params.set("q", state.q);
        const res = await fetch(`/api/products?${params}`);
        const body = await res.json();
        if (live) setData(body);
      } catch {
        if (live) setData({ count: 0, products: [] });
      } finally {
        if (live) setLoading(false);
      }
    }, state.q ? 250 : 0);
    return () => {
      live = false;
      clearTimeout(timer);
    };
  }, [state.c, state.q]);

  // The header search icon links to /shop#shop-search — focus the box.
  useEffect(() => {
    if (window.location.hash === "#shop-search") {
      document.getElementById("shop-search")?.focus();
    }
  }, []);

  function applyFilter(c, q) {
    setState({ c, q });
    const u = new URLSearchParams();
    if (c !== "all") u.set("c", c);
    if (q) u.set("q", q);
    window.history.replaceState(
      null,
      "",
      window.location.pathname + (u.toString() ? `?${u}` : "") + window.location.hash
    );
  }

  const list = data.products;
  const empty = !loading && list.length === 0;

  return (
    <>
      <div className="tools wrap">
        <div className="chips" id="chips" role="group" aria-label="Filter by type">
          {[["all", "All"], ...Object.entries(categories)].map(([value, label]) => (
            <button
              key={value}
              type="button"
              value={value}
              aria-pressed={state.c === value}
              onClick={() => applyFilter(value, state.q)}
            >
              {label}
            </button>
          ))}
        </div>
        <input
          className="search"
          id="shop-search"
          type="search"
          placeholder="Search namkeen"
          aria-label="Search namkeen"
          value={state.q}
          onChange={(e) => applyFilter(state.c, e.target.value)}
        />
        <div className="views" role="group" aria-label="View">
          <button type="button" aria-pressed={view === "grid"} onClick={() => setView("grid")}>
            Photos
          </button>
          <button type="button" aria-pressed={view === "price-list"} onClick={() => setView("price-list")}>
            Price list
          </button>
        </div>
      </div>

      <section className="wrap" style={{ paddingBottom: "var(--gap)" }}>
        <p id="count" aria-live="polite">
          {loading ? "Setting out the bowls…" : `${data.count} namkeen${data.count === 1 ? "" : "s"}`}
        </p>
        <div id="shop-grid" className={view === "grid" ? "cards" : "price-list"}>
          {empty ? (
            <div className="none">
              <p className="h3">No namkeen matches that</p>
              <p>
                Try “sev”, “dal” or “chivda”, or{" "}
                <button type="button" className="text-btn" onClick={() => applyFilter("all", "")}>
                  show everything
                </button>
                .
              </p>
            </div>
          ) : view === "grid" ? (
            list.map((p) => <ProductCard key={p.id} product={p} />)
          ) : (
            list.map((p) => <PriceRow key={p.id} product={p} />)
          )}
        </div>
      </section>
    </>
  );
}

/* The "Price list" view — one row per namkeen, add any pack straight away. */
function PriceRow({ product }) {
  const { add } = useCart();
  return (
    <div className="row">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img loading="lazy" src={imageSrc(product, "top")} alt="" width="72" height="72" />
      <div>
        <h3>
          <a href={productUrl(product)}>{product.name}</a>
        </h3>
        <p>{product.tag}</p>
      </div>
      <div className="row-packs">
        {Object.entries(product.prices).map(([pack, price]) => (
          <button
            key={pack}
            type="button"
            aria-label={`Add ${product.name}, ${pack}, to cart`}
            onClick={() => add(product.id, pack, 1)}
          >
            <span>{pack}</span>
            <b>{rupees(price)}</b>
            <i aria-hidden="true">+</i>
          </button>
        ))}
      </div>
    </div>
  );
}
