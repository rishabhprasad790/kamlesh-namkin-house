"use client";
import T from "@/components/T";

import { useCart } from "@/lib/cart-context";

/* The little "added to cart" pill. Appears for a few seconds after you
   add something, so the cart drawer never pops open on its own. */
export default function CartToast() {
  const { toast, setCartOpen } = useCart();
  if (!toast) return null;

  return (
    <div className="toast" role="status">
      <span>
        ✓ {toast.name} <span className="toast-pack">({toast.pack})</span> added to
        cart
      </span>
      <button type="button" className="toast-view" onClick={() => setCartOpen(true)}>
        <T>View cart</T>
      </button>
    </div>
  );
}
