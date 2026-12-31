import raw from "./catalog.json";

/* The catalog seed. lib/catalog.json is the starting point baked into the
   repo. When the admin panel saves changes, they are written to data/*.json
   (see lib/storage.js) and those take priority. Edit prices here only for
   the initial state — after that use the admin panel at /admin. */

export const catalog = raw;
export const shop = catalog.shop;
export const products = catalog.products;
export const combos = catalog.combos;
export const moods = catalog.moods;
export const categories = catalog.categories;

export const productById = (id) => products.find((p) => p.id === id) || null;
export const comboById = (id) => combos.find((c) => c.id === id) || null;
export const firstPack = (p) => Object.keys(p.prices)[0];
export const packCount = (p) => Object.keys(p.prices).length;

export const rupees = (n) => "₹" + n.toLocaleString("en-IN");

/* Image resolution: the live catalog (from the admin panel / APIs) carries
   an `images` object that points to uploaded photos; otherwise we fall
   back to the bundled originals in public/images/. */
export const imageSrc = (p, kind) =>
  (p && p.images && p.images[kind]) ||
  `/images/${(p && p.id) || "sp-tum-tum"}-${kind}.avif`;

export const productImg = (id, kind) => `/images/${id}-${kind}.avif`;
export const productUrl = (p) => `/product/${p.id}`;

/* lineInfo over any catalog slice (live list or seed). */
export function makeLineInfo(productsList, combosList) {
  const byId = new Map(productsList.map((p) => [p.id, p]));
  const byComboId = new Map(combosList.map((c) => [c.id, c]));
  return function lineInfo(line) {
    const combo = byComboId.get(line.id);
    if (combo) {
      const first = byId.get(combo.items[0]);
      return {
        combo: true,
        name: combo.name,
        pack: combo.weight,
        price: combo.price,
        pic: first ? imageSrc(first, "top") : productImg("sp-tum-tum", "top"),
        href: "/shop#combos",
      };
    }
    const p = byId.get(line.id);
    if (!p || !p.prices[line.pack]) return null;
    return {
      combo: false,
      name: p.name,
      pack: line.pack,
      price: p.prices[line.pack],
      pic: imageSrc(p, "macro"),
      href: productUrl(p),
    };
  };
}

export const lineInfo = makeLineInfo(products, combos);

/* Coupon math shared by the cart, the checkout API and the admin panel. */
export function couponDiscount(coupon, subtotal) {
  if (!coupon) return 0;
  const raw =
    coupon.type === "percent"
      ? Math.round((subtotal * coupon.value) / 100)
      : coupon.value;
  return Math.max(0, Math.min(raw, subtotal));
}

export function validateCoupon(coupon, subtotal) {
  if (!coupon) return { ok: false, error: "Coupon not found." };
  if (!coupon.active) return { ok: false, error: "This coupon is not active." };
  if (coupon.expiresAt && new Date(coupon.expiresAt) < new Date(new Date().toDateString()))
    return { ok: false, error: "This coupon has expired." };
  if (coupon.maxUses > 0 && coupon.timesUsed >= coupon.maxUses)
    return { ok: false, error: "This coupon has been fully used." };
  if (subtotal < (coupon.minSubtotal || 0))
    return {
      ok: false,
      error: `Add ${rupees(coupon.minSubtotal - subtotal)} more to use ${coupon.code}.`,
    };
  const discount = couponDiscount(coupon, subtotal);
  if (discount < 1) return { ok: false, error: "This coupon gives no discount on this cart." };
  return {
    ok: true,
    discount,
    description:
      coupon.type === "percent" ? `${coupon.value}% off` : `${rupees(coupon.value)} off`,
  };
}

/* Server-side filtering used by GET /api/products (matching the shop page). */
export function filterProducts(list, { cat = "all", q = "" } = {}) {
  const s = String(q).trim().toLowerCase();
  const catOk =
    cat === "all" || cat === "" || Object.prototype.hasOwnProperty.call(categories, cat);
  const safeCat = catOk ? cat : "all";
  const out = list.filter((p) => {
    const inCat =
      safeCat === "all" || (safeCat === "best" ? p.best === true : p.cat === safeCat);
    if (!inCat) return false;
    if (!s) return true;
    const haystack =
      `${p.name} ${p.id.replace(/-/g, " ")} ${p.tag} ${p.short} ${categories[p.cat] || ""}`.toLowerCase();
    return haystack.includes(s);
  });
  return { cat: safeCat, q: s, count: out.length, products: out };
}

/* Kept for compatibility with anything that still calls it on the seed. */
export function searchProducts(opts = {}) {
  return filterProducts(products, opts);
}
