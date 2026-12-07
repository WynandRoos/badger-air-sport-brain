---
name: Badger Air Sport
description: Precision ballistic calculators and configurators built like a glare-free chronograph bench.
colors:
  badger-brass: "#e59819"
  badger-brass-bright: "#f5ad32"
  range-emerald: "#34d399"
  caution-gold: "#fbbf24"
  highveld-cyan: "#38bdf8"
  whatsapp-signal: "#22c55e"
  anodized-gunmetal: "#171b22"
  recessed-bay: "#11151b"
  bore-black: "#0b0e12"
  elevated-slate: "#1e242e"
  hairline-slate: "#2a313d"
  subtle-seam: "#222833"
  chalk-white: "#f3f5f8"
  machined-silver: "#d5dbe6"
  engraved-slate: "#9ba3b0"
typography:
  display:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Inter, Helvetica, Arial, sans-serif"
    fontSize: "1.85rem"
    fontWeight: 800
    lineHeight: 1.12
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Inter, Helvetica, Arial, sans-serif"
    fontSize: "1.35rem"
    fontWeight: 800
    lineHeight: 1.25
    letterSpacing: "-0.02em"
  title:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Inter, Helvetica, Arial, sans-serif"
    fontSize: "0.95rem"
    fontWeight: 700
    lineHeight: 1.35
  body:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Inter, Helvetica, Arial, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Inter, Helvetica, Arial, sans-serif"
    fontSize: "0.74rem"
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: "0.05em"
  mono:
    fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, 'Liberation Mono', monospace"
    fontSize: "0.9rem"
    fontWeight: 500
    lineHeight: 1.5
rounded:
  xs: "5px"
  sm: "8px"
  md: "10px"
  lg: "12px"
  xl: "16px"
  pill: "999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "14px"
  lg: "18px"
  xl: "24px"
  xxl: "28px"
components:
  button-primary:
    backgroundColor: "{colors.badger-brass}"
    textColor: "{colors.bore-black}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
    padding: "10px 14px"
  button-primary-hover:
    backgroundColor: "{colors.badger-brass-bright}"
    textColor: "{colors.bore-black}"
  button-secondary:
    backgroundColor: "{colors.elevated-slate}"
    textColor: "{colors.chalk-white}"
    rounded: "{rounded.sm}"
    padding: "10px 14px"
  input-field:
    backgroundColor: "{colors.bore-black}"
    textColor: "{colors.chalk-white}"
    rounded: "{rounded.sm}"
    padding: "10px 14px"
  unit-segment-active:
    backgroundColor: "{colors.badger-brass}"
    textColor: "{colors.bore-black}"
    rounded: "{rounded.xs}"
    padding: "7px 12px"
  calibre-pill:
    backgroundColor: "{colors.bore-black}"
    textColor: "{colors.machined-silver}"
    rounded: "{rounded.sm}"
    padding: "9px 6px"
  readout-panel:
    backgroundColor: "{colors.recessed-bay}"
    textColor: "{colors.chalk-white}"
    rounded: "{rounded.lg}"
    padding: "20px"
---

# Design System: Badger Air Sport

## Overview

**Creative North Star: "The Chronograph Bench"**

Badger Air Sport's tools are built like anodized aluminium ballistic instruments on an outdoor shooting bench at Northcliff Country Club: crisp, technical, glare-free, and legible in Highveld sun or desktop research. Every surface prioritizes fast numeric scanning, detented control feedback, and clear statutory or mechanical verdicts.

The grammar pairs cool dark gunmetal surfaces with warm machined brass-amber callouts reserved for active states, primary KPIs, and primary store actions. It rejects military-camo cosplay, neon gamer halos, one-sided accent bars on rounded boxes, and nested cards-within-cards clutter.

**Key Characteristics:**
- Tonal step-down hierarchy (`anodized-gunmetal` → `recessed-bay` → `bore-black`) divided by 1px hairlines.
- Restrained brass-amber accent paired with semantic emerald, gold, cyan, and WhatsApp telemetry states.
- Detented thumb-ready controls (`44px` coarse-pointer targets, `4px`-inset unit toggles, indexed calibre pills).
- Strict `tabular-nums` alignment across every readout, hint, table cell, and input.
- Pure-CSS geometric icons (reticles, chevrons, status marks) for WAF-safe Wix iframe embedding.

## Colors

Neutral cool-slate anodized darks paired with one warm brass-amber brand voice and semantic telemetry hues.

### Primary
- **Badger Brass Amber**: Active tab bar, selected unit segment, lead KPI readout, focus rings, and primary shop CTA.
- **Badger Brass Bright**: Hover lift for primary brass buttons without outer glow halos.

### Secondary
- **Range Clear Emerald**: Licence-exempt status, stable gyroscopic factor (`Sg >= 1.5`), safe scope clearance, and tight regulator spread.
- **Statutory Caution Gold**: SAPS licence threshold alerts, marginal stability, transonic warnings, and regulator creep.
- **Highveld Sky Cyan**: Altitude, atmospheric density, and informational reference notes.
- **WhatsApp Signal Green**: Direct WhatsApp spec-sheet triggers (`081 605 0700`), paired with `bore-black` text for WCAG AA contrast.

### Neutral
- **Anodized Gunmetal**, **Recessed Bay**, & **Bore Black**: Three-step dark chassis, readout panel, and input well surfaces.
- **Elevated Slate**, **Hairline Slate**, & **Subtle Seam**: Secondary buttons, `1px` outer strokes, and internal KPI dividers.
- **Chalk White**, **Machined Silver**, & **Engraved Slate**: Three-tier text hierarchy (`>= 5.2:1` contrast).

### Named Rules
**The Brass Discipline Rule.** Badger Brass Amber appears only on active selections, the lead KPI readout, and the primary CTA—never on decorative backgrounds or prose.

**The Tinted Banner Rule.** Colored diagnostic banners tint their body and meta text toward that banner's hue rather than cool neutral gray.

## Typography

**Display & Body Font:** Native UI Sans (`-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Inter, Helvetica, Arial, sans-serif`)
**Mono Font:** System Monospace (`ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`) for shot-string entry and raw logs.

**Character:** Workhorse UI sans with tight display tracking, bold (`800`) readouts, and `tabular-nums` so live figures never jitter horizontally.

### Hierarchy
- **Display** (`800`, `1.85rem` desktop / `1.45rem` mobile): Lead numeric KPI readouts.
- **Headline** (`800`, `1.35rem` desktop / `1.1rem` mobile): Widget header (`<h2>`, `text-wrap: balance`).
- **Title** (`700`, `0.95rem`): Sub-panel headings (`<h3>`) and input values.
- **Body** (`400`, `0.875rem`, `1.5` line-height): Subtitles and diagnostic copy (`65–70ch` max).
- **Label** (`700`, `0.74rem`, `0.05em` tracking, uppercase): KPI headers, status titles, and badges.

### Named Rules
**The Tabular Telemetry Rule.** Every numeric readout, input, hint, pill, and table cell uses `font-variant-numeric: tabular-nums`.

**The Sequential Heading Rule.** Widgets open at `<h2>` and step sequentially to `<h3>`—never skipping to `<h4>`.

## Layout

Widgets sit in a `960px` max-width frame (`16px` radius desktop, `12px` mobile) with `transparent` `html, body` backgrounds for seamless Wix embedding.

- **Desktop (`> 820px`):** Two-column grid (`1.04fr 0.96fr`, `24px` gap) with inputs left, readout bay right, and top-bordered CTA strip below.
- **Tablet (`561px–820px`):** Single-column stack (`20px` padding and gap).
- **Mobile Iframe (`<= 560px`, down to `320px`):** `0` body padding, `14px` interior padding, `16px` input text (prevents iOS zoom), compact grid tabs, and `flex: 0 0 auto` on stacked flex children.

## Elevation & Depth

Depth relies on **tonal recessed layering** (`anodized-gunmetal` → `recessed-bay` → `bore-black`) and `1px` borders rather than stacked shadows.

### Shadow Vocabulary
- **Desktop Frame Shadow** (`box-shadow: 0 20px 44px rgba(0, 0, 0, 0.48)`): Outer `.bas-widget` above `560px` only; `none` on mobile iframes.

### Named Rules
**The Single-Bay Rule.** Never nest bordered cards inside `.bas-results-panel`; divide KPIs and meters with `1px` seams, using a single tinted box for the diagnostic verdict.

## Shapes

Indexed mechanical radii: `16px` (`12px` mobile) outer chassis, `12px` readout bay, `10px` status banners, `8px` inputs/buttons/pills, `5px` unit-toggle segments (inset `4px`), and `999px` badges/meters. Borders are uniform `1px solid` on all four sides—never one-sided `border-left` stripes on rounded boxes.

## Components

Controls are **tactile and indexed** with `2px solid #e59819` (`2px` offset) `:focus-visible` rings and `44px` coarse-pointer targets.

### Buttons
- **Primary:** `8px` radius, `10px 14px` padding, `badger-brass` fill, `bore-black` text (`700`), `badger-brass-bright` hover, optional CSS chevron arrow.
- **Secondary:** `elevated-slate` fill, `chalk-white` text, `1px solid` `hairline-slate` border; `badger-brass` border/text on hover.

### Chips
- **Style & State:** `8px` radius, `1px solid` `hairline-slate`; active chips/pills switch to `rgba(229, 152, 25, 0.12)` tint and `badger-brass` border.

### Cards / Containers
- **Readout Bay:** `recessed-bay` fill, `1px solid` `hairline-slate`, `12px` radius, `20px` desktop / `14px` mobile padding.

### Inputs / Fields
- **Style & States:** `bore-black` fill, `1px solid` `hairline-slate`, `8px` radius, `badger-brass` caret/focus, pure-CSS chevron wrapper on `<select>`, calm neutral banner on empty/zero input.

### Navigation
- **Tabs:** Equal-width grid on `recessed-bay`, `3px` `badger-brass` active underline, WAI-ARIA arrow navigation, concise mobile labels.

## Do's and Don'ts

### Do:
- **Do** use pure CSS geometric icons and chevrons so widgets pass Wix Editor's WAF without `403 Forbidden` blocks.
- **Do** inset bordered wrappers (`>= 4px` on unit toggles, `>= 8px 12px` inside table/panel wrappers) so text never touches borders.
- **Do** reset `flex-basis` (`flex: 0 0 auto`) when flex rows stack vertically on mobile.
- **Do** pair `#e59819` brass and `#22c55e` WhatsApp fills with dark `#0b0e12` text in rest and `:hover` states.

### Don't:
- **Don't** include `<svg>` tags or `data:image` URIs in Wix HTML Embed files.
- **Don't** use Unicode emojis as UI icons or saturate copy with `—` em-dashes.
- **Don't** put `border-left: 3px/4px solid` side-tabs on rounded boxes.
- **Don't** show pass/fail verdicts when inputs are empty or zero.
