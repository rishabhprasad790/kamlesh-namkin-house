import Link from "next/link";
import { productImg } from "@/lib/catalog";

export const metadata = {
  title: "Our story | Kamlesh Namkin House",
  description:
    "Founded in Vadodara in 1987 to make honest, crunchy Gujarati namkeen with family-guarded spice blends.",
};

export default function StoryPage() {
  return (
    <>
      <section className="page-top wrap">
        <h1>An honest crunch, since 1987</h1>
      </section>

      <section className="section wrap split">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={productImg("ratlami-sev", "side")}
          alt="A bowl of Ratlami Sev topped with a bulb of garlic"
          width="650"
          height="650"
        />
        <div>
          <h2>It began with a simple promise</h2>
          <p className="lead">
            Kamlesh Namkin House was founded in Vadodara in 1987 to craft
            honest, crunchy Gujarati namkeen, using family-guarded spice blends
            and premium ingredients, and never cutting corners.
          </p>
          <p className="lead">
            Every batch of our iconic Tam Tam, delicate Nylon Sev and vibrant
            Palak Sev is still fresh-fried, then sealed to lock in the aroma and
            crunch until it reaches your tea table.
          </p>
        </div>
      </section>

      <section className="facts section wrap">
        <ul>
          <li>
            <h2>100% original spices</h2>
            <p>
              Our masala is roasted and blended in-house, so the flavour is
              ours and stays the same from batch to batch.
            </p>
          </li>
          <li>
            <h2>No artificial colours in our Palak Sev and Masala Boondi</h2>
            <p>
              The sev is green because of spinach. The boondi is golden because
              of gram flour and spice.
            </p>
          </li>
          <li>
            <h2>Over three decades</h2>
            <p>
              Traditional taste for modern snacking, serving Vadodara and beyond
              since 1987.
            </p>
          </li>
        </ul>
      </section>

      <section className="licence wrap">
        <p className="h3">Dil bole, thoda aur.</p>
        <p className="lead" style={{ margin: "0 auto 28px" }}>
          The heart says, a little more.
        </p>
        <Link className="btn" href="/shop">
          Shop the range
        </Link>
      </section>

      <section className="scene">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          loading="lazy"
          src={productImg("masala-nutcracker", "table")}
          alt="Masala Nutcracker beside a cup of chai"
          width="1600"
          height="1500"
        />
        <div className="wrap">
          <h2>Best with chai</h2>
          <p>And with whoever happens to drop by.</p>
        </div>
      </section>
    </>
  );
}
