# Pellair Oils — Shopify Theme

A dark-luxe, niche-perfume-inspired Online Store 2.0 theme for **Pellair Oils**, a B2B fragrance-oil atelier. Includes a wholesale application page with manual approval gating, brand + accord categorisation, OS 2.0 sectioned templates and a fully customisable design system.

> Aesthetic reference: Guerlain · Nasomatto · Orto Parisi · Initio · Xerjoff · MFK · Tom Ford · Creed.
> Visual cues: dark espresso surfaces, brushed-silver bottles, cream "label" plaques, gold hairlines, fleur-de-lis ornaments, italic serif display.

---

## 1. Upload the theme

You will be uploading **`pellair-oils-theme.zip`** (built in `dist/` — see "Build the zip" below).

1. Shopify admin → **Online Store → Themes**.
2. Click **Add theme → Upload zip file** → choose `pellair-oils-theme.zip`.
3. Once uploaded, click **Customize** to tweak in the editor, or **Publish** to make it live.

> The theme is OS 2.0 (Dawn-class). It works on every Shopify plan, including Basic.

## 2. One-time Shopify setup

### 2.1 Customer accounts (required for B2B gating)

Settings → **Checkout** → Customer accounts → set to **Show login link** with **Classic customer accounts**.
(The theme works with both classic and new customer accounts, but classic exposes the full registration form for capturing business details.)

### 2.2 Approval tag

Pick the tag you'll add to approved customers in admin. Default is `wholesale-approved`. You can change it in **Theme settings → B2B / Wholesale gating**.

To approve a partner: Customers → open customer → **Tags** → add `wholesale-approved` → Save. The customer instantly sees prices, sizes and Add-to-Cart on next page load.

### 2.3 Optional full lockdown

Online Store → Preferences → enable **Restrict storefront access (password page)** if you want the entire storefront private during launch. The theme ships a luxury password page (`layout/password.liquid`) styled to match.

### 2.4 Navigation menus

Create the following in **Online Store → Navigation**:

- **Main menu** (handle `main-menu`):
  - `Brands` → /collections (with sub-links for each brand collection)
  - `Accords` → /collections (with sub-links for each accord collection)
  - `New` → /collections/new (or whatever)
  - `Story` → /pages/story
  - `Trade` → /pages/wholesale-application
- **Footer menu** (handle `footer`): Trade Terms, Shipping, Privacy, Contact.

### 2.5 Pages to create

| Page | Handle | Template |
|---|---|---|
| Wholesale Application | `wholesale-application` | page.wholesale-application |
| Contact | `contact` | page.contact |
| Story / About | `story` | page (default) |

## 3. Product metafields (the magic)

Define these in **Settings → Custom data → Products** so the theme can categorise by brand + accord and display the notes pyramid:

| Namespace.Key | Type | Pin | Used for |
|---|---|---|---|
| `custom.brand` | Single line text | ✅ | "Guerlain", "Nasomatto", … shown on cards/PDP |
| `custom.inspiration` | Single line text | ✅ | "Shalimar EDT" — the reference fragrance |
| `custom.accords` | List of single line text | ✅ | Filter chips, accord pages |
| `custom.top_notes` | Single line text | ✅ | Notes pyramid |
| `custom.heart_notes` | Single line text | ✅ | Notes pyramid |
| `custom.base_notes` | Single line text | ✅ | Notes pyramid |
| `custom.gender` | Single line text |  | Optional — Masculine / Feminine / Unisex |

> If you don't set `custom.brand`, the theme falls back to the product **vendor**.

## 4. Collections

Create two parallel collection trees. Use **Smart collections** with conditions on the metafields above.

### By Brand
For each brand (e.g. Guerlain), create a Smart Collection with rule:
- `Product metafield "custom.brand" is equal to "Guerlain"`
- Title: "Guerlain"
- Handle: `guerlain`

Repeat for: Nasomatto, Orto Parisi, Initio, Xerjoff, MFK, Tom Ford, Creed, Amouage, Paco Rabanne, Maison Margiela, Roja, Parfums de Marly, Kilian, Lattafa, etc.

### By Accord
For each accord (e.g. Oud), create a Smart Collection with rule:
- `Product metafield "custom.accords" contains "Oud"`
- Title: "Oud"
- Handle: `accord-oud`

Repeat for: Amber, Leather, Gourmand, Floral, Citrus, Woody, Smoky, Aquatic, Spicy.

### Storefront filters
The collection page already exposes Shopify's storefront filters (price + metafields). Enable filters in **Online Store → Navigation → Collection and search filters → Add filter** — add filters for `custom.brand`, `custom.accords`, `custom.gender`. They'll appear automatically in the toolbar.

## 5. Importing your CSV

Your existing Shopify product CSV will work as-is. Recommended additional columns (Shopify supports them since 2023):

```
Brand (product.metafields.custom.brand) [single_line_text_field]
Inspiration (product.metafields.custom.inspiration) [single_line_text_field]
Accords (product.metafields.custom.accords) [list.single_line_text_field]
Top notes (product.metafields.custom.top_notes) [single_line_text_field]
Heart notes (product.metafields.custom.heart_notes) [single_line_text_field]
Base notes (product.metafields.custom.base_notes) [single_line_text_field]
Gender (product.metafields.custom.gender) [single_line_text_field]
```

For list fields, separate values with commas inside double quotes, e.g. `"Oud, Amber, Leather"`.

> Tip: use **variants** to model sizes (100 g / 250 g / 500 g / 1 kg / 5 kg). Variant prices = wholesale tiers.

## 6. Theme customizer settings

Open **Customize** to:
- Adjust palette (already tuned dark-luxe).
- Pick fonts (Cormorant Garamond + Inter shipped as defaults).
- Toggle B2B gating mode:
  - **Browse** — public sees catalog with no prices and no add-to-cart.
  - **Teaser** *(default)* — public sees "Trade price on approval" tag.
  - **Gated** — public sees a login wall on collection/product pages.
- Tag name (default `wholesale-approved`).
- Apply page handle (default `wholesale-application`).
- Pending-customer message (shown after registration before approval).
- Cart drawer vs. cart page.
- Section spacing, page width, button radius.

## 7. Build the zip

```bash
cd /projects/sandbox/Opus-7-theme-shopify
./scripts/build-zip.sh
# → dist/pellair-oils-theme.zip
```

The zip omits `.git`, `dist/`, `README.md` and `scripts/` — exactly what Shopify's uploader expects.

## 8. Theme structure

```
assets/        theme.css, theme.js
config/        settings_schema.json, settings_data.json
layout/        theme.liquid, password.liquid
locales/       en.default.json
sections/      header, footer, hero, brand-grid, accord-grid, featured-collection,
               story, trust-strip, b2b-cta, rich-text, image-banner,
               main-product, main-collection, main-cart, main-search,
               main-page, main-blog, main-article, main-list-collections, main-404,
               main-login, main-register, main-account, main-addresses, main-order,
               main-reset-password, main-activate-account,
               b2b-apply, contact-form, cart-drawer, search-overlay, announcement-bar,
               header-group.json, footer-group.json
snippets/      product-card, price-gate, pagination, meta-tags, social-icons,
               icon-* (search, account, bag, menu, close, lock, shield, flask, truck, leaf, fleur)
templates/     index.json, product.json, collection.json, cart.json, search.json,
               page.json, page.wholesale-application.json, page.contact.json,
               blog.json, article.json, list-collections.json, 404.json, gift_card.liquid,
               customers/{login,register,account,addresses,order,reset_password,activate_account}.json
```

## 9. Pre-flight checklist

- [ ] Theme uploaded and published (or kept unpublished and previewed).
- [ ] Customer accounts enabled.
- [ ] `Main menu` and `Footer` menus populated.
- [ ] Pages `wholesale-application` and `contact` created with their templates.
- [ ] Product metafields `custom.*` defined and pinned.
- [ ] CSV imported with brand/accords/notes/inspiration columns.
- [ ] Smart Collections built for every brand + accord.
- [ ] Storefront filters enabled for `custom.brand`, `custom.accords`, `custom.gender`.
- [ ] One test customer tagged `wholesale-approved` to QA pricing visibility.
- [ ] Logo + favicon set in **Theme settings → Favicon & Logo**.
- [ ] Social URLs set.
- [ ] Test order placed end-to-end on the test customer.

## 10. License & disclaimer

The theme is yours to use, modify and ship. The "inspired-by" naming pattern (e.g. *"Inspired by Baccarat Rouge 540"*) is descriptive and does not imply affiliation. Please keep the legal disclaimer in the footer and avoid using brand logos / trademarks in marketing copy.
