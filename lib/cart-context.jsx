"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  lineInfo as seedLineInfo,
  makeLineInfo,
  couponDiscount,
  rupees,
  shop,
  products as seedProducts,
  combos as seedCombos,
} from "@/lib/catalog";

/* Cart state shared by the whole app: lines live in localStorage,
   the drawers (cart + mobile menu) are just open/close booleans.
   Prices resolve against the LIVE catalog fetched from /api/products,
   so admin changes show up without a rebuild. */

const CartContext = createContext(null);
const KEY = "knh-cart";

export function CartProvider({ children }) {
  const [lines, setLines] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [toast, setToast] = useState(null); // the little "added to cart" pill
  const toastTimer = useRef(null);

  // The live catalog (admin edits included). Starts as the bundled seed.
  const [live, setLive] = useState({
    products: seedProducts,
    combos: seedCombos,
  });

  useEffect(() => {
    fetch("/api/products")
      .then((r) => r.json())
      .then((d) => Array.isArray(d.products) && setLive((s) => ({ ...s, products: d.products })))
      .catch(() => {});
    fetch("/api/combos")
      .then((r) => r.json())
      .then((d) => Array.isArray(d.combos) && setLive((s) => ({ ...s, combos: d.combos })))
      .catch(() => {});
  }, []);

  const lineInfo = useMemo(
    () => makeLineInfo(live.products, live.combos),
    [live.products, live.combos]
  );

  // Load the saved cart once, on mount (client only).
  useEffect(() => {
    try {
      const raw = JSON.parse(localStorage.getItem(KEY) || "[]");
      if (Array.isArray(raw)) {
        setLines(
          raw.filter((l) => l && typeof l.qty === "number" && l.qty > 0 && seedLineInfo(l))
        );
      }
    } catch {
      /* corrupted storage — start fresh */
    }
    setHydrated(true);
  }, []);

  // Persist on every change (after hydration, to avoid clobbering with []).
  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(lines));
    } catch {
      /* storage full/blocked — cart still works for this session */
    }
  }, [lines, hydrated]);

  const add = useCallback(
    (id, pack, qty = 1) => {
      setLines((prev) => {
        const found = prev.find((l) => l.id === id && l.pack === pack);
        if (found) {
          return prev.map((l) =>
            l === found ? { ...l, qty: Math.min(99, l.qty + qty) } : l
          );
        }
        return [...prev, { id, pack, qty: Math.min(99, Math.max(1, qty)) }];
      });
      // Confirm with a small toast instead of swinging the cart open.
      const info = lineInfo({ id, pack });
      if (info) {
        setToast({ name: info.name, pack: info.pack });
        if (toastTimer.current) clearTimeout(toastTimer.current);
        toastTimer.current = setTimeout(() => setToast(null), 2600);
      }
    },
    [lineInfo]
  );

  const setQty = useCallback((index, qty) => {
    setLines((prev) =>
      prev
        .map((l, i) => (i === index ? { ...l, qty: Math.min(99, Math.max(0, qty)) } : l))
        .filter((l) => l.qty > 0)
    );
  }, []);

  const remove = useCallback((index) => {
    setLines((prev) => prev.filter((_, i) => i !== index));
  }, []);

  const clear = useCallback(() => {
    setLines([]);
    setCoupon(null);
  }, []);

  /* ── Coupon ── */
  const [coupon, setCoupon] = useState(null); // { code, type, value, description }

  const count = useMemo(() => lines.reduce((s, l) => s + l.qty, 0), [lines]);
  const subtotal = useMemo(
    () => lines.reduce((s, l) => s + (lineInfo(l)?.price || 0) * l.qty, 0),
    [lines, lineInfo]
  );
  const discount = useMemo(
    () => (coupon ? couponDiscount(coupon, subtotal) : 0),
    [coupon, subtotal]
  );
  const total = Math.max(0, subtotal - discount);

  const applyCoupon = useCallback(
    async (code) => {
      const res = await fetch("/api/coupons/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, subtotal }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || "That coupon didn't work.");
      setCoupon(data.coupon);
      return data;
    },
    [subtotal]
  );

  const clearCoupon = useCallback(() => setCoupon(null), []);

  /* WhatsApp text for the whole order — mirrors the original site. */
  const orderText = useMemo(() => {
    if (!lines.length) return "";
    const parts = [
      "Hello Kamlesh Namkin House, I would like to order:",
      "",
      ...lines.map((l) => {
        const x = lineInfo(l);
        return `• ${x.name} (${x.pack}) x ${l.qty} = ${rupees(x.price * l.qty)}`;
      }),
      "",
      `Subtotal: ${rupees(subtotal)}`,
    ];
    if (coupon && discount > 0) {
      parts.push(`Coupon ${coupon.code}: -${rupees(discount)}`, `Total: ${rupees(total)}`);
    }
    parts.push("", "My name and delivery address:", "");
    return parts.join("\n");
  }, [lines, lineInfo, subtotal, coupon, discount, total]);

  const whatsappUrl = lines.length
    ? `https://wa.me/${shop.whatsapp}?text=${encodeURIComponent(orderText)}`
    : "";

  const emailUrl = lines.length
    ? `mailto:${shop.email}?subject=${encodeURIComponent(
        "New order"
      )}&body=${encodeURIComponent(orderText)}`
    : "";

  const value = useMemo(
    () => ({
      lines,
      add,
      setQty,
      remove,
      clear,
      count,
      subtotal,
      lineInfo,
      coupon,
      applyCoupon,
      clearCoupon,
      discount,
      total,
      whatsappUrl,
      emailUrl,
      toast,
      cartOpen,
      setCartOpen,
      menuOpen,
      setMenuOpen,
    }),
    [
      lines,
      add,
      setQty,
      remove,
      clear,
      count,
      subtotal,
      lineInfo,
      coupon,
      applyCoupon,
      clearCoupon,
      discount,
      total,
      whatsappUrl,
      emailUrl,
      toast,
      cartOpen,
      menuOpen,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>");
  return ctx;
}
