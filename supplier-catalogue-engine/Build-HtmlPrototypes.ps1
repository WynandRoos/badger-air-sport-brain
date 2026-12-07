# =============================================================================
# Generates Live Interactive HTML Catalogue Prototypes (Badger + Sister Site)
# =============================================================================
$ErrorActionPreference = "Stop"

$EngineRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
$OutputDir  = Join-Path $EngineRoot "output-feeds"
$ProtoDir   = Join-Path $EngineRoot "live-prototypes"
New-Item -ItemType Directory -Force -Path $ProtoDir | Out-Null

function Convert-CsvToCompactJson([string]$csvPath) {
    $rows = Import-Csv -Path $csvPath -Encoding UTF8
    $compact = foreach ($r in $rows) {
        [ordered]@{
            r = $r.CatalogRef
            b = $r.Brand
            s = $r.SKU
            t = $r.CleanTitle
            c = $r.Category
            m = [int]$r.MinOrderQty
            p = [int]$r.RetailInclVAT
            u = $r.BrandWebsite
        }
    }
    return ($compact | ConvertTo-Json -Compress -Depth 3)
}

function Build-CatalogueHtml {
    param(
        [string]$OutPath,
        [string]$JsonData,
        [string]$SiteTitle,
        [string]$BadgeText,
        [string]$HeaderSubtitle,
        [string]$AccentHex,
        [string]$AccentHoverHex,
        [string]$AccentRgba,
        [string]$BgPrimary,
        [string]$BgCard,
        [string]$WhatsappIntl,
        [string]$WhatsappDisp,
        [string]$SalesEmail
    )

    $html = @"
<!DOCTYPE html>
<html lang="en-ZA">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>$SiteTitle — Searchable Price List &amp; Instant Stock Enquiry</title>
  <meta name="description" content="Search South African retail prices (Incl. 15% VAT) by brand, model, calibre, or manufacturer SKU. Instant WhatsApp stock check &amp; multi-item quote builder." />
  <style>
    :root {
      --bg-primary: $BgPrimary;
      --bg-card: $BgCard;
      --bg-row-alt: rgba(255, 255, 255, 0.02);
      --bg-input: #0b0e12;
      --border: #2a313d;
      --accent: $AccentHex;
      --accent-hover: $AccentHoverHex;
      --accent-subtle: $AccentRgba;
      --text-main: #f3f5f8;
      --text-muted: #9ba3b0;
      --whatsapp: #25D366;
      --whatsapp-dark: #1da851;
      --warning: #f59e0b;
      --radius: 12px;
      --font: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Inter, Helvetica, Arial, sans-serif;
    }

    * { box-sizing: border-box; margin: 0; padding: 0; }

    body {
      font-family: var(--font);
      background: var(--bg-primary);
      color: var(--text-main);
      line-height: 1.5;
      padding: 16px 16px 110px 16px;
    }

    .cat-shell {
      max-width: 1180px;
      margin: 0 auto;
      background: var(--bg-card);
      border: 1px solid var(--border);
      border-radius: 16px;
      overflow: hidden;
      box-shadow: 0 20px 45px rgba(0, 0, 0, 0.45);
    }

    .cat-header {
      background: linear-gradient(135deg, rgba(255,255,255,0.04) 0%, rgba(0,0,0,0.25) 100%);
      padding: 26px 28px;
      border-bottom: 1px solid var(--border);
      display: flex;
      flex-wrap: wrap;
      gap: 16px;
      justify-content: space-between;
      align-items: center;
    }

    .badge-top {
      display: inline-block;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: var(--accent);
      background: var(--accent-subtle);
      border: 1px solid var(--accent);
      padding: 4px 10px;
      border-radius: 999px;
      margin-bottom: 8px;
    }

    .cat-header h1 {
      font-size: 24px;
      font-weight: 800;
      letter-spacing: -0.02em;
      color: #ffffff;
    }

    .cat-header p {
      color: var(--text-muted);
      font-size: 14px;
      max-width: 720px;
      margin-top: 4px;
    }

    .header-stats {
      display: flex;
      gap: 12px;
      flex-wrap: wrap;
    }

    .stat-box {
      background: var(--bg-input);
      border: 1px solid var(--border);
      border-radius: 10px;
      padding: 10px 16px;
      text-align: right;
    }

    .stat-box .num {
      font-size: 20px;
      font-weight: 800;
      color: var(--accent);
      display: block;
    }

    .stat-box .lbl {
      font-size: 11px;
      color: var(--text-muted);
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }

    /* Controls */
    .controls-bar {
      padding: 20px 28px;
      background: rgba(0, 0, 0, 0.18);
      border-bottom: 1px solid var(--border);
      display: grid;
      grid-template-columns: 1fr 220px 190px;
      gap: 12px;
    }

    @media (max-width: 820px) {
      .controls-bar { grid-template-columns: 1fr; }
    }

    .search-wrap {
      position: relative;
    }

    .search-input, .select-input {
      width: 100%;
      background: var(--bg-input);
      color: var(--text-main);
      border: 1px solid var(--border);
      border-radius: 10px;
      padding: 12px 14px;
      font-size: 14px;
      outline: none;
      transition: border-color 0.15s;
    }

    .search-input { padding-right: 76px; }
    .search-input:focus, .select-input:focus { border-color: var(--accent); }

    .clear-btn {
      position: absolute;
      right: 10px;
      top: 50%;
      transform: translateY(-50%);
      background: #252c37;
      color: var(--text-muted);
      border: none;
      border-radius: 6px;
      padding: 4px 10px;
      font-size: 12px;
      cursor: pointer;
      display: none;
    }
    .clear-btn:hover { color: #fff; }

    /* Category & Brand Pills */
    .filter-strip {
      padding: 14px 28px;
      border-bottom: 1px solid var(--border);
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .pill-row {
      display: flex;
      flex-wrap: wrap;
      gap: 7px;
      align-items: center;
    }

    .pill-label {
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: var(--text-muted);
      margin-right: 4px;
    }

    .pill {
      background: var(--bg-input);
      color: var(--text-muted);
      border: 1px solid var(--border);
      border-radius: 999px;
      padding: 5px 12px;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.15s;
    }

    .pill:hover { border-color: var(--accent); color: #fff; }
    .pill.active {
      background: var(--accent);
      color: #0b0e12;
      border-color: var(--accent);
      font-weight: 700;
    }

    .brand-hub-banner {
      display: none;
      margin: 16px 28px 0 28px;
      padding: 14px 18px;
      background: var(--accent-subtle);
      border: 1px solid var(--accent);
      border-radius: 10px;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 10px;
    }
    .brand-hub-banner strong { color: #fff; font-size: 15px; }
    .brand-hub-banner span { color: var(--text-muted); font-size: 13px; margin-left: 8px; }
    .brand-hub-banner a { color: var(--accent); font-size: 12px; font-weight: 700; text-decoration: none; }
    .brand-hub-banner a:hover { text-decoration: underline; }

    /* Table */
    .results-meta {
      padding: 12px 28px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 13px;
      color: var(--text-muted);
      border-bottom: 1px solid var(--border);
    }

    .table-wrap { width: 100%; overflow-x: auto; }

    table {
      width: 100%;
      border-collapse: collapse;
      text-align: left;
    }

    thead th {
      padding: 12px 16px;
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: var(--text-muted);
      background: rgba(0, 0, 0, 0.25);
      border-bottom: 1px solid var(--border);
    }

    tbody tr {
      border-bottom: 1px solid rgba(42, 49, 61, 0.65);
      transition: background 0.12s;
    }
    tbody tr:nth-child(even) { background: var(--bg-row-alt); }
    tbody tr:hover { background: rgba(255, 255, 255, 0.045); }

    td { padding: 13px 16px; vertical-align: middle; font-size: 14px; }

    .col-brand { width: 155px; }
    .brand-chip {
      display: inline-block;
      font-weight: 700;
      color: #fff;
      font-size: 13px;
      cursor: pointer;
    }
    .brand-chip:hover { color: var(--accent); text-decoration: underline; }

    .sku-code {
      display: block;
      font-family: ui-monospace, SFMono-Regular, Consolas, monospace;
      font-size: 11.5px;
      color: var(--text-muted);
      margin-top: 2px;
    }

    .item-title {
      font-weight: 600;
      color: var(--text-main);
    }

    .item-sub {
      display: flex;
      gap: 8px;
      align-items: center;
      flex-wrap: wrap;
      margin-top: 4px;
    }

    .cat-tag {
      font-size: 11px;
      color: var(--text-muted);
      background: rgba(255, 255, 255, 0.05);
      padding: 2px 8px;
      border-radius: 4px;
    }

    .min-qty-badge {
      font-size: 11px;
      font-weight: 700;
      color: var(--warning);
      background: rgba(245, 158, 11, 0.14);
      border: 1px solid rgba(245, 158, 11, 0.4);
      padding: 1px 7px;
      border-radius: 4px;
    }

    .col-price {
      text-align: right;
      white-space: nowrap;
      width: 150px;
    }

    .price-val {
      font-size: 16px;
      font-weight: 800;
      color: var(--accent);
    }

    .price-vat {
      display: block;
      font-size: 10.5px;
      color: var(--text-muted);
    }

    .col-actions {
      text-align: right;
      white-space: nowrap;
      width: 205px;
    }

    .btn-add {
      background: var(--accent);
      color: #0b0e12;
      border: none;
      border-radius: 8px;
      padding: 8px 12px;
      font-size: 12.5px;
      font-weight: 800;
      cursor: pointer;
      transition: background 0.15s;
    }
    .btn-add:hover { background: var(--accent-hover); }

    .btn-wa-row {
      display: inline-block;
      background: transparent;
      color: var(--whatsapp);
      border: 1px solid rgba(37, 211, 102, 0.45);
      border-radius: 8px;
      padding: 7px 10px;
      font-size: 12px;
      font-weight: 700;
      text-decoration: none;
      margin-left: 6px;
      transition: all 0.15s;
    }
    .btn-wa-row:hover {
      background: var(--whatsapp);
      color: #0b0e12;
    }

    .load-more-wrap {
      padding: 20px;
      text-align: center;
    }
    .btn-load-more {
      background: var(--bg-input);
      color: var(--text-main);
      border: 1px solid var(--border);
      padding: 10px 24px;
      border-radius: 10px;
      font-size: 13px;
      font-weight: 700;
      cursor: pointer;
    }
    .btn-load-more:hover { border-color: var(--accent); color: var(--accent); }

    .disclaimer-footer {
      padding: 18px 28px;
      background: rgba(0, 0, 0, 0.25);
      border-top: 1px solid var(--border);
      font-size: 12px;
      color: var(--text-muted);
      display: flex;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 8px;
    }

    /* Sticky Quote Basket Drawer */
    .quote-bar {
      position: fixed;
      bottom: 16px;
      left: 50%;
      transform: translateX(-50%);
      width: calc(100% - 32px);
      max-width: 980px;
      background: #11161d;
      border: 2px solid var(--accent);
      border-radius: 14px;
      padding: 14px 20px;
      box-shadow: 0 18px 40px rgba(0, 0, 0, 0.75);
      display: none;
      z-index: 999;
    }

    .quote-bar-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 12px;
    }

    .quote-summary {
      font-size: 14px;
      font-weight: 700;
    }
    .quote-summary span { color: var(--accent); font-size: 17px; margin-left: 6px; }

    .quote-actions {
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
    }

    .btn-wa-send {
      background: var(--whatsapp);
      color: #07190e;
      border: none;
      border-radius: 8px;
      padding: 10px 16px;
      font-size: 13px;
      font-weight: 800;
      cursor: pointer;
      text-decoration: none;
    }
    .btn-wa-send:hover { background: var(--whatsapp-dark); color: #fff; }

    .btn-secondary {
      background: #222934;
      color: #fff;
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 9px 13px;
      font-size: 12.5px;
      font-weight: 600;
      cursor: pointer;
      text-decoration: none;
    }

    .quote-items-drawer {
      display: none;
      margin-top: 12px;
      padding-top: 12px;
      border-top: 1px solid var(--border);
      max-height: 220px;
      overflow-y: auto;
    }

    .q-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 6px 0;
      font-size: 13px;
      border-bottom: 1px dashed rgba(255,255,255,0.08);
    }
    .q-qty-btn {
      background: #252d3a;
      color: #fff;
      border: none;
      width: 24px;
      height: 24px;
      border-radius: 5px;
      cursor: pointer;
      font-weight: 700;
    }

    @media (max-width: 700px) {
      thead { display: none; }
      tbody tr { display: block; padding: 12px 16px; }
      td { display: block; padding: 4px 0; text-align: left !important; width: 100% !important; }
      .col-actions { margin-top: 8px; }
    }
  </style>
</head>
<body>
  <div class="cat-shell">
    <header class="cat-header">
      <div>
        <span class="badge-top">$BadgeText</span>
        <h1>$SiteTitle</h1>
        <p>$HeaderSubtitle</p>
      </div>
      <div class="header-stats">
        <div class="stat-box">
          <span class="num" id="statTotalSkus">0</span>
          <span class="lbl">Available SKUs</span>
        </div>
        <div class="stat-box">
          <span class="num" id="statTotalBrands">0</span>
          <span class="lbl">Brands Indexed</span>
        </div>
      </div>
    </header>

    <section class="controls-bar">
      <div class="search-wrap">
        <input type="text" id="searchInput" class="search-input" placeholder="Search by Brand, Product Name, Calibre/Thread (e.g. 1/2x20, 5.5mm) or SKU..." autocomplete="off" />
        <button type="button" id="clearSearchBtn" class="clear-btn">Clear</button>
      </div>
      <select id="brandSelect" class="select-input">
        <option value="">All Brands</option>
      </select>
      <select id="sortSelect" class="select-input">
        <option value="brand">Sort: Brand (A–Z)</option>
        <option value="price-asc">Price: Low to High</option>
        <option value="price-desc">Price: High to Low</option>
      </select>
    </section>

    <section class="filter-strip">
      <div class="pill-row" id="categoryPills"></div>
      <div class="pill-row" id="topBrandPills"></div>
    </section>

    <div class="brand-hub-banner" id="brandBanner">
      <div>
        <strong id="brandBannerTitle"></strong>
        <span id="brandBannerMeta"></span>
      </div>
      <a href="#" id="brandBannerLink" target="_blank" rel="noopener">Official Manufacturer Spec Sheet &rarr;</a>
    </div>

    <div class="results-meta">
      <span id="resultsCountText">Loading catalogue...</span>
      <span>All prices include <strong>15% SA VAT</strong> &bull; Lead Time: <strong>2–5 Working Days</strong></span>
    </div>

    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th class="col-brand">Brand &amp; SKU</th>
            <th>Product Description</th>
            <th class="col-price">Retail (Incl. VAT)</th>
            <th class="col-actions">Stock Check / Quote</th>
          </tr>
        </thead>
        <tbody id="catalogueBody"></tbody>
      </table>
    </div>

    <div class="load-more-wrap" id="loadMoreWrap" style="display:none;">
      <button type="button" class="btn-load-more" id="loadMoreBtn">Show More Products</button>
    </div>

    <footer class="disclaimer-footer">
      <span><strong>Special-Order Terms:</strong> Importer stock &amp; exchange-rate pricing are confirmed prior to invoicing. No payment is taken until availability is verified.</span>
      <span>Direct Desk: <strong>$WhatsappDisp</strong> &bull; <strong>$SalesEmail</strong></span>
    </footer>
  </div>

  <!-- Sticky Multi-Item Quote Basket -->
  <div class="quote-bar" id="quoteBar">
    <div class="quote-bar-top">
      <div class="quote-summary">
        Quote List (<span id="quoteCount" style="font-size:14px;margin:0;">0</span> items):
        <span id="quoteTotal">R0</span> <small style="color:var(--text-muted);font-weight:400;">Incl. VAT</small>
      </div>
      <div class="quote-actions">
        <button type="button" class="btn-secondary" id="toggleDrawerBtn">View / Edit Items</button>
        <a href="#" target="_blank" rel="noopener" class="btn-wa-send" id="sendWhatsappQuoteBtn">Confirm Stock via WhatsApp &rarr;</a>
        <a href="#" class="btn-secondary" id="sendEmailQuoteBtn">Email Quote</a>
      </div>
    </div>
    <div class="quote-items-drawer" id="quoteDrawer"></div>
  </div>

  <script>
    const CATALOGUE = $JsonData;
    const WA_NUMBER = "$WhatsappIntl";
    const SALES_EMAIL = "$SalesEmail";
    const SITE_NAME = "$SiteTitle";

    let activeCategory = "";
    let activeBrand = "";
    let searchQuery = "";
    let sortMode = "brand";
    let visibleLimit = 75;
    const quoteCart = new Map();

    const fmtRand = (n) => "R" + Number(n).toLocaleString("en-ZA");

    // Compute counts
    const catCounts = {};
    const brandCounts = {};
    CATALOGUE.forEach(item => {
      catCounts[item.c] = (catCounts[item.c] || 0) + 1;
      brandCounts[item.b] = (brandCounts[item.b] || 0) + 1;
    });

    document.getElementById("statTotalSkus").textContent = CATALOGUE.length.toLocaleString("en-ZA");
    document.getElementById("statTotalBrands").textContent = Object.keys(brandCounts).length;

    // Populate Brand Dropdown
    const brandSelect = document.getElementById("brandSelect");
    Object.keys(brandCounts).sort((a, b) => a.localeCompare(b)).forEach(b => {
      const opt = document.createElement("option");
      opt.value = b;
      opt.textContent = b + " (" + brandCounts[b] + ")";
      brandSelect.appendChild(opt);
    });

    // Render Category Pills
    function renderPills() {
      const catWrap = document.getElementById("categoryPills");
      catWrap.innerHTML = '<span class="pill-label">Category:</span>';
      const allPill = document.createElement("button");
      allPill.className = "pill" + (activeCategory === "" ? " active" : "");
      allPill.textContent = "All (" + CATALOGUE.length + ")";
      allPill.onclick = () => { activeCategory = ""; visibleLimit = 75; renderPills(); renderTable(); };
      catWrap.appendChild(allPill);

      Object.entries(catCounts).sort((a, b) => b[1] - a[1]).forEach(([cat, cnt]) => {
        const p = document.createElement("button");
        p.className = "pill" + (activeCategory === cat ? " active" : "");
        p.textContent = cat + " (" + cnt + ")";
        p.onclick = () => { activeCategory = (activeCategory === cat ? "" : cat); visibleLimit = 75; renderPills(); renderTable(); };
        catWrap.appendChild(p);
      });

      const brandWrap = document.getElementById("topBrandPills");
      brandWrap.innerHTML = '<span class="pill-label">Popular Brands:</span>';
      Object.entries(brandCounts).sort((a, b) => b[1] - a[1]).slice(0, 12).forEach(([br, cnt]) => {
        const p = document.createElement("button");
        p.className = "pill" + (activeBrand === br ? " active" : "");
        p.textContent = br + " (" + cnt + ")";
        p.onclick = () => {
          activeBrand = (activeBrand === br ? "" : br);
          brandSelect.value = activeBrand;
          visibleLimit = 75;
          renderPills();
          renderTable();
        };
        brandWrap.appendChild(p);
      });
    }

    function getFiltered() {
      const tokens = searchQuery.toLowerCase().trim().split(/\s+/).filter(Boolean);
      let list = CATALOGUE.filter(item => {
        if (activeCategory && item.c !== activeCategory) return false;
        if (activeBrand && item.b !== activeBrand) return false;
        if (tokens.length > 0) {
          const hay = (item.b + " " + item.s + " " + item.t + " " + item.c).toLowerCase();
          for (const tk of tokens) {
            if (!hay.includes(tk)) return false;
          }
        }
        return true;
      });

      if (sortMode === "price-asc") list.sort((a, b) => a.p - b.p);
      else if (sortMode === "price-desc") list.sort((a, b) => b.p - a.p);
      return list;
    }

    function singleItemWaUrl(item) {
      const qtyTxt = item.m > 1 ? item.m + " (Min Order)" : "1";
      const msg = "Hi! Please confirm stock & lead time from your Special-Order Catalogue:\n" +
                  "• " + item.b + " — " + item.t + "\n" +
                  "• Ref: [" + item.r + "] | Qty: " + qtyTxt + "\n" +
                  "• Listed Price: " + fmtRand(item.p) + " Incl. VAT each";
      return "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(msg);
    }

    function renderTable() {
      const filtered = getFiltered();
      const tbody = document.getElementById("catalogueBody");
      tbody.innerHTML = "";

      // Brand Hub Banner
      const banner = document.getElementById("brandBanner");
      if (activeBrand && filtered.length > 0) {
        const prices = filtered.map(x => x.p);
        const minP = Math.min(...prices), maxP = Math.max(...prices);
        document.getElementById("brandBannerTitle").textContent = activeBrand + " Price List South Africa";
        document.getElementById("brandBannerMeta").textContent = filtered.length + " Special-Order SKUs • " + fmtRand(minP) + " to " + fmtRand(maxP) + " Incl. VAT";
        const linkEl = document.getElementById("brandBannerLink");
        const sampleUrl = filtered.find(x => x.u && x.u.startsWith("http"));
        if (sampleUrl) { linkEl.href = sampleUrl.u; linkEl.style.display = "inline-block"; }
        else { linkEl.style.display = "none"; }
        banner.style.display = "flex";
      } else {
        banner.style.display = "none";
      }

      document.getElementById("resultsCountText").textContent =
        "Showing " + Math.min(visibleLimit, filtered.length).toLocaleString("en-ZA") + " of " + filtered.length.toLocaleString("en-ZA") + " matching items";

      const slice = filtered.slice(0, visibleLimit);
      if (slice.length === 0) {
        tbody.innerHTML = '<tr><td colspan="4" style="text-align:center;padding:36px;color:var(--text-muted);">No matching SKUs found. Try clearing a category/brand filter or searching a shorter part number.</td></tr>';
      } else {
        const frag = document.createDocumentFragment();
        slice.forEach(item => {
          const tr = document.createElement("tr");

          const tdBrand = document.createElement("td");
          tdBrand.className = "col-brand";
          const bSpan = document.createElement("span");
          bSpan.className = "brand-chip";
          bSpan.textContent = item.b;
          bSpan.onclick = () => { activeBrand = item.b; brandSelect.value = item.b; visibleLimit = 75; renderPills(); renderTable(); };
          const sSpan = document.createElement("span");
          sSpan.className = "sku-code";
          sSpan.textContent = "SKU: " + item.s;
          tdBrand.appendChild(bSpan);
          tdBrand.appendChild(sSpan);

          const tdDesc = document.createElement("td");
          const titleDiv = document.createElement("div");
          titleDiv.className = "item-title";
          titleDiv.textContent = item.t;
          const subDiv = document.createElement("div");
          subDiv.className = "item-sub";
          const catSpan = document.createElement("span");
          catSpan.className = "cat-tag";
          catSpan.textContent = item.c;
          subDiv.appendChild(catSpan);
          if (item.m > 1) {
            const mq = document.createElement("span");
            mq.className = "min-qty-badge";
            mq.textContent = "Min Order Qty: " + item.m;
            subDiv.appendChild(mq);
          }
          tdDesc.appendChild(titleDiv);
          tdDesc.appendChild(subDiv);

          const tdPrice = document.createElement("td");
          tdPrice.className = "col-price";
          tdPrice.innerHTML = '<span class="price-val">' + fmtRand(item.p) + '</span><span class="price-vat">Incl. 15% VAT</span>';

          const tdAct = document.createElement("td");
          tdAct.className = "col-actions";
          const addBtn = document.createElement("button");
          addBtn.className = "btn-add";
          addBtn.textContent = quoteCart.has(item.r) ? "✓ In Quote" : "+ Add Quote";
          addBtn.onclick = () => addToQuote(item);

          const waLink = document.createElement("a");
          waLink.className = "btn-wa-row";
          waLink.href = singleItemWaUrl(item);
          waLink.target = "_blank";
          waLink.rel = "noopener";
          waLink.textContent = "WhatsApp";

          tdAct.appendChild(addBtn);
          tdAct.appendChild(waLink);

          tr.appendChild(tdBrand);
          tr.appendChild(tdDesc);
          tr.appendChild(tdPrice);
          tr.appendChild(tdAct);
          frag.appendChild(tr);
        });
        tbody.appendChild(frag);
      }

      const lmWrap = document.getElementById("loadMoreWrap");
      if (filtered.length > visibleLimit) {
        lmWrap.style.display = "block";
        document.getElementById("loadMoreBtn").textContent = "Show Next 75 Products (" + (filtered.length - visibleLimit) + " remaining)";
      } else {
        lmWrap.style.display = "none";
      }

      notifyParentHeight();
    }

    function addToQuote(item) {
      if (quoteCart.has(item.r)) {
        const entry = quoteCart.get(item.r);
        entry.qty += 1;
      } else {
        quoteCart.set(item.r, { item, qty: Math.max(1, item.m) });
      }
      updateQuoteBar();
      renderTable();
    }

    function changeQty(ref, delta) {
      if (!quoteCart.has(ref)) return;
      const entry = quoteCart.get(ref);
      const minQ = Math.max(1, entry.item.m);
      entry.qty += delta;
      if (entry.qty < minQ) quoteCart.delete(ref);
      updateQuoteBar();
      renderTable();
    }

    function updateQuoteBar() {
      const bar = document.getElementById("quoteBar");
      if (quoteCart.size === 0) {
        bar.style.display = "none";
        return;
      }
      bar.style.display = "block";
      let totalItems = 0, totalRand = 0;
      const lines = [];
      const drawer = document.getElementById("quoteDrawer");
      drawer.innerHTML = "";

      quoteCart.forEach(({ item, qty }, ref) => {
        totalItems += qty;
        const sub = item.p * qty;
        totalRand += sub;
        lines.push("• " + qty + "x [" + item.r + "] " + item.b + " - " + item.t + " @ " + fmtRand(item.p) + " = " + fmtRand(sub));

        const row = document.createElement("div");
        row.className = "q-item";
        row.innerHTML = '<div><strong>' + item.b + '</strong> — ' + item.t + ' <small style="color:var(--text-muted);">[' + item.r + ']</small></div>';
        const ctrl = document.createElement("div");
        ctrl.style.display = "flex";
        ctrl.style.alignItems = "center";
        ctrl.style.gap = "8px";

        const minus = document.createElement("button");
        minus.className = "q-qty-btn";
        minus.textContent = "−";
        minus.onclick = () => changeQty(ref, -1);

        const qSpan = document.createElement("span");
        qSpan.textContent = qty + " × " + fmtRand(item.p);

        const plus = document.createElement("button");
        plus.className = "q-qty-btn";
        plus.textContent = "+";
        plus.onclick = () => changeQty(ref, 1);

        ctrl.appendChild(minus);
        ctrl.appendChild(qSpan);
        ctrl.appendChild(plus);
        row.appendChild(ctrl);
        drawer.appendChild(row);
      });

      document.getElementById("quoteCount").textContent = totalItems;
      document.getElementById("quoteTotal").textContent = fmtRand(totalRand);

      const fullMsg = "Hi! Please check supplier stock & send a formal quote for these Special-Order items:\n\n" +
                      lines.join("\n") + "\n\nEstimated Total (Incl. 15% VAT): " + fmtRand(totalRand);
      document.getElementById("sendWhatsappQuoteBtn").href = "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(fullMsg);
      document.getElementById("sendEmailQuoteBtn").href = "mailto:" + SALES_EMAIL + "?subject=" + encodeURIComponent("Special-Order Quote Request (" + totalItems + " items)") + "&body=" + encodeURIComponent(fullMsg);
    }

    // Event Listeners
    const sInput = document.getElementById("searchInput");
    const cBtn = document.getElementById("clearSearchBtn");
    sInput.addEventListener("input", (e) => {
      searchQuery = e.target.value;
      cBtn.style.display = searchQuery ? "block" : "none";
      visibleLimit = 75;
      renderTable();
    });
    cBtn.addEventListener("click", () => {
      searchQuery = "";
      sInput.value = "";
      cBtn.style.display = "none";
      visibleLimit = 75;
      renderTable();
    });
    brandSelect.addEventListener("change", (e) => {
      activeBrand = e.target.value;
      visibleLimit = 75;
      renderPills();
      renderTable();
    });
    document.getElementById("sortSelect").addEventListener("change", (e) => {
      sortMode = e.target.value;
      renderTable();
    });
    document.getElementById("loadMoreBtn").addEventListener("click", () => {
      visibleLimit += 75;
      renderTable();
    });
    document.getElementById("toggleDrawerBtn").addEventListener("click", () => {
      const d = document.getElementById("quoteDrawer");
      d.style.display = d.style.display === "block" ? "none" : "block";
    });

    function notifyParentHeight() {
      if (window.parent && window.parent !== window) {
        window.parent.postMessage({ type: "bas-catalogue-resize", height: document.body.scrollHeight }, "*");
      }
    }

    // Support URL hash / query pre-filtering e.g. ?brand=Nightforce or ?q=HW100
    const params = new URLSearchParams(window.location.search);
    if (params.get("brand")) {
      const match = Object.keys(brandCounts).find(b => b.toLowerCase() === params.get("brand").toLowerCase());
      if (match) { activeBrand = match; brandSelect.value = match; }
    }
    if (params.get("q")) {
      searchQuery = params.get("q");
      sInput.value = searchQuery;
      cBtn.style.display = "block";
    }

    renderPills();
    renderTable();
  </script>
</body>
</html>
"@
    Set-Content -Path $OutPath -Value $html -Encoding UTF8
}

$BadgerCsv = Join-Path $OutputDir "1-badger-air-sport-special-orders.csv"
$SisterCsv = Join-Path $OutputDir "2-sister-site-full-unregulated-catalogue.csv"

Write-Host "Building Badger Air Sport Special-Order HTML Prototype..." -ForegroundColor Cyan
$BadgerJson = Convert-CsvToCompactJson $BadgerCsv
Build-CatalogueHtml `
    -OutPath (Join-Path $ProtoDir "1-badger-special-order-catalogue.html") `
    -JsonData $BadgerJson `
    -SiteTitle "Badger Air Sport — Special-Order & Importer Price List" `
    -BadgeText "Phase 1 • Airguns, Optics, Mounts, Cleaning & Range Gear" `
    -HeaderSubtitle "Looking for a specific Nightforce scope, Bore Tech rod, Aimsport moderator, Warne mount, or Weihrauch / Daystate spare part? Search official South African retail prices (Incl. 15% VAT) below and confirm live importer stock in 1 click." `
    -AccentHex "#e59819" `
    -AccentHoverHex "#f5ad32" `
    -AccentRgba "rgba(229, 152, 25, 0.12)" `
    -BgPrimary "#0f1216" `
    -BgCard "#171b22" `
    -WhatsappIntl "27816050700" `
    -WhatsappDisp "081 605 0700" `
    -SalesEmail "sales@badgerairsport.co.za"

Write-Host "Building Sister Outdoor, Blades & Reloading Site HTML Prototype..." -ForegroundColor Cyan
$SisterJson = Convert-CsvToCompactJson $SisterCsv
Build-CatalogueHtml `
    -OutPath (Join-Path $ProtoDir "2-sister-site-full-catalogue-preview.html") `
    -JsonData $SisterJson `
    -SiteTitle "SA Shooting, Optics, Reloading & Blades — Master Catalogue" `
    -BadgeText "Phase 2 Preview • All Unregulated Outdoor, Knives, Reloading & Optics" `
    -HeaderSubtitle "Standalone R0/month static website concept covering Bucket A + Bucket B: Boker, Puma, Gerber & Deejo knives, Hornady & Nosler projectiles/brass, Frankford Arsenal reloading equipment, GRS & Magpul stocks, optics, and range gear." `
    -AccentHex "#38bdf8" `
    -AccentHoverHex "#7dd3fc" `
    -AccentRgba "rgba(56, 189, 248, 0.12)" `
    -BgPrimary "#0c1117" `
    -BgCard "#131b24" `
    -WhatsappIntl "27816050700" `
    -WhatsappDisp "081 605 0700" `
    -SalesEmail "sales@badgerairsport.co.za"

Write-Host "HTML Prototypes generated successfully!" -ForegroundColor Green
