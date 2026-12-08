# Badger Air Sport — Central Brain & Agent Operating Rules (`AGENTS.md`)

This repository (`C:\Users\wynan\Downloads\Gemini Projects\BAS`) is the **single source of truth ("Central Brain")** for **Badger Air Sport (Pty) Ltd**. Every AI agent, subagent, and scheduled workflow operating in this workspace MUST follow these rules unconditionally.

---

## 1. Canonical Business Identity & Physical Moat
- **Business Name:** Badger Air Sport (Pty) Ltd (Reg. `2022/892219/07`)
- **Founder & Head Technician:** Wynand Roos (`wynand@badgerairsport.co.za`, `sales@badgerairsport.co.za`, WhatsApp/Phone: `081 605 0700` / `+27 81 605 0700`)
- **GitHub Account:** `WynandRoos`
- **Physical Shop, Workshop & Range:** Northcliff Country Club, `1 Fir Drive, Northcliff, Randburg, 2115`, Johannesburg, Gauteng, South Africa (`-26.135847, 27.9647731`).
  - **NEVER** use outdated `Midrand`, `Roodepoort`, or `Centurion` addresses as Badger Air Sport's venue (Roodepoort/Sandton/Fourways may only be referenced as nearby feeder suburbs).
  - **On-Site Facility:** **50m outdoor air rifle shooting range** (15 covered lanes, wind flags), moisture-filtered **300-bar filling station**, retail pro shop, and in-house PCP regulator tuning/repair workshop. *(Note: a separate 100m range is a future expansion phase—never describe the current Northcliff range as 100m.)*
- **Web Properties:**
  - **Primary Store & Range Site (Wix Classic Editor):** `https://www.badgerairsport.co.za` (`siteId`: `ab8fa786-e2b3-4f4e-bf8b-a5fcfdf56355`, `CATALOG_V1`, `Invoices V1`, Velo enabled)
  - **Special-Order Catalogue Site (Wix Headless):** `SA Shooting Optics Catalogue` (`siteId`: `08fdd1c3-d1dc-4e26-b298-4a4f3094f90b`)
  - **Club & Safety Portal:** `https://badgerairsport.club`

---

## 2. CRITICAL POLICY RULE: Air Rifles & Paid Ads / Product Catalogues
> **NON-NEGOTIABLE COMPLIANCE GUARDRAIL — READ BEFORE ANY MARKETING, FEED, GBP, GOOGLE ADS, OR SOCIAL TASK**

Google (Merchant Center, Google Shopping, Google Ads) and Social Platforms (Meta/Facebook/Instagram Shops, TikTok, WhatsApp Catalogues) classify **air rifles, pellet guns, air pistols, moderators/silencers, and airgun pellets/slugs** under **Dangerous Products: Weapons, Firearms & Ammunition**.

1. **NEVER load air rifles, pellet guns, silencers/moderators, barrels/receivers, or pellets/slugs into:**
   - Google Merchant Center (`tsv`/`csv`/API product feeds) or Google Shopping catalogues
   - Google Business Profile "Products" showcase if phrased/categorized as guns, rifles, silencers, or ammunition
   - Meta (Facebook/Instagram), TikTok, or WhatsApp Business Product Catalogues
2. **NEVER run paid Google Ads or Meta/Social ad campaigns pointing directly to air rifle or ammunition product pages**, or using ad copy containing restricted weapon triggers (`rifle`, `gun`, `silencer`, `ammo`, `hunting weapon`, `tactical sniper`). Violating this risks permanent ad-account and Merchant Center suspension.
3. **How Badger Air Sport Markets Each Category Safely:**
   - **Air Rifles, Moderators & Slugs (Restricted on Ad Platforms):** Grow strictly via **1st-Party & Organic Channels** — Organic Google SEO, AI Overviews / LLM Citations (`GPTBot`/`ClaudeBot`/`Google-Extended` open), Interactive Ballistic Calculators (`/tools`), YouTube Range Reviews, Wix Email Campaigns to opted-in subscribers, SA Shooting Club/OEM Directories, and direct WhatsApp consultation (`081 605 0700`).
   - **Experiences, Range & Non-Weapon Precision Gear (Paid/Social Candidates):** Paid campaigns and social boosts must promote **compliant recreational/venue experiences and non-weapon accessories** (e.g., *Northcliff Country Club Outdoor Target Sport Experience*, *Club Range Memberships*, *300-Bar Scuba/Carbon Cylinder Fills & Compressors*, *Doppler Chronographs*, *Ginklas Precision Rests*, *Tripods & Range Bags*) landing on policy-compliant pages that do not merchandise restricted weapons—and **always verify platform ad policy before launching**.
   - Activate `.agents/skills/compliant-growth-campaigns/SKILL.md` whenever planning any campaign or feed.

---

## 3. Design System & Frontend Craft (`pbakaus/impeccable`)
All UI, Wix Global Site Design updates, landing pages, and HTML embeds MUST adhere to:
- **[DESIGN.md](./DESIGN.md) ("The Chronograph Bench" — Sampled Badger Logo Palette):**
  - **Surfaces:** Obsidian Bore Black (`#0e1014`), Recessed Bay (`#13161d`), Anodized Gunmetal (`#181b22`), Elevated Slate (`#1e222b`), Hairline Slate (`#2a303c`).
  - **Text & Brushed Steel:** Chalk White (`#f3f5f8`), Machined Silver (`#d5dbe6`), Engraved Slate (`#9ba3b0`).
  - **Primary Brand Accents (Sampled from Badger Crest):** **Badger Logo Ember (`#f07d26`, hover `#ff9442`)** ONLY on active states, primary KPIs, and primary CTAs ("The Ember Discipline Rule"), ALWAYS paired with dark `#0e1014` button text (`7.4:1` AAA contrast). Supported by Copper Bevel (`#c06830`) and Filament Gold (`#fcd878`). Semantic telemetry hues (`#34d399` emerald, `#fbbf24` caution gold, `#38bdf8` Highveld cyan, `#22c55e` WhatsApp green) belong inside diagnostic badges/calculators only—never in Wix's 5 global Site Theme slots.
  - **Bans:** No default Wix rainbow palettes (red/blue/lime/teal/plum), no white text on orange buttons, no neon gamer glow halos on cards, no camo cosplay, no `border-left` stripes on rounded cards, no Unicode emoji icons in UI chrome.
- **[PRODUCT.md](./PRODUCT.md) & Wix Embed Constraints:**
  - **No `<svg>` tags or `data:image/svg+xml` URIs** inside Wix HTML Embed files (triggers Wix WAF `403 Forbidden`). Use pure CSS geometric icons/chevrons.
  - **Mobile-First (`74%` mobile traffic):** Every layout must work cleanly down to `320px` width, `44px` minimum tap targets, `16px` mobile inputs (prevents iOS zoom), and `font-variant-numeric: tabular-nums` on all figures.

---

## 4. Competitive Landscape
Primary South African competitors (see [`knowledge/competitors.md`](./knowledge/competitors.md) and `.agents/skills/competitor-radar/SKILL.md`):
1. **SA Air Rifles (`https://saairrifles.co.za/`)** — Bloemfontein online specialist (~1,014 SKUs, deep slug specs, weak site structure/tag bloat).
2. **Pellet Guns Online (`https://pelletgunsonline.co.za/`)** — Online-only WooCommerce retailer (~1,800 SKUs, 3 basic calculators, blocks AI crawlers `GPTBot`/`ClaudeBot`/`Google-Extended`).
3. **Safari Outdoor (`https://safarioutdoor.co.za/`)** — National firearm/outdoor mega-retailer (huge brand budget & stores, generalist focus—airguns are a side department without dedicated 50m airgun benchrest coaching or specialist PCP slug tuning).

---

## 5. Wix API & Operational Guardrails
1. **Wix Stores Version:** `Badger Air Sport` (`ab8fa786-e2b3-4f4e-bf8b-a5fcfdf56355`) runs **Catalog V1 (`CATALOG_V1`)** and **Invoices V1**. NEVER call `/stores/v3/` or `/invoices/v2/` endpoints on it.
2. **Read Before Write:** Always read full existing Wix SEO tags (`Get Item SEO Tags`) or Wix Form schemas (`Get Form` with `revision`) before updating so existing tags/fields are never wiped.
3. **Human-in-the-Loop Approvals:** Never delete live products/locations, launch paid ad spend, or send mass customer emails without Wynand's explicit confirmation.
4. **South African Legal Thresholds (Act 60 of 2000):** Airguns strictly **under `5.5mm`** (`.177` / `4.5mm` and `.20` / `5.0mm`) are licence-exempt at any muzzle energy. Airguns of **`5.5mm` (`.22`) or larger** require a SAPS firearm licence if muzzle energy exceeds **`8 Joules` (`5.90 FPE`)**. State this accurately and consistently everywhere.
