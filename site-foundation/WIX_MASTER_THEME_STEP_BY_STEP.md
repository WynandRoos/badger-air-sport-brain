# Badger Air Sport — Step-by-Step Wix Editor "Master Theme & Templates" Playbook

**Site:** `https://www.badgerairsport.co.za` ([Open in Wix Editor](https://manage.wix.com/account/site-selector/?actionUrl=https%3A%2F%2Fwww.wix.com%2Feditor%2Fab8fa786-e2b3-4f4e-bf8b-a5fcfdf56355))  
**Design System:** `pbakaus/impeccable` — *"The Chronograph Bench"* (Sampled Badger Crest Palette)

---

## Quick Hex Reference (Keep Beside Wix Editor)

| Token Name | Hex Code | Exact Role Across Wix |
| :--- | :--- | :--- |
| **Obsidian Bore Black** | `#0E1014` | Primary page background, input fields, and **text colour ON orange buttons** |
| **Recessed Bay** | `#13161D` | Top promo strip, footer background, recessed panels |
| **Anodized Gunmetal** | `#181B22` | Alternating section backgrounds, product cards, pricing cards |
| **Elevated Slate** | `#1E222B` | Secondary button fill |
| **Hairline Steel** | `#2A303C` | All `1px` card borders, section dividers, and table lines |
| **Chalk White** | `#F3F5F8` | Primary headings (`H1`–`H3`) and lead prices |
| **Brushed Steel** | `#D5DBE6` | Main body paragraphs and navigation links |
| **Engraved Slate** | `#9BA3B0` | Secondary captions, hints, and muted labels |
| **Badger Logo Ember** | `#F07D26` | **#1 Primary CTA button fill**, active menu underline, focus rings |
| **Badger Ember Bright** | `#FF9442` | Primary button **Hover** fill |
| **Copper Bevel** | `#C06830` | Subtle warm outline border on secondary callouts |
| **Filament Gold** | `#FCD878` | Highlight badge text on dark backgrounds |

---

## Step 1: Update Your Global Color Theme & Advanced Element Defaults (~6 Mins)
*This single panel updates Wix Stores, Pricing Plans, Bookings, Wix Forms, and Themed Buttons site-wide—wiping out the old Neon Lime, Teal, and Plum template colours.*

1. Open your site in the **Wix Editor** and click **Site Design** (`A` / paintbrush icon on the left sidebar).
2. Hover over **Color & Text Theme** → click **Customize** → click **Color theme**.
3. **Set Base Colors (Top Row):**
   - **Base 1 (Darkest / Primary Background):** Paste `#0E1014` (adjust middle shades along the row to `#13161D`, `#181B22`, `#1E222B`, `#2A303C`).
   - **Base 2 (Lightest / Primary Text):** Paste `#F3F5F8` (adjust middle shades to `#D5DBE6` and `#9BA3B0`).
4. **Set Accent Colors (Replace Lime, Teal & Plum):**
   - **Accent 1 (Primary Brand Ember):** Paste `#F07D26` → click **Apply**.
   - **Accent 2 (Hover & Warm Highlight):** Paste `#FF9442` (with `#FCD878` in its light tint) → click **Apply**.
   - **Accent 3 (Copper Bevel):** Paste `#C06830` → click **Apply**.
   - *(If a 4th accent slot is shown, set it to Brushed Steel `#9BA3B0` — do **not** put green, blue, or purple in global accent slots so Wix apps never auto-colour buttons off-brand.)*
5. **Wire Element Defaults in Advanced Settings:**
   - Still inside **Color & Text Theme → Customize**, click **Advanced Settings**:
     - **General:** Set *Primary background* = `#0E1014`, *Secondary background* = `#181B22`, *Lines and dividers* = `#2A303C`.
     - **Text:** Set *Titles* = `#F3F5F8`, *Body / Subtitles* = `#D5DBE6` / `#9BA3B0`, *Links* = `#F07D26`.
     - **Buttons:**
       - **Primary Button (Regular):** Fill = `#F07D26`, Text = **`#0E1014`** *(dark obsidian text gives `7.4:1` AAA sun readability—never white text on orange!)*.
       - **Primary Button (Hover):** Fill = `#FF9442`, Text = **`#0E1014`**.
       - **Secondary Button (Regular):** Fill = `#1E222B`, Border = `#2A303C`, Text = `#F3F5F8`.
       - **Secondary Button (Hover):** Fill = `#1E222B`, Border = `#F07D26`, Text = `#F07D26`.

---

## Step 2: Update Your Global Text Theme & Page Background (~4 Mins)

1. Click **Site Design** → **Color & Text Theme → Customize → Text theme**.
2. Set **Heading Font** = **Inter** and **Paragraph Font** = **Inter**.
3. Fine-tune the individual styles (click each row → **Edit** → **Apply**):
   - **Heading 1 (`H1`):** `Inter Bold/ExtraBold` · `40px` (`28px` on Mobile) · `#F3F5F8` · Line spacing `1.15` *(strictly 1 `H1` per page)*.
   - **Heading 2 (`H2`):** `Inter Bold` · `28px` (`22px` on Mobile) · `#F3F5F8` · Line spacing `1.25`.
   - **Heading 3 (`H3`):** `Inter Bold` · `20px` (`18px` on Mobile) · `#F3F5F8` · Line spacing `1.30`.
   - **Paragraph 1:** `Inter Regular` · `16px` · `#D5DBE6` · Line spacing `1.55`.
   - **Paragraph 2:** `Inter Regular` · `14px` · `#9BA3B0` · Line spacing `1.50`.
4. Go back one level in **Site Design** → click **Page Background**:
   - Choose solid **Color** `#0E1014`.
   - Click **Apply to Other Pages** → check **All Pages** so no page flashes white behind dark sections or embedded calculators.

---

## Step 3: Fix Your Master Header & Global Footer Once (~5 Mins)
*In Classic Wix Editor, the Header and Footer are already global across all 538+ URLs.*

1. **Top Promo Strip (Fix Global `H2` Bug):**
   - Click `"BUY NOW, PAY LATER WITH 0% INTEREST"` at the very top of the header → **Edit Text** → change **Themes** from `Heading 2` to **`Paragraph 2`** (Bold, `#D5DBE6`, with `"0% INTEREST"` or `"0% PAYFLEX"` highlighted in `#F07D26`).
2. **Navigation Menu (Fix Spaced-Out Letters Properly):**
   - Click **Pages & Menu** (3rd icon on the left sidebar) → **Site Menu**.
   - Click `...` → **Rename** on each spaced item so words are typed normally:
     - `S H O P` → `Shop`
     - `P R E - L O V E D` → `Pre-Loved`
     - `S H O O T I N G - R A N G E` → `50m Range`
     - `S E R V I C E & R E P A I R S` → `Service & Tuning`
     - `I M P O R T A N T - T O O L S` → `Calculators`
     - `B E N C H R E S T` → `Benchrest`
     - `E V E N T S` → `Events`
     - `C O N T A C T - U S` → `Contact`
   - Now click the **Menu element** on your header canvas → **Design** (paintbrush icon) → **Customize Design** → **Text** → set **Character Spacing** to `0.08em–0.10em`, Regular text `#D5DBE6`, Hover & Clicked/Active tab `#F07D26`! *(Looks crisp and wide without breaking Google sitelinks or mobile wrapping.)*
3. **Global Footer:**
   - Scroll to the footer (`#13161D` background, `1px` top border `#2A303C`).
   - Confirm your exact Randburg NAP is visible: **`Badger Air Sport • Northcliff Country Club, 1 Fir Drive, Northcliff, Randburg, 2115 • WhatsApp / Tel: 081 605 0700`** + a link to **`https://badgerairsport.club`**.

---

## Step 4: Style Your Master Store Templates Once (~6 Mins)
*Editing the Product Page template once automatically formats all `475` products!*

1. **Master Product Page Template:**
   - Click **Pages & Menu** (left sidebar) → **Store Pages** → **Product Page**.
   - Click the Product Page widget on the canvas → **Settings**:
     - **Display / Plugins tab:** Enable **Product Reviews** (Wix Reviews is already installed—this turns on star ratings across all products).
     - **Design tab:**
       - Page/Section Background: `#0E1014`
       - Product Title: `Inter Bold`, `#F3F5F8`
       - Price: `Inter ExtraBold`, `#F3F5F8` (or `#F07D26` for sale price)
       - **Button ("Add to Cart"):** Background `#F07D26`, Text **`#0E1014`** (Bold), Corner Radius `8px`, Hover Background `#FF9442`.
       - Image Ratio: **Fit** (not Crop!) on a clean `#181B22` or white studio frame so long 700mm PCP rifle barrels and scopes are never chopped off at the muzzle/stock!
2. **Store Category Product Grids (`/category/all-products`):**
   - Under **Store Pages** (or your Category page), click the **Product Gallery** widget → **Settings → Design**:
     - Card background `#181B22`, `1px` border `#2A303C`, `12px` corner radius.
     - Image resize mode: **Fit** (`4:3` landscape ratio works best for rifles & optics).
     - Button style: `#F07D26` fill + `#0E1014` text (`8px` radius).
3. **Turn Off Indexing on Reviews Utility Pages (1 Min):**
   - In **Pages & Menu → Reviews Pages**, click `...` → **SEO Basics** on both `Reviews Collection Page` and `Reviews Thank You Page` → toggle **Let search engines index this page → OFF**.

---

## Step 5: Save 2 Reusable "Master Sections" to *My Designs* (~3 Mins)
*Whenever you build a new landing page or brand hub later, you won't start from scratch:*

1. On your Homepage or `/shootingrange`, style **one clean Hero Section** (`#0E1014` background, `H1` in `#F3F5F8`, `Paragraph 1` subtitle in `#D5DBE6` max `650px` wide, primary `#F07D26` button with `#0E1014` text) → **Right-click the section → Save to My Designs** → name it `Badger Master Hero`.
2. Style **one clean Feature / Content Strip** (`#181B22` Anodized Gunmetal background, `1px` `#2A303C` top & bottom borders, `H2` + `Paragraph 1`) → **Right-click → Save to My Designs** → name it `Badger Gunmetal Section`.
3. Anytime you create a page in the future, click **Add Elements (`+`) → My Designs** and drop them in with zero re-styling.

---

## Step 6: Sync Your Updated Ember Calculators & Final Mobile Check (~5 Mins)

1. Open [WIX_ONE_CLICK_COPY_HUB.html](../calculators/WIX_ONE_CLICK_COPY_HUB.html) in Chrome or Edge—all 6 calculators inside it are now updated to **`#F07D26` Badger Logo Ember** + **`#0E1014` Obsidian**.
2. On `/tools`, `/muzzle-energy-calculator`, `/pcp-refil-calculator`, `/pellet-slug-calculator`, and `/scope-mount-calculator`:
   - Click the HTML Embed box → **Enter Code** → paste the fresh 1-click copied HTML → **Apply**.
   - Delete any empty blank heading text boxes (`<h1>&nbsp;</h1>` on `/scope-mount-calculator`, `<h2>&nbsp;</h2>` on the other 3 calculator pages).
3. On `/shootingrange`, change *"Choose your pricing plan"* from `H1` to `H2` (so only *"The Precision Hub..."* is `H1`), and add a single `H1` to `/badgerevents`.
4. Click **Switch to Mobile** (phone icon on the top Wix bar), quick-scroll `/` and `/tools` (`74%` of your visitors are on mobile!), then click **Publish** in the top-right corner!
