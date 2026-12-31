# Kamlesh Namkin House — Full-Stack Website

A full-stack rebuild of [kamlesh-namkin-house.netlify.app](https://kamlesh-namkin-house.netlify.app/) — the online shop of Kamlesh Namkin House, Gujarati namkeen from Vadodara since 1987 — now with a **built-in admin panel** for products, photos, offers, coupons and orders.

Built with **Next.js 16 (App Router) + React 19**, so the front-end and back-end live in one project that deploys to Vercel with zero configuration.

---

## What's inside

| Page | Route | What it does |
|---|---|---|
| Home | `/` | Hero with expanding flavour panels, best sellers, Tam Tam feature, mood picker, **Tam Tam "everyday table" scene**, combo packs, 1987 heritage band |
| Shop | `/shop` | All namkeens with category chips, live search and Photos / Price-list views, fetched from the API. Combo packs below |
| Product | `/product/sp-tum-tum` | Photo gallery with thumbnails, pack picker, quantity stepper, ingredients, storage, delivery info, related namkeens, JSON-LD schema |
| Our story | `/story` | Brand story since 1987 |
| Contact | `/contact` | Address, phone, email, FSSAI, social links + enquiry form that opens WhatsApp |
| Cart | drawer (any page) | Add/remove, quantity steppers, free-shipping bar, **coupon field**, checkout that posts to the API, plus WhatsApp / email ordering. Adding an item shows a toast — the drawer only opens when you ask |
| **Admin** | `/admin` | Password-protected panel — see below |

Footer and contact page link the shop's **Facebook, YouTube and Instagram** accounts.

## The admin panel (`/admin`)

Log in at **http://localhost:3000/admin** — default password for local testing is **`namkin1987`** (change it by setting the `ADMIN_PASSWORD` environment variable, or in Vercel → Settings → Environment Variables).

| Tab | What you can do |
|---|---|
| **Dashboard** | Namkeen count, active coupons, orders, order value, latest orders |
| **Products** | Add / edit / delete namkeens: name, category, colours, **pack sizes & prices**, descriptions, best-seller flag, and **photo uploads** (5 shots per product: close up, bowl, side, top, table). "Reset to original" puts the bundled photo back |
| **Offers** | Edit combo packs — which namkeens go in, the price vs MRP, descriptions. Add or remove whole combos |
| **Coupons** | Create discount codes (percent or flat ₹, minimum order, expiry date, usage limit), switch them on/off, delete them. Customers apply them in the cart; the server re-validates at checkout |
| **Orders** | The order book: customer, items, coupon savings, totals. Move orders along new → confirmed → dispatched → delivered |

**How the changes persist:** the panel writes to a `data/` folder in the project (`data/products.json`, `data/combos.json`, `data/coupons.json` and `data/uploads/` for photos). That means:

- **Locally** everything is permanent, and changes show on the site immediately.
- **To publish changes:** commit and push the `data/` folder — the next Vercel deploy serves the updated catalog. (`data/orders.json` is gitignored so customer details never go to GitHub.)
- **On Vercel itself** the filesystem is read-only, so if you edit through the admin *on the live site*, changes are temporary (the panel shows a banner about this) — the intended workflow is edit locally → `git push` → auto-deploy. To make the live admin permanent instead, point the functions in `lib/storage.js` at a database (Vercel Postgres / Neon / Supabase) — it's one file.

## Back-end API routes (in `app/api/`)

| Endpoint | Method | What it does |
|---|---|---|
| `/api/products?cat=sev&q=chivda` | GET | All namkeens, filtered + searched **server-side**, from the live catalog |
| `/api/products/sp-tum-tum` | GET | One product (404 if unknown) |
| `/api/combos` | GET | Combo packs (offers) with items expanded |
| `/api/orders` | POST | Validates the order, **recomputes every price from the server catalog** (browser totals are never trusted), applies and re-checks the coupon, stores the order, returns a reference like `KNH-XXXXXX` |
| `/api/coupons/apply` | POST | Checks a coupon code against a subtotal (used by the cart drawer) |
| `/api/media/<file>` | GET | Serves photos uploaded through the admin panel |
| `/api/admin/*` | various | Admin-only (login cookie required): products/combos/coupons CRUD, orders list + status, image upload, stats. `/api/orders` GET is also admin-only now |

The cart persists in the browser via `localStorage` — refresh and it's still there.

---

## Project structure

```
kamlesh-namkin-house/
├── app/
│   ├── layout.jsx              # HTML shell + brand fonts
│   ├── globals.css             # The whole design system + admin styles
│   ├── icon.png                # Favicon (from the original site)
│   ├── (site)/                 # ── the storefront ──
│   │   ├── layout.jsx          # Header, footer, cart drawers, toast
│   │   ├── page.jsx            # Home
│   │   ├── shop/ product/[id]/ story/ contact/ not-found.jsx
│   ├── admin/                  # ── the admin panel ──
│   │   ├── login/page.jsx
│   │   └── (dash)/             # cookie-protected: layout, dashboard,
│   │                           # products (+ [id] editor), combos,
│   │                           # coupons, orders
│   └── api/                    # ── the back-end ──
│       ├── products/ (+ [id])  # public catalog
│       ├── combos/ coupons/apply/ media/[...path]
│       ├── orders/              # POST checkout (GET = admin only)
│       └── admin/               # login, stats, products, combos,
│                               # coupons, orders, upload
├── components/                 # Header, Footer, Hero, ProductCard, ComboCard,
│                               # MoodPicker, ShopClient, ProductView,
│                               # CartDrawer (+ coupon UI), MenuDrawer,
│                               # CartToast, EnquiryForm, SocialLinks,
│                               # AdminShell
├── lib/
│   ├── catalog.json            # Seed catalog: products, prices, combos,
│   │                           # moods, contact, socials
│   ├── catalog.js              # Pricing, coupons math, search, image paths
│   ├── storage.js              # ★ the admin storage layer (data/ folder)
│   ├── admin-auth.js           # Password → cookie session
│   └── cart-context.jsx        # Cart state + live prices + coupon state
├── data/                       # Created by the admin panel — commit it
│   └── uploads/                # (orders.json is gitignored)
├── public/images/              # 71 product photos (.avif) + logo.png
│                               # from the original site
├── scripts/generate-images.mjs # Optional placeholder art (npm run images)
├── package.json · jsconfig.json · next.config.mjs
```

**The intended way to change the shop is the admin panel.** `lib/catalog.json` is just the seed the project ships with — once you save from `/admin`, `data/*.json` takes priority.

---

## Run it on your PC (Windows + PowerShell + VS Code)

### 1. Install Node.js (once)

Download the **LTS** installer from <https://nodejs.org> and install it. Then check in PowerShell:

```powershell
node -v    # should print v20 or higher
npm -v
```

### 2. Extract and start

In VS Code's PowerShell terminal (Terminal → New Terminal):

```powershell
cd $env:USERPROFILE\Desktop          # or wherever you put the project
Expand-Archive -Path .\kamlesh-namkin-house.zip -DestinationPath .
cd .\kamlesh-namkin-house
npm install
npm run dev
```

Open **http://localhost:3000** (storefront) and **http://localhost:3000/admin** (admin, password `namkin1987`). Press `Ctrl+C` to stop.

### 3. Try the full-stack flow

1. On the site, add namkeens to the cart — a small toast confirms each add.
2. First make a coupon: **Admin → Coupons** → create one (e.g. code `FIRST10`, 10% off).
3. Back in the cart, apply the code — the total updates.
4. Fill **name / phone / address**, click **Place order** — you get a `KNH-…` reference.
5. See the order (with coupon savings and status controls) in **Admin → Orders**.

A taste of the API from PowerShell (these are the public ones):

```powershell
Invoke-RestMethod http://localhost:3000/api/products
Invoke-RestMethod "http://localhost:3000/api/products?cat=sev"
Invoke-RestMethod "http://localhost:3000/api/products?q=chivda"
Invoke-RestMethod http://localhost:3000/api/combos
Invoke-RestMethod http://localhost:3000/api/products/sp-tum-tum
```

### 4. Production build (optional sanity check)

```powershell
npm run build
npm start
```

---

## Push to GitHub

1. Create a repository on <https://github.com/new> (name it `kamlesh-namkin-house`, don't add a README since this project has one).

2. From the project folder in PowerShell:

```powershell
git init
git add .
git commit -m "Kamlesh Namkin House full-stack site"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/kamlesh-namkin-house.git
git push -u origin main
```

(Replace `YOUR-USERNAME`. If Git asks you to sign in, use your browser.)

### Changing the admin password

Locally, create a `.env.local` file in the project folder:

```
ADMIN_PASSWORD=your-new-password
```

On Vercel: **Settings → Environment Variables → Add** `ADMIN_PASSWORD`, then redeploy.

## Deploy to Vercel

**Option A — dashboard (easiest):**

1. Go to <https://vercel.com> → **Sign up / Log in with GitHub**.
2. Click **Add New… → Project**, find the `kamlesh-namkin-house` repo, click **Import**.
3. Framework preset is detected as **Next.js** — leave everything as-is, click **Deploy**.
4. In ~1 minute your site is live at `https://kamlesh-namkin-house.vercel.app` (or similar). Every `git push` from now on auto-deploys.

**Option B — CLI:**

```powershell
npm install -g vercel
vercel login
vercel          # first run: answer the prompts (link to the same project)
vercel --prod   # push to production
```

---

## Customising

| I want to… | Do this |
|---|---|
| Change prices, add a namkeen, edit offers, make coupons | **The admin panel** (`/admin`) |
| Change contact details, social links, free-shipping threshold | `lib/catalog.json` (the `shop` section) |
| Change colours, font sizes, layout | `app/globals.css` (palette at the top in `:root`) |
| Replace a product photo permanently | Upload it in **Admin → Products → Edit**, or drop a file into `public/images/` with the same name |
| Make the live admin on Vercel permanent | Point `lib/storage.js` at a database (one file) |
| Regenerate the placeholder art (not used by default) | `npm run images` |

### Adding a new namkeen (example)

1. **Admin → Products → Add namkeen**: name, category, packs & prices, description.
2. Save — the product appears in the shop, search and moods immediately.
3. Upload its photos on the same page (5 shots). Without photos it falls back to Tam Tam's pictures.

---

## Acknowledgements

- Content, structure, product photographs and logo are from the original Kamlesh Namkin House site — they belong to the shop, so use them with their permission if this project isn't run for them.
- Fonts: [Rozha One](https://fonts.google.com/specimen/Rozha+One) & [Hind Vadodara](https://fonts.google.com/specimen/Hind+Vadodara) via Google Fonts.
- `scripts/generate-images.mjs` can regenerate simple placeholder art (`npm run images`) if you ever want stock-free illustrations instead of photos.
