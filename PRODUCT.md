# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

South African PCP air rifle shooters, benchrest competitors, field target (FT/HFT) shooters, pest-control / hunting shooters, and prospective buyers researching airgun ballistics, equipment compatibility, and South African firearm licensing rules—primarily browsing on mobile (~74% mobile traffic) across Gauteng and nationwide in South Africa.

## Product Purpose

Badger Air Sport (`https://www.badgerairsport.co.za`) is an enthusiast-owned precision PCP air rifle retail store, gunsmith tuning workshop, 300-bar filling station, and 50m outdoor shooting range in Randburg, Johannesburg. This repository powers Badger Air Sport's interactive ballistic calculators, equipment configurators, SEO landing pages, pillar guides, and catalogue tools—helping shooters solve real technical problems (muzzle energy & legal compliance, scuba cylinder fill counts, slug twist stability, scope ring & magazine clearance, wind drift, and rig selection) and connect directly to in-stock gear, workshop services, or WhatsApp advice.

## Positioning

Unlike generic international ballistic calculators or local box-mover storefronts with thin product pages, Badger Air Sport combines South African-specific legal and environmental physics—Firearms Control Act (Act 60 of 2000) `5.5mm` / `8-Joule` (`5.90 FPE`) thresholds and Gauteng Highveld (`~1,700m` elevation) vs coastal air density—with workshop-tested tuning benchmarks and direct links to live Randburg inventory, 300-bar cylinder fills, regulator tuning, and a physical 50m range.

## Operating Context

- **Physical Venue & Range:** Northcliff Country Club, `1 Fir Drive, Northcliff, Randburg, 2115`, Gauteng, South Africa (`-26.135847, 27.9647731`), featuring a **50m outdoor shooting range**, gunsmith workshop, and moisture-filtered 300-bar filling station, plus insured nationwide courier delivery across South Africa.
- **Direct Contact & Commerce:** Online checkout on Wix (`https://www.badgerairsport.co.za`) and direct WhatsApp consultation (`081 605 0700` / `+27 81 605 0700`, `sales@badgerairsport.co.za`).
- **Real-World Usage Scene:** Shooters use these calculators both at home while comparing rifles, optics, cylinders, pellets, and slugs, and outdoors on the shooting bench next to Doppler chronographs (e.g. FX Pocket Chronograph V2) and 300-bar carbon cylinders on mobile phones.

## Capabilities and Constraints

- **Deployment & Embed Architecture:** Calculators ship as standalone, zero-build, single-file HTML/CSS/JS documents pasted into **Wix Embed HTML** iframes (and bundled into `calculators/WIX_ONE_CLICK_COPY_HUB.html` for one-click clipboard publishing).
- **Wix WAF Compatibility:** Wix Editor's backend WAF rejects raw `<svg>` tags and `data:image/svg+xml` data URIs in HTML Embed payloads with `403 Forbidden`. All embedded widgets must use pure CSS geometric icons/chevrons and clean DOM updates without inline SVG markup or SVG data URIs.
- **Iframe Sizing & Navigation:** Widgets must fit cleanly down to `320px` mobile iframe widths without horizontal overflow, use `transparent` `body` backgrounds so rounded corners blend cleanly on Wix pages, post resize heights via `window.parent.postMessage({ type: 'bas-resize', height }, '*')`, and open store links via `target="_top"` onto verified `200 OK` `https://www.badgerairsport.co.za` URLs.
- **South African Legal & Ballistic Accuracy:**
  - Under the SA Firearms Control Act (Act 60 of 2000), airguns strictly **under `5.5mm`** (`.177` / `4.5mm` and `.20` / `5.0mm`) are licence-exempt at any muzzle energy; airguns of **`5.5mm` (`.22`) calibre or larger** require a SAPS firearm licence once muzzle energy exceeds **`8 Joules` (`5.90 FPE`)**.
  - Ballistic stability and drift tools account for South African altitude differences between Gauteng Highveld (`~1,700m` ASL) and coastal sea level.

## Brand Commitments

- **Canonical Business Identity:** `Badger Air Sport` (Reg. `2022/892219/07`), Northcliff Country Club, Randburg—never reference outdated `Centurion` or `100m range` copy for Badger Air Sport's own venue (note: shooters may still calculate 100m benchrest ballistics as a shooting distance, distinct from Badger's 50m on-site range).
- **Core Stocked & House Brands:** FX Airguns, Daystate, Weihrauch, Air Arms, AirMaks Arms, RTI Arms, Kral Arms, Air Venturi Avenge-X, Arken Optics, Element Optics, Hawke, Sightron, Delta, DNT, Vector Optics, Huma-Air, DonnyFL, Saber Tactical, Accu-Tac, Ginklas, JSB, H&N, JTS, AirMarksman, Delta Force, and house slug brand **Forge & Field**.
- **Voice:** Knowledgeable, practical South African airgun specialist and workshop tuner—direct, technically exact (grains, grams, FPS, m/s, FPE, Joules, Bar, MOA/MIL), and free of marketing fluff.

## Evidence on Hand

- **Interactive Calculators (`calculators/`):**
  - `1-muzzle-energy-fca-calculator.html` (Muzzle Energy FPE/Joules, Reverse FPS Solver, Chronograph ES/SD & SA FCA Checker)
  - `2-pcp-scuba-refill-calculator.html` (300-Bar PCP Scuba Cylinder Refill Cascade Calculator)
  - `3-pellet-slug-twist-matcher.html` (Pellet & Slug Twist-Rate Stability Matcher: Highveld vs Coast)
  - `4-scope-mount-and-rig-configurator.html` (Scope Ring Height, Magazine Clearance & Bore Height Calculator)
  - `5-benchrest-wind-drift-simulator.html` (Benchrest Wind-Drift Simulator)
  - `6-pcp-rifle-whatsapp-finder-quiz.html` (3-Step Mobile PCP Rifle & WhatsApp Spec-Match Finder)
  - `0-badger-airgun-toolkit-all-in-one.html` & `WIX_ONE_CLICK_COPY_HUB.html`
- **SEO, Brand & Catalogue Assets:** `site-foundation/`, `landing-pages/`, `pillar-guides/`, and `supplier-catalogue-engine/` (including `badger-shooting-logo.png`, `badger-shooting-favicon.png`, and verified Wix product/category URLs).
- **Do Not Fabricate:** Customer testimonials, unverified SAPS legal advice beyond statutory Act 60 of 2000 thresholds, or unverified product URLs/prices.

## Product Principles

1. **Instrument Precision First:** Numbers, units, conversions, and statutory thresholds must be immediately scannable, accurate, and trustworthy—never obscured by decorative chrome or misleading empty/zero states.
2. **Mobile & Range-Bench Ready:** With 74% mobile traffic and real use next to chronographs and fill stations, every control must work effortlessly one-handed on a `320px–390px` phone screen without horizontal clipping or iOS input zoom.
3. **Zero-Friction Wix Deployment:** Every calculator must paste straight into Wix Embed HTML without WAF `403 Forbidden` blocks, broken links, or layout gaps.
4. **Canonical Local Truth:** Maintain 100% NAP consistency (`Badger Air Sport`, Northcliff Country Club, Randburg, 50m outdoor range, `081 605 0700`) across every tool and guide.
