import { CartProvider } from "@/lib/cart-context";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import CartDrawer from "@/components/CartDrawer";
import CartToast from "@/components/CartToast";
import MenuDrawer from "@/components/MenuDrawer";

/* The storefront: sticky header, cart drawers, toast, footer. */

export default function SiteLayout({ children }) {
  return (
    <CartProvider>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Header />
      <main id="main">{children}</main>
      <Footer />
      <CartDrawer />
      <MenuDrawer />
      <CartToast />
    </CartProvider>
  );
}
