# Badger TrueScore Web — Optical Target Scoring, Club Rankings & Loyalty Suite

Native web replacement and upgrade for legacy desktop `TrueScore V1.83` (`C:\TrueScore`) and `ExactGroup 300`, built directly for **`https://www.badgerairsport.co.za`** (`siteId`: `ab8fa786-e2b3-4f4e-bf8b-a5fcfdf56355`) at **Northcliff Country Club** (`1 Fir Drive, Northcliff, Randburg, 2115` — 50m Outdoor Air Rifle Range).

---

## Live Wix Resources Already Provisioned

| Resource | ID / Name | Notes |
| --- | --- | --- |
| **Media Manager Folder** | `63fda076e60543fd8bfc2ff4735fa3ba` | `TrueScore Target Cards` (~150 KB WebP target scans) |
| **CMS: Shooters** | `TrueScoreShooters` | **70 deduplicated shooters (`#1001–#1070`)**, **40 auto-linked** to live Wix Members |
| **CMS: Shoots** | `TrueScoreShoots` | **18 official 2025–2026 Club Shoots** migrated |
| **CMS: Stage Cards** | `TrueScoreCards` | **857 scored stage cards** migrated & verified |
| **CMS: Registrations** | `TrueScoreRegistrations` | Online bookings, Wix Event guest sync, single-relay 11-Bench draw & per-class rifle rigs |
| **CMS: Season Config** | `TrueScoreSeasonConfig` | Seeded for `2025`, `2026`, `2027` (`Best N` counts, auto-January rollover & Loyalty point rules) |
| **CMS: Practice & Chrony Logs** | `TrueScorePracticeLogs` | Shooter phone-scanned 25m practice targets, FX Chrony velocity strings (`Avg`, `ES`, `SD`, `FPE`, `Joules`), Rifle Locker pairing & Northcliff air density (`kg/m³`) |
| **Loyalty App ID** | `553c79f3-5625-4f38-b14b-ef7c0d1e87df` | `Badger Marksman Rewards` (`wix-loyalty.v2` idempotent `earnPoints`) |

---

## Directory Contents

- **`WIX_TRUESCORE_SETUP_HUB.html`** — Open in any browser for **1-Click Copy buttons** (Backend + `http-functions.js` + 3 HTML Widgets + 3 Page Code snippets) and an **interactive 4-tab local simulator** (including the standalone Mobile PWA).
- **`Build-TrueScoreHub.ps1`** — Rebuilds `WIX_TRUESCORE_SETUP_HUB.html` whenever any widget, PWA, or backend file is updated.
- **`velo-backend/truescore.web.js`** — Wix Velo backend web module (`backend/truescore.web.js`). Uses 100% built-in Velo packages (zero `npm` dependencies) and enforces `assertAdmin()` on all official club scoring endpoints while allowing members to save personal `TrueScorePracticeLogs` entries.
- **`velo-backend/http-functions-truescore.js`** — Optional Wix REST HTTP endpoints (`/_functions/truescoreRankings`, `/_functions/truescoreShooterSync`, `/_functions/truescorePracticeLog`) enabling the standalone installable Mobile PWA to sync directly with Wix CMS.
- **`velo-backend/page-code-snippets.js`** — Copy-paste Velo Page Code bridges for `/rankings`, `/shooter-profile`, and `/truescore-admin`.
- **`pwa/` (`index.html`, `manifest.webmanifest`, `sw.js`, `icons/`)** — Standalone installable **Badger TrueScore Mobile PWA**:
  - **Phone Camera A4 25m Target Scanner** calibrated to the exact vector geometry of `Airrifle.co.za Informal Benchrest: 25m Target` (`297mm × 210mm` A4, `5 × 5` grid `207.91mm × 199.91mm`, `42mm × 40mm` pitch) using 8×8 Gaussian projective homography flattening + per-bull `11–15mm` black-annulus self-calibration + universal `.22` (`2.75mm` radius) plug scoring and 1-tap zoomed loupe override.
  - **FX Chrony Shot-String Lab** supporting **FX Radar `.csv` Share-Sheet import** (iPhone, Android & Desktop), **Web Bluetooth (`navigator.bluetooth` BLE)** live capture on Android/Desktop Chrome, and paste — calculating `Avg fps` (`m/s`), `ES`, `SD`, `FPE` (`Joules`), Sub-12 / Sub-20 class legality, and SA Firearm Control Act 60 (`<5.6mm` exempt; `8 Joules` on `5.6mm+`) threshold checks.
  - **300 DPI Official Badger Air Sport 25m A4 Target Generator** (`3508 × 2480 px`, `1:1` `297mm × 210mm` print & PNG download with 4 corner fiducial L-markers).
  - **Auto-Updating Service Worker (`sw.js`)** + GitHub Pages CI/CD (`.github/workflows/deploy-truescore-pwa.yml`) so every `git push` to `main` updates both the mobile app and Wix `Website Address (URL)` embeds automatically with zero manual Wix Editor intervention.
- **`1-admin-scoring-and-range-console.html`** — Wynand's hidden Admin console (`/truescore-admin` · `#htmlTrueScoreAdmin`):
  - Shoot creation (`OPEN` Month-End vs `SUB12_SUB20` Match Day), **Northcliff 50m Ballistic Weather Fetcher** (Open-Meteo live forecast & historical archive at `-26.135847, 27.9647731` + Kestrel override calculating Humid Air Density `kg/m³`, Relative Air Density `%`, Density Altitude `m`, Wind Drift Rating, and 50m Scope Mirage), and 1-click **Wix Events Guest Sync**.
  - **Single-Relay Northcliff 11-Bench Randomiser** with **Left-Handed Priority on Lanes `1` and `11`**, bench locking, and printable Range Bench Sheet (with match-day weather printed in header).
  - **NIIMBOT S3 Code-39 `.xlsx` Exporter** (`Column A: Shooter Number`, `Column B: Shooter` — pure JS OpenXML `.xlsx` matching `Dec Shooters.xlsx`).
  - **300 DPI `.22` (`5.5mm` = `2.75mm` radius) 25-Bull Optical Scanner** for `25m` (`EST_25_300` outward 10X wipeout + inward rings) and `50m` (`EST_50_300` inward 10X + rings) with Code-39 barcode auto-read, zoom pan, and 1-click `.22` plug placement override.
  - **Upgraded `ExactGroup 300` 5-Shot Grouping Scanner** (`TL`, `TR`, `BL`, `BR`) with `< 5 shots` suspected anomaly detector, automatic smallest valid 5-shot bull selection, 1-click bull override, and draggable outer-span calipers.
  - **Badger Marksman Rewards Preview & Idempotent Publish** (`+15 pts` Shoot Complete, `+50/+30/+20 pts` Class Podium, `+20 pts` Personal Best, `+100 pts` Perfect `250` Card).
- **`2-public-season-leaderboards.html`** — Public club rankings (`/rankings` · `#htmlTrueScoreLeaderboards`) across **Open (`Best 8`)**, **Sub-12 FPE (`Best 4`)**, **Sub-20 FPE (`Best 4`)**, **5-Shot Grouping Consistency (`Best 6` lowest avg CTC `mm`)**, and **Single Shoot Breakdowns** (with match-day Northcliff weather telemetry bar and Non-Competing Guest separation).
- **`3-member-shooter-and-loyalty-hub.html`** — Single Sign-On Wix Members Area page (`/shooter-profile` · `#htmlShooterHub`) combining **Badger Marksman Rewards** balance & milestones, `#1001+` Shooter ID auto-link/claim, **Multi-Rifle Locker** (separate `Sub-12`, `Sub-20`, and `Open / Unlimited` setups with per-class rig selection), Left-Handed bench priority, single-relay slot booking + live bench assignment, personal target scan archive, and **Tab 4: Phone 25m Target Scanner & FX Chrony Tuning Lab** (plus 1-click printable Official Badger A4 Target).

---

## Rebuilding the Setup Hub After Edits

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File "c:\Users\wynan\Downloads\Gemini Projects\BAS\truescore\Build-TrueScoreHub.ps1"
```
