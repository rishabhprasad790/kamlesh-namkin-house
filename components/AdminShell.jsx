"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

/* The admin frame: top bar with navigation, a read-only warning when the
   storage can't be written (e.g. on Vercel), and a logout button. */

const NAV = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/products", label: "Products" },
  { href: "/admin/combos", label: "Offers" },
  { href: "/admin/coupons", label: "Coupons" },
  { href: "/admin/orders", label: "Orders" },
];

export default function AdminShell({ readonly, children }) {
  const pathname = usePathname();
  const router = useRouter();

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" }).catch(() => {});
    router.replace("/admin/login");
  }

  return (
    <div className="adm">
      <header className="adm-bar">
        <div className="adm-brand">
          <b>Kamlesh Namkin House</b>
          <span>Admin</span>
        </div>
        <nav className="adm-nav" aria-label="Admin">
          {NAV.map((n) => {
            const active = pathname === n.href || (n.href !== "/admin" && pathname.startsWith(n.href));
            return (
              <Link key={n.href} href={n.href} aria-current={active ? "page" : undefined}>
                {n.label}
              </Link>
            );
          })}
        </nav>
        <div className="adm-tools">
          <Link className="adm-site-link" href="/" target="_blank">
            View site
          </Link>
          <button type="button" className="adm-logout" onClick={logout}>
            Log out
          </button>
        </div>
      </header>

      {readonly && (
        <p className="adm-banner">
          ⚠ Storage is read-only here (this happens on serverless hosting like
          Vercel). Edits work until the server sleeps. Run the admin locally
          and push to GitHub to make changes permanent.
        </p>
      )}

      <main className="adm-main">{children}</main>
    </div>
  );
}
