# Google Merchant Center → Google Business Profile (GBP) Product Feed Import Guide

Because your Google Business Profile products are managed via **Google Merchant Center (GMC)** rather than manual GBP cards, Google's automated crawlers (`Storebot-Google`) validate every row against the live `Product` JSON-LD schema on `badgerairsport.co.za`.

Specifically, **Google Merchant Center will reject `/category/...` URLs or approximate prices**. Every item must point to a live `/product-page/...` URL with the **exact matching ZAR price, sale price, SKU, and primary image URL** from Wix Stores.

---

## 1. Ready-to-Import Files Created in Your Workspace

1. **[4-google-merchant-center-gbp-products-import.csv](file:///c:/Users/wynan/Downloads/Gemini%20Projects/BAS/site-foundation/4-google-merchant-center-gbp-products-import.csv)** — Standard CSV file formatted with all 15 Google Merchant Center attributes (`id`, `title`, `description`, `link`, `image_link`, `availability`, `price`, `sale_price`, `condition`, `brand`, `identifier_exists`, `mpn`, `google_product_category`, `product_type`, `ships_from_country`).
2. **[4-google-merchant-center-gbp-products-import.tsv](file:///c:/Users/wynan/Downloads/Gemini%20Projects/BAS/site-foundation/4-google-merchant-center-gbp-products-import.tsv)** — Native Tab-Separated Values (`.tsv`) feed that can either be uploaded directly to Google Merchant Center or copied & pasted straight into cell `A1` of any Google Sheet.

---

## 2. How to Import into Google Sheets & Link to Google Merchant Center (2 Minutes)

### Option A: Using Google Sheets in Merchant Center (Recommended)
1. Open [Google Sheets](https://sheets.new) (or open the existing Google Sheet already linked in your Google Merchant Center account under **Products → Feeds / Data sources**).
2. Click **File → Import → Upload** and select **[4-google-merchant-center-gbp-products-import.csv](file:///c:/Users/wynan/Downloads/Gemini%20Projects/BAS/site-foundation/4-google-merchant-center-gbp-products-import.csv)**.
3. Choose **"Replace current sheet"** (or **"Replace spreadsheet"**) and click **Import data**.
4. In **Google Merchant Center**, go to **Products → Data sources** (or **Feeds**), open your Google Sheet data source, and click **Update / Fetch now**.

### Option B: Direct File Upload to Google Merchant Center
1. In **Google Merchant Center**, go to **Products → All products → Add products → Add products from a file**.
2. Upload **[4-google-merchant-center-gbp-products-import.tsv](file:///c:/Users/wynan/Downloads/Gemini%20Projects/BAS/site-foundation/4-google-merchant-center-gbp-products-import.tsv)** or **[4-google-merchant-center-gbp-products-import.csv](file:///c:/Users/wynan/Downloads/Gemini%20Projects/BAS/site-foundation/4-google-merchant-center-gbp-products-import.csv)**.

---

## 3. All 15 Verified Live Products Included in the Sheet

We pulled the exact live prices, SKUs, and Wix static media URLs directly from your Wix Store API so there are **zero price/URL mismatches**:

| # | SKU (`id`) | Product Title (`title`) | Live Price (`price`) | Sale Price (`sale_price`) | Brand | Verified Live `/product-page/` URL |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **1** | `BAD-5158-300` | **300 Bar Air Rifles Cylinder Fills** | `100.00 ZAR` | — | Badger Air Sport | `https://www.badgerairsport.co.za/product-page/300-bar-cylinder-fills` |
| **2** | `BAD-5138-9L` | **9L 300 BAR Carbon Fibre Cylinder** | `5500.00 ZAR` | — | Badger Air Sport | `https://www.badgerairsport.co.za/product-page/9l-carbon-fibre-cylinder` |
| **3** | `BAD-5148-6.8` | **6.8l Carbon Fibre Cylinder with filling station** | `5450.00 ZAR` | — | Badger Air Sport | `https://www.badgerairsport.co.za/product-page/6-8l-carbon-fibre-cylinder-with-filling-station` |
| **4** | `BAD-5094-TUX` | **Tuxing 300bar Compressor** | `12500.00 ZAR` | — | Tuxing | `https://www.badgerairsport.co.za/product-page/tuxing-300bar-compressor` |
| **5** | `50103` | **ELEMENT HELIX GEN 2 6-24x50 FFP** | `8795.00 ZAR` | — | Element Optics | `https://www.badgerairsport.co.za/product-page/helix-gen-2-6-24-50-ffp` |
| **6** | `BAS-TITAN-525` | **ELEMENT TITAN 5-25x56 FFP** | `12595.00 ZAR` | — | Element Optics | `https://www.badgerairsport.co.za/product-page/titan-5-25-56-ffp-4b5cf4` |
| **7** | `BAD-5058-LAB` | **Labradar LX Compact Doppler Radar Ballistic Chronograph** | `11500.00 ZAR` | — | Labradar | `https://www.badgerairsport.co.za/product-page/labradar-lx-doppler-radar-chronograph` |
| **8** | `BAD-5066-FX` | **FX Airguns Pocket Radar Chronograph V2** | `4500.00 ZAR` | — | FX Airguns | `https://www.badgerairsport.co.za/product-page/fx-radar-pocket-chronograph-v2` |
| **9** | `BAS-HN-SLUG27` | **H&N Slug HP II .22 Caliber Air Rifle Pellets 27 Grain .218** | `225.00 ZAR` | — | H&N Sport | `https://www.badgerairsport.co.za/product-page/hn-slug-hp-ii-22-27gr` |
| **10** | `2683_-1637` | **FX Impact M4 Sniper Black 700mm** | `39995.00 ZAR` | `38495.00 ZAR` | FX Airguns | `https://www.badgerairsport.co.za/product-page/fx-impact-m4-black-sniper-airrifle` |
| **11** | `BAD-5037-FX` | **FX Leopard Sniper Bottle Air Rifle** | `38000.00 ZAR` | — | FX Airguns | `https://www.badgerairsport.co.za/product-page/fx-leopard-sniper-bottle-air-rifle` |
| **12** | `BAD-5067-FX` | **FX DRS Classic Synthetic 700 PCP Air Rifle** | `19995.00 ZAR` | — | FX Airguns | `https://www.badgerairsport.co.za/product-page/fx-drs-classic-synthetic-700-airrifle` |
| **13** | `BAD-5112-AVE` | **Avenge-X X1-BT, Tactical Bottle, 5.5mm** | `10300.00 ZAR` | — | Air Venturi | `https://www.badgerairsport.co.za/product-page/avenge-x-x1-bt-tactical-bottle-5-5mm` |
| **14** | `2224_` | **Daystate Alpha Wolf Performance 23" Electronic PCP Air Rifle** | `58900.00 ZAR` | — | Daystate | `https://www.badgerairsport.co.za/product-page/daystate-alpha-wolf-performance-23-air-rifle-c3f45a` |
| **15** | `BAD-5099-WEI` | **Weihrauch HW100 T FAC 5.5mm (.22) PCP Air Rifle & Silencer** | `27995.00 ZAR` | — | Weihrauch | `https://www.badgerairsport.co.za/product-page/weihrauch-hw-100-t-fac-5-5mm-22-silencer` |

---

## 4. Important Google Merchant Center Policy Tip for Airgun Retailers

- **Rows 1–9 (300-Bar Cylinder Fills, 9L & 6.8L Carbon Cylinders, Tuxing 300-Bar Compressor, Element Helix & Titan Riflescopes, Labradar LX & FX Radar Chronographs, Slugs):** These 9 items are 100% policy-safe across **all** Google Merchant Center programs (Free Listings, Local Inventory / GBP Product Showcase, and Paid Shopping Ads).
- **Rows 10–15 (FX Impact M4, FX Leopard, FX DRS, Avenge-X, Daystate Alpha Wolf, Weihrauch HW100):** Google Merchant Center allows air rifles on **Free Listings / Organic Search** in many regions, **but** its automated *Dangerous Products (Weapons)* filter will often flag air rifles for *Paid Shopping Ads* (`excluded_destination: Shopping_ads`).
  - If you see a yellow warning in GMC next to rows 10–15 for *Shopping Ads*, **do not worry**—rows 1–9 will remain 100% green across all destinations, and if you ever want to stop GMC from checking rows 10–15 for paid ads, you can add a column `excluded_destination` with value `Shopping_ads` on rows 10–15 while leaving `Free_listings` and `Free_local_listings` active.
