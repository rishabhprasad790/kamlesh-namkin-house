import T from "@/components/T";
import Link from "next/link";
import Hero from "@/components/Hero";
import ProductCard from "@/components/ProductCard";
import MoodPicker from "@/components/MoodPicker";
import ComboCard from "@/components/ComboCard";
import { imageSrc, rupees } from "@/lib/catalog";
import { getProducts, getCombos } from "@/lib/storage";

/* Home — hero, best sellers, the Tam Tam feature, mood picker,
   lifestyle scene (Tam Tam!), combos and the 1987 heritage band.
   Rendered per request so admin edits show up instantly. */

export const dynamic = "force-dynamic";

export default function HomePage() {
  const products = getProducts();
  const combos = getCombos();
  const best = products.filter((p) => p.best);
  const tamTam = products.find((p) => p.id === "sp-tum-tum") || products[0];

  return (
    <>
      <Hero products={products} />

      <section className="section wrap best">
        <div className="head-row">
          <h2><T>Our best sellers</T></h2>
          <Link className="link" href="/shop">
            See all {products.length} namkeens
          </Link>
        </div>
        <div className="cards" data-cards="best">
          {best.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      <section className="feature">
        <div className="feature-pic">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            loading="lazy"
            src="/images/tamtam-bowl.avif"
            alt="A bowl of Tam Tam mixture with fresh coriander, tomatoes, green chillies and cinnamon"
            width="1328"
            height="1512"
          />
        </div>
        <div className="feature-txt">
          <h2>Tam Tam</h2>
          <p className="lead">
            Our authentic Gujarati mixture. Crispy, tangy, and packed with bold
            spices and fresh crunch.
          </p>
          <dl>
            <div>
              <dt>In the blend</dt>
              <dd>
                Red chilli, black pepper, turmeric, coriander, garlic, ajwain,
                til, saunf and black salt
              </dd>
            </div>
            <div>
              <dt>Serve it</dt>
              <dd>Straight from the bowl, or topped with onion, lime and coriander</dd>
            </div>
          </dl>
          {tamTam && (
            <Link className="btn btn-dark" href={`/product/${tamTam.id}`}>
              Buy Tam Tam from {rupees(Object.values(tamTam.prices)[0])}
            </Link>
          )}
        </div>
      </section>

      <section className="section wrap" id="mood">
        <h2><T>What are you in the mood for?</T></h2>
        <MoodPicker products={products} />
      </section>

      <section className="scene">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          loading="lazy"
          src={imageSrc(tamTam, "table")}
          alt="A bowl of Tam Tam mixture beside a steaming cup of chai"
          width="1600"
          height="1500"
        />
        <div className="wrap">
          <h2><T>Made for the everyday table</T></h2>
          <p>Snack straight from the bowl, or serve it with chai when guests drop by.</p>
        </div>
      </section>

      <section className="section wrap">
        <div className="head-row">
          <h2><T>Better together</T></h2>
          <p className="lead">
            Family favourites packed for gifting, travel and evening chai, at
            less than the price of the packs.
          </p>
        </div>
        <div className="combos" data-combos>
          {combos.map((c) => (
            <ComboCard key={c.id} combo={c} products={products} />
          ))}
        </div>
      </section>

      <section className="heritage section wrap">
        <div className="heritage-in">
          <p className="year" aria-hidden="true">
            1987
          </p>
          <div>
            <h2>One simple promise, kept in Vadodara since 1987</h2>
            <p className="lead">
              Honest, crunchy Gujarati namkeen, made with family-guarded spice
              blends and premium ingredients. We have never cut corners.
            </p>
            <Link className="btn btn-light" href="/story">
              <T>Read our story</T>
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
