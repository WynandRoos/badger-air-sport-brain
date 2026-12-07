---
name: competitor-radar
description: Run a structured competitive audit comparing Badger Air Sport against saairrifles.co.za, pelletgunsonline.co.za, and safarioutdoor.co.za across pricing, in-stock flagship SKUs, SEO rankings, content/calculator gaps, and Gauteng range positioning. Use on demand or via /schedule.
---

# Badger Air Sport — Competitor Radar Skill

## Target Competitors
1. **SA Air Rifles:** `https://saairrifles.co.za/`
2. **Pellet Guns Online:** `https://pelletgunsonline.co.za/`
3. **Safari Outdoor (Air Rifles & Optics):** `https://safarioutdoor.co.za/`

## Execution Procedure
1. **Load Baseline:** Read `AGENTS.md` and `knowledge/competitors.md` first.
2. **Parallel Scan (Use `research` Subagents or `search_web` + Semrush if enabled):**
   - **Pricing & Stock Check:** Check current ZAR pricing and stock status on benchmark SKUs:
     - *Flagship PCPs:* FX Impact M4, FX DRS / DRS MKII, FX Leopard, Daystate Alpha Wolf, Weihrauch HW100, Air Venturi Avenge-X, AirMaks KRAiT / Katran, RTI Mora.
     - *Optics & Telemetry:* Element Helix Gen 2 FFP, Element Titan 5-25x56, Arken EP5, FX Pocket Chronograph V2, Labradar LX.
     - *Air Supply & Slugs:* 6.8L / 9L 300-Bar Carbon Cylinders, `.22` (`5.5mm` / `.2175"` / `.218"`) Heavy Boat-Tail & Hollow-Point Slugs.
   - **SEO & Content Movements:** New blog guides, brand landing pages, calculators, bundles, or seasonal promotions launched by any of the three competitors.
   - **Technical & UX Weaknesses:** Out-of-stock flagship models at competitors where Badger has live Randburg stock or Special-Order coverage.
3. **Cross-Check Badger Wix Store (`ab8fa786-e2b3-4f4e-bf8b-a5fcfdf56355`):**
   - Query Badger's live Catalog V1 (`POST https://www.wixapis.com/stores-reader/v1/products/query`) to compare Badger's ZAR price, stock availability, and value-adds (*Free 50m Range Zeroing, Payflex 0%, Chronograph Tune*).
4. **Deliverable (`knowledge/radar-reports/YYYY-MM-DD-radar.md`):**
   - **3 Immediate Commercial Moves** (e.g., where competitors are out of stock, overpriced, or missing a bundle/guide).
   - **Price Parity Alerts** (any benchmark SKU where Badger is >5% out of band without a clear workshop bundle justification).
   - **1 Organic Content / Email Action** compliant with `AGENTS.md` Section 2 (never propose rifle/ammo ad feeds).
