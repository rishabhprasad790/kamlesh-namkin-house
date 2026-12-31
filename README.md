# Kamlesh Namkin House — Full-Stack Website

A full-stack rebuild of [kamlesh-namkin-house.netlify.app](https://kamlesh-namkin-house.netlify.app/) — the online shop of Kamlesh Namkin House, Gujarati namkeen from Vadodara since 1987.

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

Footer and contact page link the shop's **Facebook, YouTube and Instagram** accounts.

## Back-end API routes (in `app/api/`)

| Endpoint | Method | What it does |
|---|---|---|
| `/api/products?cat=sev&q=chivda` | GET | All namkeens, filtered + searched **server-side**, from the live catalog |
| `/api/products/sp-tum-tum` | GET | One product (404 if unknown) |
| `/api/combos` | GET | Combo packs (offers) with items expanded |
| `/api/orders` | POST | Validates the order, **recomputes every price from the server catalog** (browser totals are never trusted), applies and re-checks the coupon, stores the order, returns a reference like `KNH-XXXXXX` |
| `/api/coupons/apply` | POST | Checks a coupon code against a subtotal (used by the cart drawer) |

The cart persists in the browser via `localStorage` — refresh and it's still there.

---

## Project structure

```
kamlesh-namkin-house/
├── app/
│   ├── layout.jsx              # HTML shell + brand fonts
│   ├── icon.png                # Favicon (from the original site)
│   ├── (site)/                 # ── the storefront ──
│   │   ├── layout.jsx          # Header, footer, cart drawers, toast
│   │   ├── page.jsx            # Home
│   │   ├── shop/ product/[id]/ story/ contact/ not-found.jsx
│   │   ├── login/page.jsx
│   │   └── (dash)/             # cookie-protected: layout, dashboard,
│   │                           # products (+ [id] editor), combos,
│   │                           # coupons, orders
│   └── api/                    # ── the back-end ──
│       ├── products/ (+ [id])  # public catalog
│       ├── combos/ coupons/apply/ media/[...path]
│                               # coupons, orders, upload
├── components/                 # Header, Footer, Hero, ProductCard, ComboCard,
│                               # MoodPicker, ShopClient, ProductView,
│                               # CartDrawer (+ coupon UI), MenuDrawer,
│                               # CartToast, EnquiryForm, SocialLinks,
├── lib/
│   ├── catalog.json            # Seed catalog: products, prices, combos,
│   │                           # moods, contact, socials
│   ├── catalog.js              # Pricing, coupons math, search, image paths
│   └── cart-context.jsx        # Cart state + live prices + coupon state
│   └── uploads/                # (orders.json is gitignored)
├── public/images/              # 71 product photos (.avif) + logo.png
│                               # from the original site
├── scripts/generate-images.mjs # Optional placeholder art (npm run images)
├── package.json · jsconfig.json · next.config.mjs
```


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


### 3. Try the full-stack flow

1. On the site, add namkeens to the cart — a small toast confirms each add.
3. Back in the cart, apply the code — the total updates.
4. Fill **name / phone / address**, click **Place order** — you get a `KNH-…` reference.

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
| Change contact details, social links, free-shipping threshold | `lib/catalog.json` (the `shop` section) |
| Change colours, font sizes, layout | `app/globals.css` (palette at the top in `:root`) |
| Regenerate the placeholder art (not used by default) | `npm run images` |

## Acknowledgements

- Content, structure, product photographs and logo are from the original Kamlesh Namkin House site — they belong to the shop, so use them with their permission if this project isn't run for them.
- Fonts: [Rozha One](https://fonts.google.com/specimen/Rozha+One) & [Hind Vadodara](https://fonts.google.com/specimen/Hind+Vadodara) via Google Fonts.
- `scripts/generate-images.mjs` can regenerate simple placeholder art (`npm run images`) if you ever want stock-free illustrations instead of photos.
