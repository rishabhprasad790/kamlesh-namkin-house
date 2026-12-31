import fs from "node:fs";
import path from "node:path";
import seed from "./catalog.json";
import { filterProducts } from "@/lib/catalog";

/* ─────────────────────────────────────────────────────────────────────────
   storage.js — where the admin panel's changes live (server only).

   Priority order for reading:
     1. in-memory overlay (used when the disk is read-only, e.g. Vercel)
     2. data/<name>.json  (written by the admin panel; commit these to git
        so they deploy — customer orders are gitignored)
     3. lib/catalog.json  (the seed the project shipped with)

   Writes go to the data/ folder when the disk allows it. On serverless
   hosting (Vercel) the filesystem is read-only, so writes stay in memory
   until the function sleeps — the admin UI shows a banner explaining this.
   The intended production workflow: run the admin locally → commit →
   git push → Vercel deploys the new catalog. To make Vercel edits
   permanent instead, swap these functions for database calls (one file).
   ───────────────────────────────────────────────────────────────────────── */

const DATA = path.join(process.cwd(), "data");
const UPLOADS = path.join(DATA, "uploads");
const KINDS = ["macro", "photo", "side", "top", "table"];
const IMG_EXTS = ["avif", "jpg", "jpeg", "png", "webp", "gif"];

const memory = { products: null, combos: null, coupons: null, orders: null };
const fileCache = {};
let uploadsCache = null;
let uploadsCacheMtime = -1;
let readonlyKnown = null;

/* ── small helpers ─────────────────────────────────────────────────────── */
function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function canWrite() {
  if (readonlyKnown !== null) return !readonlyKnown;
  try {
    ensureDir(DATA);
    const probe = path.join(DATA, ".probe");
    fs.writeFileSync(probe, "ok");
    fs.unlinkSync(probe);
    readonlyKnown = false;
  } catch {
    readonlyKnown = true;
  }
  return !readonlyKnown;
}

function readJson(name) {
  try {
    const file = path.join(DATA, `${name}.json`);
    const st = fs.statSync(file);
    const cached = fileCache[name];
    if (!cached || cached.mtime !== st.mtimeMs) {
      fileCache[name] = { mtime: st.mtimeMs, data: JSON.parse(fs.readFileSync(file, "utf8")) };
    }
    return fileCache[name].data;
  } catch {
    return null;
  }
}

function writeJson(name, data) {
  try {
    ensureDir(DATA);
    fs.writeFileSync(path.join(DATA, `${name}.json`), JSON.stringify(data, null, 2));
    fileCache[name] = null; // force re-read next time
    return true;
  } catch {
    return false;
  }
}

/* ── product images (uploads) ─────────────────────────────────────────── */
function listUploads() {
  try {
    const st = fs.statSync(UPLOADS);
    if (uploadsCache && uploadsCacheMtime === st.mtimeMs) return uploadsCache;
    const map = new Map();
    for (const file of fs.readdirSync(UPLOADS)) {
      const m = file.match(/^(.+)-(macro|photo|side|top|table)\.([a-z0-9]+)$/i);
      if (m && IMG_EXTS.includes(m[3].toLowerCase())) {
        map.set(`${m[1]}-${m[2]}`, `/api/media/${file}`);
      }
    }
    uploadsCache = map;
    uploadsCacheMtime = st.mtimeMs;
    return map;
  } catch {
    return new Map();
  }
}

function resolveImages(id) {
  const uploads = listUploads();
  const images = {};
  for (const kind of KINDS) {
    const url = uploads.get(`${id}-${kind}`);
    if (url) images[kind] = url;
  }
  return images;
}

/* ── products ─────────────────────────────────────────────────────────── */
function rawProducts() {
  return memory.products ?? readJson("products") ?? seed.products;
}

export function getProducts() {
  return rawProducts().map((p) => ({ ...p, images: resolveImages(p.id) }));
}

export function getProduct(id) {
  return getProducts().find((p) => p.id === id) || null;
}

export function sanitizeProduct(input, existing) {
  const base = existing || {};
  const id = String(input.id ?? base.id ?? "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "");
  const prices = {};
  for (const [pack, price] of Object.entries(input.prices ?? base.prices ?? {})) {
    const label = String(pack).trim().slice(0, 40);
    const value = Number(price);
    if (label && Number.isFinite(value) && value >= 0) prices[label] = Math.round(value);
  }
  const str = (v, fallback = "") => String(v ?? fallback).trim();
  return {
    id: id || `namkeen-${Date.now().toString(36)}`,
    name: str(input.name, base.name).slice(0, 60) || "New namkeen",
    tag: str(input.tag, base.tag).slice(0, 80),
    cat: categories(input),
    best: Boolean(input.best ?? base.best),
    color: /^#[0-9a-fA-F]{6}$/.test(input.color ?? "") ? input.color : (base.color || "#C8501A"),
    prices,
    short: str(input.short, base.short).slice(0, 160),
    text: str(input.text, base.text).slice(0, 600),
    ingredients: str(input.ingredients, base.ingredients).slice(0, 600),
    allergy: str(input.allergy, base.allergy).slice(0, 300),
    serve: str(input.serve, base.serve).slice(0, 300),
  };
}

function categories(input) {
  const list = seed.categories;
  const cat = String(input?.cat ?? "").trim();
  return list[cat] ? cat : "mix";
}

export function saveProduct(input) {
  const raw = rawProducts();
  const clean = sanitizeProduct(input, raw.find((p) => p.id === input.id));
  const exists = raw.findIndex((p) => p.id === clean.id);
  const next = [...raw];
  if (exists >= 0) next[exists] = clean;
  else next.push(clean);
  if (!writeJson("products", next)) memory.products = next;
  return getProducts().find((p) => p.id === clean.id);
}

export function deleteProduct(id) {
  const raw = rawProducts().filter((p) => p.id !== id);
  // keep combos consistent: drop the deleted product from their items
  const combosRaw = rawCombos().map((c) => ({ ...c, items: c.items.filter((x) => x !== id) }));
  if (!writeJson("products", raw)) memory.products = raw;
  if (!writeJson("combos", combosRaw)) memory.combos = combosRaw;
}

/* ── combos (offers) ──────────────────────────────────────────────────── */
function rawCombos() {
  return memory.combos ?? readJson("combos") ?? seed.combos;
}

export function getCombos() {
  return rawCombos().map((c) => ({ ...c }));
}

export function saveCombos(inputList) {
  const raw = rawProducts();
  const clean = inputList.map((c, i) => ({
    id: String(c.id ?? `combo-${i}`).trim().toLowerCase().replace(/[^a-z0-9-]+/g, "-") || `combo-${i}`,
    name: String(c.name ?? "").trim().slice(0, 80) || "Combo pack",
    text: String(c.text ?? "").trim().slice(0, 200),
    weight: String(c.weight ?? "").trim().slice(0, 60),
    price: Math.max(0, Math.round(Number(c.price) || 0)),
    mrp: Math.max(0, Math.round(Number(c.mrp) || 0)),
    items: Array.isArray(c.items) ? c.items.filter((x) => raw.some((p) => p.id === x)).slice(0, 12) : [],
  }));
  if (!writeJson("combos", clean)) memory.combos = clean;
  return getCombos();
}

/* ── coupons ─────────────────────────────────────────────────────────── */
function rawCoupons() {
  return memory.coupons ?? readJson("coupons") ?? [];
}

export function getCoupons() {
  return rawCoupons().map((c) => ({ ...c }));
}

export function findCoupon(code) {
  const wanted = String(code || "").trim().toUpperCase();
  return rawCoupons().find((c) => c.code.toUpperCase() === wanted) || null;
}

export function sanitizeCoupon(input, existing) {
  const base = existing || {};
  const code = String(input.code ?? base.code ?? "")
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9-]+/g, "");
  const type = input.type === "flat" ? "flat" : "percent";
  const value = Math.max(1, Math.round(Number(input.value ?? base.value) || 0));
  return {
    code: code || `SAVE${Date.now().toString(36).toUpperCase().slice(-4)}`,
    type,
    value: type === "percent" ? Math.min(90, value) : Math.min(10000, value),
    minSubtotal: Math.max(0, Math.round(Number(input.minSubtotal ?? base.minSubtotal) || 0)),
    expiresAt: String(input.expiresAt ?? base.expiresAt ?? "").slice(0, 10),
    maxUses: Math.max(0, Math.round(Number(input.maxUses ?? base.maxUses) || 0)),
    timesUsed: Math.max(0, Math.round(Number(input.timesUsed ?? base.timesUsed) || 0)),
    active: Boolean(input.active ?? base.active ?? true),
  };
}

export function saveCoupon(input) {
  const raw = rawCoupons();
  const clean = sanitizeCoupon(input, raw.find((c) => c.code === input.code));
  const i = raw.findIndex((c) => c.code === clean.code);
  const next = [...raw];
  if (i >= 0) next[i] = clean;
  else next.push(clean);
  if (!writeJson("coupons", next)) memory.coupons = next;
  return clean;
}

export function bumpCouponUsage(code) {
  const raw = rawCoupons();
  const i = raw.findIndex((c) => c.code === String(code).trim().toUpperCase());
  if (i < 0) return;
  const next = [...raw];
  next[i] = { ...next[i], timesUsed: (next[i].timesUsed || 0) + 1 };
  if (!writeJson("coupons", next)) memory.coupons = next;
}

export function deleteCoupon(code) {
  const wanted = String(code || "").trim().toUpperCase();
  const next = rawCoupons().filter((c) => c.code.toUpperCase() !== wanted);
  if (!writeJson("coupons", next)) memory.coupons = next;
}

/* ── orders ───────────────────────────────────────────────────────────── */
function rawOrders() {
  return memory.orders ?? readJson("orders") ?? [];
}

export function getOrders() {
  return [...rawOrders()];
}

export function addOrder(order) {
  const next = [order, ...rawOrders()].slice(0, 500);
  if (!writeJson("orders", next)) memory.orders = next;
  return order;
}

export function updateOrderStatus(ref, status) {
  const next = rawOrders().map((o) => (o.ref === ref ? { ...o, status } : o));
  if (!writeJson("orders", next)) memory.orders = next;
}

export function deleteOrder(ref) {
  const next = rawOrders().filter((o) => o.ref !== ref);
  if (!writeJson("orders", next)) memory.orders = next;
}

/* ── uploaded files ───────────────────────────────────────────────────── */
const MIME_TO_EXT = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/avif": "avif",
  "image/gif": "gif",
};

export function saveUpload(productId, kind, mimeType, buffer) {
  const ext = MIME_TO_EXT[mimeType];
  const id = String(productId).toLowerCase().replace(/[^a-z0-9-]+/g, "-");
  if (!id) throw new Error("Bad product id.");
  if (!KINDS.includes(kind)) throw new Error("Bad image kind.");
  if (!ext) throw new Error("Only PNG, JPG, WebP, AVIF or GIF images are allowed.");
  if (buffer.length > 5 * 1024 * 1024) throw new Error("Please keep images under 5 MB.");
  ensureDir(UPLOADS);
  // remove other extensions of the same shot so the new one wins
  for (const e of IMG_EXTS) {
    try {
      fs.unlinkSync(path.join(UPLOADS, `${id}-${kind}.${e}`));
    } catch {
      /* not there — fine */
    }
  }
  const file = `${id}-${kind}.${ext}`;
  fs.writeFileSync(path.join(UPLOADS, file), buffer);
  uploadsCache = null; // invalidate
  return `/api/media/${file}`;
}

export function deleteUpload(productId, kind) {
  const id = String(productId).toLowerCase();
  let removed = false;
  for (const e of IMG_EXTS) {
    try {
      fs.unlinkSync(path.join(UPLOADS, `${id}-${kind}.${e}`));
      removed = true;
    } catch {
      /* skip */
    }
  }
  uploadsCache = null;
  return removed;
}

export function readUpload(file) {
  const full = path.resolve(UPLOADS, file);
  if (!full.startsWith(path.resolve(UPLOADS) + path.sep)) return null; // no ../ tricks
  const ext = file.split(".").pop().toLowerCase();
  const types = {
    avif: "image/avif",
    jpg: "image/jpeg",
    jpeg: "image/jpeg",
    png: "image/png",
    webp: "image/webp",
    gif: "image/gif",
  };
  const type = types[ext];
  if (!type) return null;
  try {
    return { buffer: fs.readFileSync(full), type };
  } catch {
    return null;
  }
}

/* ── info for the admin UI ────────────────────────────────────────────── */
export function storageStatus() {
  return { readonly: !canWrite(), dir: DATA };
}

export function adminStats() {
  const orders = getOrders();
  const revenue = orders.reduce((s, o) => s + (o.total ?? o.subtotal ?? 0), 0);
  return {
    products: getProducts().length,
    combos: getCombos().length,
    coupons: getCoupons(),
    orders: orders.length,
    revenue,
    recentOrders: orders.slice(0, 5),
    readonly: !canWrite(),
  };
}
