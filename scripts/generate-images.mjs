#!/usr/bin/env node
/* ─────────────────────────────────────────────────────────────────────────
   generate-images.mjs — OPTIONAL placeholder art generator.

   The project now ships the real product photographs (.avif) and logo from
   the original shop in public/images/. This script is a fallback: if you
   ever need illustration-style placeholders (or add a namkeen you have no
   photo for yet), run it and it draws each product as SVG art in its own
   brand colour — deterministic, same result every run.

   Run with:  npm run images      (or: node scripts/generate-images.mjs)

   It writes .svg files; to use them, switch the extension in productImg()
   inside lib/catalog.js. Running it does NOT overwrite the .avif photos.
   ───────────────────────────────────────────────────────────────────────── */

import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = join(root, "public", "images");
mkdirSync(outDir, { recursive: true });

const catalog = JSON.parse(readFileSync(join(root, "lib", "catalog.json"), "utf8"));

/* ── Deterministic randomness (mulberry32) ────────────────────────────── */
function hash(str) {
  let h = 2166136261;
  for (const ch of str) h = Math.imul(h ^ ch.codePointAt(0), 16777619);
  return h >>> 0;
}
function rng(seed) {
  let t = seed >>> 0;
  return function () {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

/* ── Colour helpers ───────────────────────────────────────────────────── */
function clamp(n) {
  return Math.max(0, Math.min(255, Math.round(n)));
}
function shade(hex, amt) {
  // amt > 0 lightens towards cream, amt < 0 darkens towards maroon-black.
  const n = parseInt(hex.slice(1), 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  const [tr, tg, tb] = amt >= 0 ? [255, 249, 240] : [26, 8, 5];
  const k = Math.abs(amt);
  return `#${[r + (tr - r) * k, g + (tg - g) * k, b + (tb - b) * k]
    .map((v) => clamp(v).toString(16).padStart(2, "0"))
    .join("")}`;
}

/* Snack palette built from the product's own colour + the house colours. */
function palette(color) {
  return [
    shade(color, 0.32),
    shade(color, 0.14),
    color,
    shade(color, -0.18),
    "#F6EAD6",
    "#FBC22F",
    "#D96C2F",
    shade(color, -0.3),
  ];
}

/* ── Namkeen pieces (the "food") ──────────────────────────────────────── */
function boondi(r, x, y, s, fill, rot) {
  const d = 8 + r() * 16 * s;
  return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${d.toFixed(1)}" fill="${fill}"${
    r() < 0.3 ? ` opacity="${(0.75 + r() * 0.25).toFixed(2)}"` : ""
  }/>`;
}
function sev(r, x, y, s, fill, rot) {
  // A short curved strand of sev.
  const len = 34 + r() * 46 * s;
  const bend = (r() - 0.5) * 46 * s;
  const w = 5 + r() * 6;
  const a = (rot * Math.PI) / 180;
  const x2 = x + Math.cos(a) * len;
  const y2 = y + Math.sin(a) * len;
  const cx = x + Math.cos(a) * len * 0.5 - Math.sin(a) * bend;
  const cy = y + Math.sin(a) * len * 0.5 + Math.cos(a) * bend;
  return `<path d="M${x.toFixed(1)} ${y.toFixed(1)} Q${cx.toFixed(1)} ${cy.toFixed(
    1
  )} ${x2.toFixed(1)} ${y2.toFixed(1)}" stroke="${fill}" stroke-width="${w.toFixed(
    1
  )}" stroke-linecap="round" fill="none"/>`;
}
function flake(r, x, y, s, fill, rot) {
  // A poha/cornflake — a rotated rounded square.
  const w = 20 + r() * 26 * s;
  const h = w * (0.7 + r() * 0.5);
  return `<rect x="${(-w / 2).toFixed(1)}" y="${(-h / 2).toFixed(
    1
  )}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="${(h * 0.28).toFixed(
    1
  )}" fill="${fill}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(
    0
  )})"/>`;
}
function dal(r, x, y, s, fill, rot) {
  // A split lentil — a small ellipse with a crease.
  const w = 14 + r() * 16 * s;
  const h = w * 0.62;
  const crease = shade(fill, -0.25);
  return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(0)})">
    <ellipse rx="${w.toFixed(1)}" ry="${h.toFixed(1)}" fill="${fill}"/>
    <path d="M${(-w * 0.7).toFixed(1)} 0 Q0 ${(h * 0.9).toFixed(1)} ${(w * 0.7).toFixed(1)} 0" stroke="${crease}" stroke-width="2" fill="none"/>
  </g>`;
}
const PIECES = [boondi, sev, flake, dal];

function scatter(rand, box, pal, count, scale = 1) {
  // Sprinkle `count` namkeen pieces inside {x,y,w,h}.
  let out = "";
  for (let i = 0; i < count; i++) {
    const x = box.x + rand() * box.w;
    const y = box.y + rand() * box.h;
    const fill = pal[Math.floor(rand() * pal.length)];
    const rot = rand() * 360;
    const piece = PIECES[Math.floor(rand() * PIECES.length)];
    out += piece(rand, x, y, scale, fill, rot);
  }
  return out;
}

/* ── The five "photo" kinds ───────────────────────────────────────────── */
const W = 1000;
const H = 1080;

function macro(color, seed) {
  const r = rng(seed);
  const pal = palette(color);
  let s = `<rect width="${W}" height="${H}" fill="${shade(color, 0.06)}"/>`;
  s += scatter(r, { x: -30, y: -30, w: W + 60, h: H + 60 }, pal, 240, 1.05);
  s += `<rect width="${W}" height="${H}" fill="url(#vig)"/>`;
  return defsVig(s);
}
function photo(color, seed) {
  const r = rng(seed + 7);
  const pal = palette(color);
  let s = `<rect width="${W}" height="${H}" fill="${shade(color, 0.16)}"/>`;
  s += scatter(r, { x: -30, y: -30, w: W + 60, h: H + 60 }, pal, 300, 0.9);
  s += `<rect width="${W}" height="${H}" fill="url(#vig)"/>`;
  return defsVig(s);
}
function defsVig(inner) {
  return `<defs><radialGradient id="vig" cx="0.5" cy="0.42" r="0.75">
    <stop offset="0.55" stop-color="#1c050600"/>
    <stop offset="1" stop-color="#1c0506" stop-opacity="0.55"/>
  </radialGradient></defs>${inner}`;
}

function bowlTop(color, seed) {
  // From above: rim + creamy interior full of namkeen.
  const r = rng(seed);
  const pal = palette(color);
  const cx = W / 2;
  const cy = H / 2;
  const R = 430;
  let s = `<rect width="${W}" height="${H}" fill="url(#tbl)"/>`;
  s += `<circle cx="${cx}" cy="${cy + 26}" r="${R}" fill="#360c0e18"/>`; // shadow
  s += `<circle cx="${cx}" cy="${cy}" r="${R}" fill="${shade(color, -0.22)}"/>`; // rim
  s += `<circle cx="${cx}" cy="${cy}" r="${R - 34}" fill="#FFF3DF"/>`; // interior
  const clip = `clip-${seed}`;
  s += `<clipPath id="${clip}"><circle cx="${cx}" cy="${cy}" r="${R - 34}"/></clipPath>`;
  s += `<g clip-path="url(#${clip})">${scatter(r, { x: cx - R, y: cy - R, w: R * 2, h: R * 2 }, pal, 170, 0.92)}</g>`;
  s += `<circle cx="${cx}" cy="${cy}" r="${R - 34}" fill="none" stroke="#360c0e2e" stroke-width="3"/>`;
  return defsTable(s);
}
function bowlSide(color, seed, withChai = false, garnish = false) {
  // From the side: a bowl with a heaped mound, on a warm table.
  const r = rng(seed);
  const pal = garnish
    ? [...palette(color), "#3E7A34", "#B02318", "#E4B93B"] // coriander, chilli, lemon
    : palette(color);
  const cx = W / 2;
  const cy = H * 0.62;
  const rx = 330;
  const ry = 96;
  let s = `<rect width="${W}" height="${H}" fill="url(#tbl)"/>`;
  if (withChai) {
    // A little cup of chai to the right.
    s += `<g transform="translate(${W * 0.79} ${cy - 30})">
      <rect x="-78" y="-6" width="156" height="26" rx="13" fill="#360c0e2e"/>
      <rect x="-70" y="-88" width="140" height="88" rx="18" fill="#F6EAD6"/>
      <rect x="-70" y="-88" width="140" height="88" rx="18" fill="none" stroke="#360c0e26" stroke-width="3"/>
      <rect x="-64" y="-82" width="128" height="22" rx="11" fill="#8a4b2a"/>
      <path d="M70 -58 q44 10 0 44" fill="none" stroke="#F6EAD6" stroke-width="16"/>
      <path d="M-40 -104 Q0 -${150 + 6} 40 -104" stroke="#ffffff88" stroke-width="7" fill="none" stroke-linecap="round"/>
    </g>`;
  }
  // Bowl body (side view) with a soft shadow.
  s += `<ellipse cx="${cx}" cy="${cy + 12}" rx="${rx + 26}" ry="${ry + 6}" fill="#360c0e1f"/>`;
  s += `<path d="M${cx - rx} ${cy - ry} A ${rx} ${ry * 2.2} 0 0 0 ${cx + rx} ${cy - ry} L${cx + rx} ${cy} A ${rx} ${ry} 0 0 1 ${cx - rx} ${cy} Z" fill="${shade(color, -0.24)}"/>`;
  s += `<ellipse cx="${cx}" cy="${cy - ry}" rx="${rx}" ry="${ry}" fill="#FFF3DF"/>`;
  s += `<ellipse cx="${cx}" cy="${cy - ry}" rx="${rx}" ry="${ry}" fill="none" stroke="#360c0e26" stroke-width="3"/>`;
  // The heap: a mound of namkeen rising out of the bowl.
  const clip = `heap-${seed}`;
  s += `<clipPath id="${clip}"><path d="M${cx - rx + 12} ${cy - ry} Q ${cx - rx * 0.5} ${cy - ry - 150} ${cx} ${cy - ry - 130} Q ${cx + rx * 0.5} ${cy - ry - 150} ${cx + rx - 12} ${cy - ry} Z"/></clipPath>`;
  s += `<g clip-path="url(#${clip})">${scatter(r, { x: cx - rx, y: cy - ry - 180, w: rx * 2, h: 190 }, pal, 130, 0.85)}</g>`;
  // A few pieces that fell on the table.
  s += scatter(r, { x: 40, y: cy + 60, w: W - 80, h: 200 }, pal, 26, 0.8);
  return defsTable(s);
}
function defsTable(inner) {
  return `<defs><radialGradient id="tbl" cx="0.5" cy="0.4" r="0.9">
    <stop offset="0" stop-color="#FFF9F0"/>
    <stop offset="1" stop-color="#F0DCC0"/>
  </radialGradient></defs>${inner}`;
}

function svgWrap(inner) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img">${inner}</svg>`;
}

/* ── The logo (maroon for the header, cream for the footer) ───────────── */
function logo(fg, sub) {
  const serif = "Georgia, 'Times New Roman', serif";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 478 271" role="img">
  <text x="239" y="128" text-anchor="middle" font-family="${serif}" font-size="99" font-weight="700" fill="${fg}">Kamlesh</text>
  <text x="239" y="172" text-anchor="middle" font-family="${serif}" font-size="31" font-weight="600" letter-spacing="7.5" fill="${fg}">NAMKIN HOUSE</text>
  <line x1="118" y1="196" x2="360" y2="196" stroke="${fg}" stroke-width="2.5"/>
  <circle cx="239" cy="196" r="5.5" fill="${sub}"/>
  <text x="239" y="234" text-anchor="middle" font-family="${serif}" font-size="24" font-style="italic" fill="${fg}">since 1987</text>
</svg>`;
}

/* ── Generate everything ──────────────────────────────────────────────── */
const KINDS = {
  macro,
  photo,
  side: (c, s) => bowlSide(c, s, false, false),
  top: bowlTop,
  table: (c, s) => bowlSide(c, s, true, false),
};

let files = 0;
for (const p of catalog.products) {
  for (const [kind, draw] of Object.entries(KINDS)) {
    const svg = svgWrap(draw(p.color, hash(`${p.id}-${kind}`)));
    writeFileSync(join(outDir, `${p.id}-${kind}.svg`), svg);
    files++;
  }
}

// The Tam Tam feature bowl — same scene with garnish colours.
writeFileSync(
  join(outDir, "tamtam-bowl.svg"),
  svgWrap(
    bowlSide(catalog.products[0].color, hash("tamtam-bowl"), true, true)
  )
);
files++;

// Logos.
writeFileSync(join(outDir, "logo.svg"), logo("#360C0E", "#C81E27"));
writeFileSync(join(outDir, "logo-light.svg"), logo("#FBEBD9", "#FBC22F"));
files += 2;

console.log(`✓ Generated ${files} SVG images into public/images/`);
console.log("  (Re-run any time: npm run images)");
