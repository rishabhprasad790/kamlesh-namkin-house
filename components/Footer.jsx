import T from "@/components/T";
import Link from "next/link";
import { shop } from "@/lib/catalog";
import SocialLinks from "@/components/SocialLinks";

export default function Footer() {
  return (
    <footer className="site-foot wrap">
      <div className="foot-grid">
        <div className="foot-brand">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/logo.png" alt="Kamlesh Namkin House, since 1987" width={478} height={271} />
          <p className="guj" lang="gu">કમલેશ નમકીન, વડોદરા</p>
          <p>Bringing the taste of heritage to every home, one crunch at a time.</p>
          <SocialLinks />
        </div>
        <div>
          <h2><T>Shop</T></h2>
          <ul>
            <li><Link href="/shop">All namkeen</Link></li>
            <li><Link href="/shop?c=best">Best sellers</Link></li>
            <li><Link href="/shop?c=sev">Sev</Link></li>
            <li><Link href="/shop?c=mix">Mixtures</Link></li>
            <li><Link href="/shop#combos">Combo packs</Link></li>
          </ul>
        </div>
        <div>
          <h2>House</h2>
          <ul>
            <li><Link href="/story"><T>Our story</T></Link></li>
            <li><Link href="/contact"><T>Contact</T></Link></li>
          </ul>
        </div>
        <div>
          <h2>Visit or call</h2>
          <address style={{ fontStyle: "normal" }}>{shop.address}</address>
          <a href={`tel:${shop.phone.replace(/\s/g, "")}`}>{shop.phone}</a>
          <br />
          <a href={`mailto:${shop.email}`}>{shop.email}</a>
        </div>
      </div>
      <div className="foot-end">
        <p>© {new Date().getFullYear()} Kamlesh Namkin House. All rights reserved.</p>
        <p>FSSAI Lic. No. {shop.fssai}</p>
      </div>
    </footer>
  );
}
