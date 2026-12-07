# Site Foundation #4: 313-Product Sitemap Cleanup, Typo Fixes & 301 Redirect Audit (`store-products-sitemap.xml`)

During our full extraction of `https://www.badgerairsport.co.za/store-products-sitemap.xml` (**313 live product URLs**), we uncovered **34 product URLs** suffering from four critical SEO issues that are actively hurting your Google rankings:
1. **Literal `"copy-of-"` Wix Cloned Product Slugs** (Google treats these as accidental duplicate test pages).
2. **Brand & Model Spelling Typos in URLs & Titles** (preventing your product pages from ranking when customers search the correct spelling).
3. **Duplicate / Split Product Listings Cannibalizing Each Other** (2 to 3 separate URLs competing for the exact same product).
4. **Concatenated / Cryptic Slugs** (`airarmsev2`, `fxcrownmk2`, `fxdreamline`, `ravellorx5`, `element-helix-gen-26-24-50-sfp-mrad`).

Below is your complete, step-by-step cleanup table so you can fix all 34 URLs inside **Wix Products** and **Wix URL Redirect Manager** without losing a single click or creating any 404 errors.

---

## 1. Urgent Fix #1: Remove `"copy-of-"` Cloned Product URLs (2 Products)

When you duplicate a product in Wix Stores and forget to edit the URL slug under *Marketing & SEO*, Wix publishes the page as `/product-page/copy-of-...`.

| Current Live URL Slug (`/product-page/...`) | What Happened | Exact Action in Wix Dashboard |
| :--- | :--- | :--- |
| `copy-of-daystate-delta-wolf-hp-22-cal-fac-hilite-23` | Duplicate of `daystate-deltawolf-hp--22cal-fac-hilite-23` | **Unpublish/Delete** `copy-of-daystate-delta-wolf-hp-22-cal-fac-hilite-23` and add a **301 Redirect** to `/product-page/daystate-deltawolf-hp--22cal-fac-hilite-23` (or if it is a different calibre/stock variant, rename its title & change slug to `daystate-delta-wolf-hp-5-5mm-hilite`). |
| `copy-of-hawke-61107-steel-flip-up-covers` | Duplicate of `hawke-61107-steel-flip-up-covers` | **Unpublish/Delete** `copy-of-hawke-61107-steel-flip-up-covers` and **301 Redirect** it to `/product-page/hawke-61107-steel-flip-up-covers`. |

---

## 2. Urgent Fix #2: Brand & Keyword Spelling Typos in Live Product URLs & Titles (8 Products)

If a product title or URL has a spelling typo (like `TS Dead Center` instead of `JTS Dead Center`, or `Actutac` instead of `Akutac / Accu-Tac`), Google will not rank that page when a customer searches the correct brand name!

| Current Live URL Slug (`/product-page/...`) | The Typo Hurting Rankings | Recommended Fixed Title & Clean URL Slug |
| :--- | :--- | :--- |
| `ts-dead-center-precision-22-cal-21-53-grain-domed-pellets-250` | Missing **`"J"`** in **JTS** (`ts-dead-center...`) — also duplicates line 207 (`jts-dead-center-precision-22-cal-21-53-grain-domed-pellets-250`)! | **Delete/Merge** into `/product-page/jts-dead-center-precision-22-cal-21-53-grain-domed-pellets-250` and add a **301 Redirect**. |
| `actutac-tactical-pcp-bottle` | Misspelled **`actutac`** | Fix Product Title (`Akutac` or `Accu-Tac`, whichever brand it is) and update URL slug with auto-301 redirect checked. |
| `acutac-tactical-pcp-air-rifle-ec65f6` | Misspelled **`acutac`** | Fix Product Title and update URL slug to `/product-page/akutac-tactical-pcp-air-rifle` (keep Wix's auto-301 redirect box ticked). |
| `element-helix-gen-26-24-50-sfp-mrad` | Missing space/hyphen between **`Gen 2`** and **`6-24x50`** (`gen-26-24-50` reads as *"Gen 26"* to Google!) | Fix Product Title to **`Element Optics Helix Gen 2 6-24x50 SFP MRAD Rifle Scope`** and update slug to `element-helix-gen-2-6-24x50-sfp-mrad`. |
| `vector-optics-30mm-offest-bubble-acd-mount` | Misspelled **`offest`** instead of **`offset`** | Fix Product Title to **`Vector Optics 30mm Offset Bubble Level ACD Mount`** and update slug to `vector-optics-30mm-offset-bubble-acd-mount`. |
| `digital-mini-pressure-gauge-28-mm-g1-8-bsp-treads-300-bar-a6a37b` | Misspelled **`treads`** instead of **`threads`** | Fix Product Title (`...G1/8" BSP Threads...`) and update slug to `digital-mini-pressure-gauge-28mm-g1-8-bsp-threads-300-bar`. |
| `foster-female-quick-connect-coupler-to-g1-8bsp-male-treads` | Misspelled **`treads`** instead of **`threads`** | Fix Product Title (`...to G1/8" BSP Male Threads`) and update slug to `foster-female-quick-connect-coupler-to-g1-8-bsp-male-threads`. |
| `jsb-exact-diablo-4-5mm-8-44gr` / `jsb-exact-heavy-diablo-4-5mm-10-34gr` / `jsb-diablo-monster-13-43-redesigned-4-5` | Spelled **`Diablo`** instead of **`Diabolo`** | Keep the URLs if already indexed, **but include both `Diabolo` (correct spelling) and `Diablo` (common SA search spelling) in the product title/description** so you rank for both! |

---

## 3. Urgent Fix #3: Duplicate & Split Product Listings Cannibalizing Rankings (9 Product Groups / 20 URLs)

Right now, several identical or near-identical products exist as 2 or 3 separate URLs in your store. Consolidating duplicates (or clearly differentiating their titles if one includes a valve/station and the other is a bare cylinder) prevents keyword cannibalization:

| Product Group | Competing URLs Currently Live in Sitemap | Recommended Action |
| :--- | :--- | :--- |
| **1. 6.8L 300-Bar Carbon Fibre Cylinders** | 1. `6-8l-300-bar-carbon-fibre-cylinder`<br>2. `68l-carbon-fibre-cylinder`<br>3. `6-8l-carbon-fibre-cylinder-with-filling-station` | If `68l-carbon-fibre-cylinder` and `6-8l-300-bar-carbon-fibre-cylinder` are the same bare cylinder, **merge into `6-8l-300-bar-carbon-fibre-cylinder`** and 301-redirect `68l-carbon-fibre-cylinder`. Keep `6-8l-carbon-fibre-cylinder-with-filling-station` clearly titled as **"...Complete with Valve & Filling Station"**. |
| **2. Faber 6L 300-Bar Steel Cylinders** | 1. `faber-6l-300bar-cylinder-with-gun-valve`<br>2. `faber-6l-steel-cylinder-300-bar-batch-2023-12` | If both are the same 6L Faber Steel Cylinder, merge into `faber-6l-300bar-cylinder-with-gun-valve` and 301-redirect the old `batch-2023-12` URL. |
| **3. FX DRS Classic Synthetic 700mm** | 1. `fx-drs-classic-synthetic-700-airrifle`<br>2. `fx-drs-classic-synthetic-700mm` | **Duplicate listing!** Keep `fx-drs-classic-synthetic-700-airrifle` (which matches your `500` and `600` naming convention) and **301-redirect** `fx-drs-classic-synthetic-700mm` to it. |
| **4. DonnyFL Nova Vista Leviathan Adapter** | 1. `donny-fl-silencer-adapter-for-nova-vista-leviathan` (Line 81)<br>2. `donny-fl-silencer-adapter-for-nova-vista-leviathan` (Line 82) | Check Wix Products for duplicate SKUs and ensure only one canonical product is active. |
| **5. Huma-Air Extended Female Foster Coupler** | 1. `huma-air-extended-female-foster-quick-connect`<br>2. `huma-air-extended-female-foster-quick-connect-generic`<br>3. `huma-air-extended-female-foster-quick-connect-generic-1` | **3 URLs for the same fitting!** If `-generic` and `-generic-1` are the same product, 301-redirect `-generic-1` to `-generic`, and clearly title the genuine Huma-Air vs Generic Stainless version. |
| **6. Vector Optics Minotaur 12-60x60 Gen II** | 1. `vector-optics-minotaur-12-60x60-genii-mfl-sfp-riflescope`<br>2. `minotaur-12-60x60-genii-mfl-sfp-riflescope`<br>3. `minotaur-12-60x60-genii-sfp` | **3 URLs for the same scope!** Keep `vector-optics-minotaur-12-60x60-genii-mfl-sfp-riflescope` (most descriptive, includes brand name) and **301-redirect** the other two to it (or use Wix product options for reticle choices). |
| **7. Vector Optics Tauron 5-30x56 Gen II FFP** | 1. `tauron-5-30x56-genii-ffp-rifle-scope-scff-66`<br>2. `tauron-5-30x56-genii-rifle-scope` | Merge into `tauron-5-30x56-genii-ffp-rifle-scope-scff-66` (and add **"Vector Optics"** to the front of the Product Title!). |
| **8. H&N Precision Slug .22 33gr (.217)** | 1. `hn-precision-slug-22-cal-33-gr-150-count`<br>2. `h-n-precision-slug-22-caliber-33gr-217` | If both are the same `.217` `33gr` 150-count tin, merge into `h-n-precision-slug-22-caliber-33gr-217` and **301-redirect** the duplicate. |
| **9. JSB Exact Jumbo Heavy 5.5mm 18.13gr** | 1. `jsb-exact-jumbo-heavy-5-5-18-13gr`<br>2. `jsb-exact-jumbo-heavy-5-5mm-18-13gr-250pc` | Differentiate the titles clearly: **"...500 Tin"** vs **"...250 Tin"**, or combine as a Tin Size dropdown on one powerhouse URL! |

---

## 4. Urgent Fix #4: Fix 4 Concatenated One-Word Product Slugs

These 4 rifles have concatenated one-word slugs with no hyphens, making it harder for Google's URL tokenizer to parse the brand and model name:

| Current Concatenated Slug | Recommended Hyphenated Slug (Keep Wix Auto-301 Ticked!) | Recommended Product Title |
| :--- | :--- | :--- |
| `/product-page/airarmsev2` | `/product-page/air-arms-ev2-field-target-air-rifle` | `Air Arms EV2 MKIV 4.5mm (.177) Field Target PCP Air Rifle` |
| `/product-page/fxcrownmk2` | `/product-page/fx-crown-mkii-synthetic-air-rifle` | `FX Crown MKII Synthetic 5.5mm (.22) PCP Air Rifle` |
| `/product-page/fxdreamline` | `/product-page/fx-dreamline-classic-pcp-air-rifle` | `FX Dreamline Classic 5.5mm (.22) Modular PCP Air Rifle` |
| `/product-page/ravellorx5` | `/product-page/beretta-ravello-rx5-air-rifle` | `Ravello RX5 Break-Barrel Spring Air Rifle` |

---

## 5. How to Change a Product URL Slug Safely in Wix (Zero 404 Errors)

Whenever you change a product URL slug in Wix Stores:
1. Go to **Store Products** $\rightarrow$ **Products** $\rightarrow$ Click the product.
2. Scroll down the right-hand column to **Marketing & SEO** $\rightarrow$ Click **Edit SEO Settings**.
3. Under **URL Slug**, enter the new clean slug.
4. **Ensure the checkbox *"Create a redirect for this URL"* (`301 redirect from old URL to new URL`) is TICKED.**
5. Click **Save**. Wix automatically creates the permanent 301 redirect in your **URL Redirect Manager**!
