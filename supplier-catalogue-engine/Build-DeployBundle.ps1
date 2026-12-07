# =============================================================================
# BadgerShooting.co.za — AAA Tactical Armoury Static Site + Badger CMS Builder
# =============================================================================
param(
    [string]$SiteOrigin = "https://headless-frhwhvkavdp-wynandroos-140a.wix-site-host.com"
)
$SiteOrigin = $SiteOrigin.TrimEnd('/')
$ErrorActionPreference = "Stop"
Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem

$EngineRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
$OutputDir  = Join-Path $EngineRoot "output-feeds"
$DistDir    = Join-Path $EngineRoot "site-dist"
$ZipPath    = Join-Path $OutputDir  "catalogue-deploy-bundle.zip"

if (Test-Path $DistDir) { Remove-Item -Recurse -Force $DistDir }
New-Item -ItemType Directory -Force -Path (Join-Path $DistDir "assets") | Out-Null
New-Item -ItemType Directory -Force -Path (Join-Path $DistDir "brands") | Out-Null

$BadgerRows = Import-Csv (Join-Path $OutputDir "1-badger-air-sport-special-orders.csv") -Encoding UTF8
$FullRows   = Import-Csv (Join-Path $OutputDir "2-sister-site-full-unregulated-catalogue.csv") -Encoding UTF8

$WaNumber   = "27816050700"
$WaDisplay  = "081 605 0700"
$SalesEmail = "sales@badgerairsport.co.za"
$LogoUrl    = "https://static.wixstatic.com/media/22b6d4_2c5599cec7484ceca7ae6aeea355da72~mv2.png"
$FavUrl     = "https://static.wixstatic.com/media/22b6d4_68909a023e1246f68d959b8a422093e4~mv2.png"

function Escape-Html([string]$s) {
    if ([string]::IsNullOrEmpty($s)) { return "" }
    return $s.Replace('&','&amp;').Replace('<','&lt;').Replace('>','&gt;').Replace('"','&quot;')
}

function Make-SafeId([string]$s) {
    $clean = ($s.ToLower() -replace '[^a-z0-9_-]', '-') -replace '-+', '-' -replace '^-|-$', ''
    if ($clean.Length -gt 48) { $clean = $clean.Substring(0, 48) }
    return $clean
}

# 1. CMS Sync Payload for Badger Air Sport (Bucket A)
$cmsItems = foreach ($r in $BadgerRows) {
    $qtyTxt = if ([int]$r.MinOrderQty -gt 1) { "$($r.MinOrderQty) (Min Order)" } else { "1" }
    $priceFmt = "R" + ([int]$r.RetailInclVAT).ToString("N0", [System.Globalization.CultureInfo]::InvariantCulture).Replace(",", " ")
    $waMsg = "Hi Badger Air Sport! Please confirm stock & lead time:`n- $($r.Brand) - $($r.CleanTitle)`n- Ref: [$($r.CatalogRef)] | Qty: $qtyTxt`n- Listed Price: $priceFmt Incl. VAT"
    $waUrl = "https://wa.me/$WaNumber?text=" + [uri]::EscapeDataString($waMsg)
    $bUrl = if ($r.BrandWebsite -match '^https?://') { $r.BrandWebsite } else { $null }

    $dataObj = [ordered]@{
        title            = $r.CleanTitle
        cleanTitle       = $r.CleanTitle
        catalogRef       = $r.CatalogRef
        supplierCode     = $r.SupplierCode
        brand            = $r.Brand
        brandSlug        = $r.BrandSlug
        sku              = $r.SKU
        category         = $r.Category
        supplierClass    = $r.SupplierClass
        minOrderQty      = [int]$r.MinOrderQty
        retailInclVat    = [int]$r.RetailInclVAT
        priceFormatted   = $priceFmt
        whatsappOrderUrl = $waUrl
    }
    if ($bUrl) { $dataObj["brandWebsite"] = $bUrl }

    [ordered]@{
        id   = Make-SafeId $r.CatalogRef
        data = $dataObj
    }
}

$cmsBrands = $BadgerRows | Group-Object Brand | ForEach-Object {
    $grp = $_.Group
    $minP = ($grp | Measure-Object -Property RetailInclVAT -Minimum).Minimum
    $maxP = ($grp | Measure-Object -Property RetailInclVAT -Maximum).Maximum
    $sampleUrl = ($grp | Where-Object { $_.BrandWebsite -match '^https?://' } | Select-Object -First 1).BrandWebsite
    $bData = [ordered]@{
        title           = $_.Name
        brandSlug       = $grp[0].BrandSlug
        skuCount        = $grp.Count
        minRetailIncl   = [int]$minP
        maxRetailIncl   = [int]$maxP
        priceRangeText  = "R$([int]$minP) – R$([int]$maxP) Incl. VAT"
        primaryCategory = $grp[0].Category
    }
    if ($sampleUrl) { $bData["brandWebsite"] = $sampleUrl }
    [ordered]@{
        id   = Make-SafeId ("brand-" + $grp[0].BrandSlug)
        data = $bData
    }
} | Sort-Object { $_.data.title }

$cmsPayload = [ordered]@{ items = @($cmsItems); brands = @($cmsBrands) }
[System.IO.File]::WriteAllText((Join-Path $DistDir "cms-sync.json"), ($cmsPayload | ConvertTo-Json -Compress -Depth 5), [System.Text.Encoding]::UTF8)

# 2. AAA Tactical Armoury Stylesheet (assets/styles.css)
$css = @'
@import url('https://fonts.googleapis.com/css2?family=Chakra+Petch:wght@600;700&family=Inter:wght@400;500;600;700;800&display=swap');

:root {
  --bg-deep: #07090d;
  --bg-primary: #0b0f16;
  --bg-card: #121822;
  --bg-card-hover: #17202d;
  --bg-input: #080b10;
  --border: #232d3d;
  --border-bright: #36455c;
  --ember: #ff6b00;
  --ember-bright: #ff8c1a;
  --ember-gold: #ffb020;
  --ember-glow: rgba(255, 107, 0, 0.16);
  --ember-border: rgba(255, 120, 20, 0.45);
  --text-main: #f3f6fa;
  --text-muted: #94a3b8;
  --text-dim: #64748b;
  --whatsapp: #25D366;
  --whatsapp-dark: #1da851;
  --warning: #f59e0b;
  --font-display: 'Chakra Petch', system-ui, sans-serif;
  --font-body: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
}

body.embed-badger {
  --ember: #e59819;
  --ember-bright: #f5ad32;
  --ember-glow: rgba(229, 152, 25, 0.14);
  --ember-border: rgba(229, 152, 25, 0.45);
  padding: 12px 12px 100px 12px;
  background: #0f1216;
}

* { box-sizing: border-box; margin: 0; padding: 0; }
html { scroll-behavior: smooth; }

body {
  font-family: var(--font-body);
  background-color: var(--bg-deep);
  background-image:
    radial-gradient(circle at 75% 12%, rgba(255, 107, 0, 0.11) 0%, transparent 42%),
    radial-gradient(circle at 15% 28%, rgba(255, 140, 26, 0.06) 0%, transparent 38%),
    linear-gradient(rgba(255,255,255,0.018) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255,255,255,0.018) 1px, transparent 1px);
  background-size: 100% 100%, 100% 100%, 44px 44px, 44px 44px;
  color: var(--text-main);
  line-height: 1.5;
  padding-bottom: 120px;
}

a { color: var(--ember-bright); text-decoration: none; transition: color 0.15s; }
a:hover { color: var(--ember-gold); }

/* Sticky Tactical Navbar */
.site-nav {
  position: sticky;
  top: 0;
  z-index: 900;
  background: rgba(7, 9, 13, 0.86);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  border-bottom: 1px solid var(--border);
}
.nav-inner {
  max-width: 1280px;
  margin: 0 auto;
  padding: 10px 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}
.nav-brand {
  display: flex;
  align-items: center;
  gap: 12px;
  text-decoration: none;
}
.nav-brand img {
  width: 48px;
  height: 48px;
  object-fit: contain;
  filter: drop-shadow(0 0 8px rgba(255, 107, 0, 0.45));
}
.nav-wordmark {
  display: flex;
  flex-direction: column;
}
.nav-wordmark strong {
  font-family: var(--font-display);
  font-size: 20px;
  font-weight: 700;
  letter-spacing: 0.05em;
  color: #fff;
  line-height: 1.05;
}
.nav-wordmark strong em {
  font-style: normal;
  color: var(--ember);
}
.nav-wordmark span {
  font-size: 10.5px;
  text-transform: uppercase;
  letter-spacing: 0.12em;
  color: var(--text-muted);
}
.nav-links {
  display: flex;
  align-items: center;
  gap: 22px;
}
.nav-links a {
  font-size: 13px;
  font-weight: 600;
  color: var(--text-muted);
  text-decoration: none;
}
.nav-links a:hover { color: #fff; }
.nav-cta-group {
  display: flex;
  align-items: center;
  gap: 10px;
}
.nav-sister-pill {
  font-size: 11.5px;
  font-weight: 600;
  color: var(--text-muted);
  background: rgba(255,255,255,0.04);
  border: 1px solid var(--border);
  padding: 6px 12px;
  border-radius: 999px;
}
.nav-sister-pill:hover { border-color: var(--ember); color: #fff; }
.nav-wa-btn {
  background: linear-gradient(135deg, var(--ember) 0%, #e05200 100%);
  color: #fff !important;
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 13px;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  padding: 8px 16px;
  border-radius: 8px;
  box-shadow: 0 4px 16px rgba(255, 107, 0, 0.35);
}
.nav-wa-btn:hover { transform: translateY(-1px); box-shadow: 0 6px 22px rgba(255, 107, 0, 0.55); }

@media (max-width: 900px) {
  .nav-links, .nav-sister-pill { display: none; }
}

/* Hero Command Section */
.hero-section {
  max-width: 1280px;
  margin: 0 auto;
  padding: 42px 24px 32px 24px;
  display: grid;
  grid-template-columns: 1.25fr 0.75fr;
  gap: 36px;
  align-items: center;
}
@media (max-width: 920px) {
  .hero-section { grid-template-columns: 1fr; text-align: center; padding-top: 24px; }
  .hero-logo-stage { order: -1; }
}
.eyebrow-tag {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-family: var(--font-display);
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--ember-gold);
  background: var(--ember-glow);
  border: 1px solid var(--ember-border);
  padding: 5px 14px;
  border-radius: 999px;
  margin-bottom: 16px;
}
.eyebrow-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--ember);
  box-shadow: 0 0 8px var(--ember);
}
.hero-copy h1 {
  font-family: var(--font-display);
  font-size: clamp(30px, 4.3vw, 52px);
  font-weight: 700;
  line-height: 1.06;
  letter-spacing: -0.01em;
  color: #ffffff;
  text-transform: uppercase;
}
.hero-copy h1 span {
  background: linear-gradient(90deg, var(--ember) 0%, var(--ember-gold) 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}
.hero-copy p {
  margin-top: 16px;
  font-size: 16px;
  color: var(--text-muted);
  max-width: 640px;
}
@media (max-width: 920px) { .hero-copy p { margin-left: auto; margin-right: auto; } }

.hero-metrics {
  margin-top: 26px;
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
}
@media (max-width: 600px) { .hero-metrics { grid-template-columns: repeat(2, 1fr); } }
.metric-tile {
  background: linear-gradient(180deg, rgba(24, 32, 45, 0.85) 0%, rgba(12, 16, 24, 0.9) 100%);
  border: 1px solid var(--border);
  border-top: 2px solid var(--ember);
  border-radius: 10px;
  padding: 12px 14px;
}
.metric-tile strong {
  display: block;
  font-family: var(--font-display);
  font-size: 24px;
  font-weight: 700;
  color: #fff;
  line-height: 1.1;
}
.metric-tile span {
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.07em;
  color: var(--text-muted);
}

.hero-actions {
  margin-top: 24px;
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}
@media (max-width: 920px) { .hero-actions { justify-content: center; } }
.btn-primary-ember {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background: linear-gradient(135deg, var(--ember) 0%, #d94e00 100%);
  color: #fff !important;
  font-family: var(--font-display);
  font-size: 15px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  padding: 13px 24px;
  border-radius: 10px;
  border: 1px solid rgba(255, 180, 80, 0.4);
  box-shadow: 0 10px 28px rgba(255, 107, 0, 0.35);
  cursor: pointer;
}
.btn-primary-ember:hover { transform: translateY(-1px); box-shadow: 0 14px 34px rgba(255, 107, 0, 0.52); }
.btn-ghost-steel {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background: rgba(255,255,255,0.04);
  color: var(--text-main) !important;
  font-family: var(--font-display);
  font-size: 14px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  padding: 13px 20px;
  border-radius: 10px;
  border: 1px solid var(--border-bright);
}
.btn-ghost-steel:hover { border-color: var(--ember); color: var(--ember-gold) !important; }

/* Hero Floating Logo Stage with Reticle Ring */
.hero-logo-stage {
  position: relative;
  display: flex;
  justify-content: center;
  align-items: center;
}
.reticle-backdrop {
  position: absolute;
  width: 370px;
  height: 370px;
  border-radius: 50%;
  border: 1px dashed rgba(255, 120, 20, 0.28);
  box-shadow: inset 0 0 60px rgba(255, 107, 0, 0.14), 0 0 80px rgba(255, 107, 0, 0.16);
  animation: slowSpin 38s linear infinite;
  pointer-events: none;
}
@keyframes slowSpin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
.hero-logo-img {
  position: relative;
  width: min(390px, 86vw);
  height: auto;
  filter: drop-shadow(0 20px 38px rgba(0, 0, 0, 0.85)) drop-shadow(0 0 28px rgba(255, 107, 0, 0.28));
  transition: transform 0.35s ease;
}
.hero-logo-img:hover { transform: scale(1.03); }

/* 3-Step Trust Strip */
.process-strip {
  max-width: 1280px;
  margin: 0 auto 28px auto;
  padding: 0 24px;
}
.process-inner {
  background: linear-gradient(90deg, rgba(18,24,34,0.95) 0%, rgba(24,31,44,0.95) 50%, rgba(18,24,34,0.95) 100%);
  border: 1px solid var(--border);
  border-radius: 14px;
  padding: 16px 22px;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 18px;
}
@media (max-width: 820px) { .process-inner { grid-template-columns: 1fr; } }
.proc-step {
  display: flex;
  align-items: center;
  gap: 12px;
}
.proc-num {
  flex-shrink: 0;
  width: 32px;
  height: 32px;
  border-radius: 8px;
  background: var(--ember-glow);
  border: 1px solid var(--ember);
  color: var(--ember-gold);
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 15px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.proc-step strong { display: block; font-size: 13.5px; color: #fff; }
.proc-step span { font-size: 12px; color: var(--text-muted); }

/* Department Bento Grid */
.dept-section {
  max-width: 1280px;
  margin: 0 auto 28px auto;
  padding: 0 24px;
}
.sec-head {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  margin-bottom: 14px;
  flex-wrap: wrap;
  gap: 8px;
}
.sec-head h2 {
  font-family: var(--font-display);
  font-size: 20px;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: #fff;
}
.sec-head span { font-size: 12.5px; color: var(--text-muted); }
.dept-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(225px, 1fr));
  gap: 10px;
}
.dept-card {
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 14px 16px;
  cursor: pointer;
  transition: all 0.16s ease;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 8px;
  text-align: left;
}
.dept-card:hover {
  background: var(--bg-card-hover);
  border-color: var(--ember-border);
  transform: translateY(-2px);
}
.dept-card.active {
  background: linear-gradient(135deg, rgba(255, 107, 0, 0.18) 0%, rgba(18, 24, 34, 0.95) 100%);
  border-color: var(--ember);
  box-shadow: 0 0 20px rgba(255, 107, 0, 0.2);
}
.dept-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.dept-icon {
  font-size: 18px;
  width: 34px;
  height: 34px;
  border-radius: 8px;
  background: rgba(255, 107, 0, 0.1);
  border: 1px solid rgba(255, 107, 0, 0.25);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--ember-bright);
  font-family: var(--font-display);
  font-weight: 700;
}
.dept-count {
  font-family: var(--font-display);
  font-size: 12px;
  font-weight: 700;
  color: var(--ember-gold);
  background: rgba(255, 176, 32, 0.1);
  padding: 2px 8px;
  border-radius: 999px;
}
.dept-title {
  font-weight: 700;
  font-size: 13.5px;
  color: #fff;
  line-height: 1.25;
}

/* Main Armoury Catalogue Shell */
.armoury-wrap {
  max-width: 1280px;
  margin: 0 auto;
  padding: 0 24px;
}
body.embed-badger .armoury-wrap { padding: 0; max-width: 1180px; }

.cat-shell {
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 24px 55px rgba(0, 0, 0, 0.55);
}

.embed-header {
  background: linear-gradient(135deg, rgba(255,255,255,0.04) 0%, rgba(0,0,0,0.3) 100%);
  padding: 22px 26px;
  border-bottom: 1px solid var(--border);
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  justify-content: space-between;
  align-items: center;
}
.embed-header h1 { font-family: var(--font-display); font-size: 23px; color: #fff; text-transform: uppercase; }
.embed-header p { font-size: 13.5px; color: var(--text-muted); max-width: 720px; margin-top: 4px; }

/* Command Search & Toolbar */
.controls-bar {
  padding: 18px 24px;
  background: rgba(7, 9, 13, 0.55);
  border-bottom: 1px solid var(--border);
  display: grid;
  grid-template-columns: 1fr 210px 185px auto;
  gap: 10px;
  align-items: center;
}
@media (max-width: 960px) { .controls-bar { grid-template-columns: 1fr 1fr; } }
@media (max-width: 560px) { .controls-bar { grid-template-columns: 1fr; } }

.search-wrap { position: relative; }
.search-input, .select-input {
  width: 100%;
  background: var(--bg-input);
  color: var(--text-main);
  border: 1px solid var(--border-bright);
  border-radius: 10px;
  padding: 12px 14px;
  font-size: 14px;
  outline: none;
  transition: border-color 0.15s, box-shadow 0.15s;
}
.search-input { padding-right: 84px; }
.search-input:focus, .select-input:focus {
  border-color: var(--ember);
  box-shadow: 0 0 0 3px rgba(255, 107, 0, 0.15);
}
.kbd-hint {
  position: absolute;
  right: 12px;
  top: 50%;
  transform: translateY(-50%);
  font-family: ui-monospace, monospace;
  font-size: 11px;
  color: var(--text-dim);
  background: rgba(255,255,255,0.05);
  border: 1px solid var(--border);
  padding: 2px 7px;
  border-radius: 5px;
  pointer-events: none;
}
.clear-btn {
  position: absolute;
  right: 10px;
  top: 50%;
  transform: translateY(-50%);
  background: #273244;
  color: #fff;
  border: none;
  border-radius: 6px;
  padding: 4px 10px;
  font-size: 12px;
  cursor: pointer;
  display: none;
}

.view-toggle {
  display: inline-flex;
  background: var(--bg-input);
  border: 1px solid var(--border-bright);
  border-radius: 10px;
  overflow: hidden;
}
.view-btn {
  background: transparent;
  color: var(--text-muted);
  border: none;
  padding: 10px 13px;
  font-size: 12.5px;
  font-weight: 700;
  cursor: pointer;
}
.view-btn.active {
  background: var(--ember);
  color: #090c10;
}

/* Quick Calibre & Brand Strips */
.filter-strip {
  padding: 12px 24px;
  border-bottom: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  gap: 9px;
  background: rgba(0,0,0,0.2);
}
.pill-row { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
.pill-label {
  font-family: var(--font-display);
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--ember-gold);
  margin-right: 4px;
}
.pill {
  background: var(--bg-input);
  color: var(--text-muted);
  border: 1px solid var(--border);
  border-radius: 999px;
  padding: 4px 11px;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.14s;
}
.pill:hover { border-color: var(--ember); color: #fff; }
.pill.active {
  background: var(--ember);
  color: #090c10;
  border-color: var(--ember);
  font-weight: 700;
}

.brand-hub-banner {
  display: none;
  margin: 14px 24px 0 24px;
  padding: 14px 18px;
  background: var(--ember-glow);
  border: 1px solid var(--ember);
  border-radius: 10px;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
}

.results-meta {
  padding: 11px 24px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  font-size: 12.5px;
  color: var(--text-muted);
  border-bottom: 1px solid var(--border);
}

/* Tactical Card Grid View */
.cards-grid {
  display: none;
  padding: 20px 24px;
  grid-template-columns: repeat(auto-fill, minmax(275px, 1fr));
  gap: 14px;
}
.sku-card {
  background: linear-gradient(180deg, #151d29 0%, #0f151e 100%);
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 12px;
  transition: border-color 0.15s, transform 0.15s;
}
.sku-card:hover {
  border-color: var(--ember-border);
  transform: translateY(-2px);
}
.sku-card-top {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 8px;
}
.brand-badge {
  font-family: var(--font-display);
  font-size: 12px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--ember-gold);
  background: rgba(255, 107, 0, 0.12);
  border: 1px solid rgba(255, 107, 0, 0.3);
  padding: 3px 9px;
  border-radius: 6px;
  cursor: pointer;
}
.sku-copy-pill {
  font-family: ui-monospace, SFMono-Regular, Consolas, monospace;
  font-size: 11px;
  color: var(--text-muted);
  background: var(--bg-input);
  border: 1px solid var(--border);
  padding: 3px 8px;
  border-radius: 6px;
  cursor: pointer;
}
.sku-copy-pill:hover { border-color: var(--ember); color: #fff; }
.sku-card-title {
  font-size: 14.5px;
  font-weight: 700;
  color: #fff;
  line-height: 1.35;
}
.sku-card-bottom {
  padding-top: 12px;
  border-top: 1px solid rgba(255,255,255,0.06);
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
}

/* Pro Armourer Table View */
.table-wrap { width: 100%; overflow-x: auto; }
table { width: 100%; border-collapse: collapse; text-align: left; }
thead th {
  padding: 12px 16px;
  font-family: var(--font-display);
  font-size: 11.5px;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--text-muted);
  background: rgba(0, 0, 0, 0.32);
  border-bottom: 1px solid var(--border);
}
tbody tr { border-bottom: 1px solid rgba(35, 45, 61, 0.75); transition: background 0.12s; }
tbody tr:nth-child(even) { background: rgba(255, 255, 255, 0.014); }
tbody tr:hover { background: rgba(255, 107, 0, 0.05); }
td { padding: 12px 16px; vertical-align: middle; font-size: 14px; }

.col-brand { width: 175px; }
.brand-chip { font-weight: 700; color: #fff; font-size: 13px; cursor: pointer; }
.brand-chip:hover { color: var(--ember-bright); text-decoration: underline; }
.sku-code {
  display: inline-block;
  font-family: ui-monospace, SFMono-Regular, Consolas, monospace;
  font-size: 11.5px;
  color: var(--text-muted);
  margin-top: 2px;
  cursor: pointer;
}
.sku-code:hover { color: var(--ember-gold); }
.item-title { font-weight: 600; color: var(--text-main); }
.item-sub { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; margin-top: 4px; }
.cat-tag { font-size: 11px; color: var(--text-muted); background: rgba(255,255,255,0.05); padding: 2px 8px; border-radius: 4px; }
.min-qty-badge {
  font-size: 11px;
  font-weight: 700;
  color: var(--warning);
  background: rgba(245,158,11,0.14);
  border: 1px solid rgba(245,158,11,0.4);
  padding: 1px 7px;
  border-radius: 4px;
}

.col-price { text-align: right; white-space: nowrap; width: 150px; }
.price-val {
  font-family: var(--font-display);
  font-size: 18px;
  font-weight: 700;
  color: var(--ember-gold);
}
.price-vat { display: block; font-size: 10.5px; color: var(--text-muted); }

.col-actions { text-align: right; white-space: nowrap; width: 210px; }
.btn-add {
  background: linear-gradient(135deg, var(--ember) 0%, #e05200 100%);
  color: #fff;
  border: none;
  border-radius: 8px;
  padding: 8px 13px;
  font-family: var(--font-display);
  font-size: 12.5px;
  font-weight: 700;
  letter-spacing: 0.03em;
  text-transform: uppercase;
  cursor: pointer;
}
.btn-add.in-quote {
  background: rgba(16, 185, 129, 0.18);
  color: #34d399;
  border: 1px solid rgba(52, 211, 153, 0.45);
}
.btn-add:hover { filter: brightness(1.1); }

.btn-wa-row {
  display: inline-block;
  background: transparent;
  color: var(--whatsapp);
  border: 1px solid rgba(37,211,102,0.45);
  border-radius: 8px;
  padding: 7px 10px;
  font-size: 12px;
  font-weight: 700;
  margin-left: 6px;
  text-decoration: none;
}
.btn-wa-row:hover { background: var(--whatsapp); color: #07170d !important; text-decoration: none; }

.load-more-wrap { padding: 22px; text-align: center; }
.btn-load-more {
  background: var(--bg-input);
  color: #fff;
  border: 1px solid var(--ember-border);
  padding: 11px 28px;
  border-radius: 10px;
  font-family: var(--font-display);
  font-size: 13.5px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  cursor: pointer;
}
.btn-load-more:hover { background: var(--ember); color: #090c10; }

/* A-Z Brand Armoury Directory */
.brand-directory {
  max-width: 1280px;
  margin: 34px auto 0 auto;
  padding: 0 24px;
}
.brand-dir-box {
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: 16px;
  padding: 26px;
}
.brand-dir-box h2 {
  font-family: var(--font-display);
  font-size: 20px;
  text-transform: uppercase;
  color: #fff;
  margin-bottom: 6px;
}
.brand-dir-box p { font-size: 13.5px; color: var(--text-muted); margin-bottom: 18px; }
.brand-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(195px, 1fr));
  gap: 8px;
}
.brand-link-card {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: var(--bg-input);
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 9px 12px;
  font-size: 12.5px;
  color: var(--text-main);
  text-decoration: none;
}
.brand-link-card:hover { border-color: var(--ember); color: var(--ember-gold); }
.brand-link-card small { color: var(--text-dim); font-family: var(--font-display); font-weight: 700; }

/* Site Footer */
.site-footer {
  max-width: 1280px;
  margin: 36px auto 0 auto;
  padding: 28px 24px;
  border-top: 1px solid var(--border);
  display: grid;
  grid-template-columns: 1.4fr 1fr 1fr;
  gap: 28px;
  font-size: 13px;
  color: var(--text-muted);
}
@media (max-width: 820px) { .site-footer { grid-template-columns: 1fr; } }
.footer-brand { display: flex; gap: 14px; align-items: flex-start; }
.footer-brand img { width: 64px; height: 64px; object-fit: contain; }
.site-footer h3 {
  font-family: var(--font-display);
  font-size: 14px;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: #fff;
  margin-bottom: 8px;
}

/* Sticky Quote Armoury Crate */
.quote-bar {
  position: fixed;
  bottom: 16px;
  left: 50%;
  transform: translateX(-50%);
  width: calc(100% - 32px);
  max-width: 1020px;
  background: rgba(12, 16, 23, 0.96);
  backdrop-filter: blur(12px);
  border: 2px solid var(--ember);
  border-radius: 14px;
  padding: 14px 20px;
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.85), 0 0 28px rgba(255, 107, 0, 0.25);
  display: none;
  z-index: 999;
}
.quote-bar-top { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px; }
.quote-summary { font-family: var(--font-display); font-size: 15px; font-weight: 700; text-transform: uppercase; }
.quote-summary span { color: var(--ember-gold); font-size: 20px; margin-left: 6px; }
.quote-actions { display: flex; gap: 8px; flex-wrap: wrap; }
.btn-wa-send {
  background: var(--whatsapp);
  color: #06180d !important;
  border: none;
  border-radius: 8px;
  padding: 10px 16px;
  font-family: var(--font-display);
  font-size: 13.5px;
  font-weight: 700;
  text-transform: uppercase;
  cursor: pointer;
  text-decoration: none;
}
.btn-secondary {
  background: #1e2736;
  color: #fff !important;
  border: 1px solid var(--border-bright);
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
  max-height: 230px;
  overflow-y: auto;
}
.q-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 7px 0;
  font-size: 13px;
  border-bottom: 1px dashed rgba(255,255,255,0.08);
  gap: 10px;
}
.q-qty-btn {
  background: #273244;
  color: #fff;
  border: none;
  width: 25px;
  height: 25px;
  border-radius: 5px;
  cursor: pointer;
  font-weight: 700;
}

.toast-msg {
  position: fixed;
  top: 76px;
  right: 24px;
  background: #141c27;
  border: 1px solid var(--ember);
  color: #fff;
  padding: 10px 16px;
  border-radius: 10px;
  font-size: 13px;
  font-weight: 600;
  box-shadow: 0 12px 30px rgba(0,0,0,0.6);
  display: none;
  z-index: 1100;
}

@media (max-width: 700px) {
  thead { display: none; }
  tbody tr { display: block; padding: 12px 16px; }
  td { display: block; padding: 4px 0; text-align: left !important; width: 100% !important; }
  .col-actions { margin-top: 8px; }
}
'@
[System.IO.File]::WriteAllText((Join-Path $DistDir "assets\styles.css"), $css, [System.Text.Encoding]::UTF8)

# 3. Data JS files
function Build-CompactJs([object[]]$rows) {
    $arr = foreach ($r in $rows) {
        [ordered]@{
            r = $r.CatalogRef
            b = $r.Brand
            g = $r.BrandSlug
            s = $r.SKU
            t = $r.CleanTitle
            c = $r.Category
            m = [int]$r.MinOrderQty
            p = [int]$r.RetailInclVAT
            u = $r.BrandWebsite
        }
    }
    return "window.CATALOGUE_DATA = " + ($arr | ConvertTo-Json -Compress -Depth 3) + ";"
}

[System.IO.File]::WriteAllText((Join-Path $DistDir "assets\badger-data.js"), (Build-CompactJs $BadgerRows), [System.Text.Encoding]::UTF8)
[System.IO.File]::WriteAllText((Join-Path $DistDir "assets\full-data.js"),   (Build-CompactJs $FullRows),   [System.Text.Encoding]::UTF8)

# 4. Interactive Armoury Engine JS (assets/app.js) — Card Grid + Pro Table + Dept Cards + Calibre Chips + Persistent Quote Crate!
$appJs = @"
(function() {
  const CATALOGUE = window.CATALOGUE_DATA || [];
  const WA_NUMBER = "$WaNumber";
  const SALES_EMAIL = "$SalesEmail";
  const STORAGE_KEY = "badger_shooting_quote_v1";

  let activeCategory = "";
  let activeBrand = "";
  let searchQuery = "";
  let sortMode = "brand";
  let viewMode = window.DEFAULT_VIEW_MODE || "grid";
  let visibleLimit = 60;
  const quoteCart = new Map();

  // Restore saved quote list across page navigations
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    saved.forEach(entry => { if (entry && entry.item && entry.item.r) quoteCart.set(entry.item.r, entry); });
  } catch (e) {}

  function persistQuote() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(quoteCart.values()))); } catch (e) {}
  }

  const fmtRand = (n) => "R" + Number(n).toLocaleString("en-ZA");

  const DEPT_ICONS = {
    "Reloading Presses, Dies & Brass": "⚙",
    "Stocks, Magazines & Rifle Spares": "🛠",
    "Air Rifles, Pistols & Pellets": "🎯",
    "Bore Cleaning Rods, Jags & Solvents": "🧪",
    "Self-Defense, Holsters & Safes": "🛡",
    "Rifle Scopes, Thermal & Optics": "🔭",
    "Knives, Multi-Tools & Axes": "🗡",
    "Scope Mounts, Rings & Rails": "⊕",
    "Rifle Cases, Bags & Range Protection": "🎧",
    "Chronographs, Bipods, Rests & Targets": "📐",
    "Apparel, Lighting & Outdoor Gear": "🔦",
    "Silencers & Gunsmithing Tools": "🔇"
  };

  const CALIBRE_CHIPS = [
    { label: "4.5mm / .177", q: "4.5mm" },
    { label: "5.5mm / .22", q: "5.5mm" },
    { label: ".223 / 5.56", q: "223" },
    { label: "6.5mm", q: "6.5" },
    { label: ".308 / 7.62", q: "308" },
    { label: "9mm", q: "9mm" },
    { label: "12 GA", q: "12" },
    { label: "30mm Mounts", q: "30mm" },
    { label: "34mm Mounts", q: "34mm" },
    { label: "1/2x20 UNF", q: "1/2x20" },
    { label: "1/2x28", q: "1/2x28" }
  ];

  const catCounts = {};
  const brandCounts = {};
  CATALOGUE.forEach(item => {
    catCounts[item.c] = (catCounts[item.c] || 0) + 1;
    brandCounts[item.b] = (brandCounts[item.b] || 0) + 1;
  });

  const elSkus = document.getElementById("statTotalSkus");
  const elBrands = document.getElementById("statTotalBrands");
  if (elSkus) elSkus.textContent = CATALOGUE.length.toLocaleString("en-ZA");
  if (elBrands) elBrands.textContent = Object.keys(brandCounts).length;

  const brandSelect = document.getElementById("brandSelect");
  if (brandSelect) {
    Object.keys(brandCounts).sort((a, b) => a.localeCompare(b)).forEach(b => {
      const opt = document.createElement("option");
      opt.value = b;
      opt.textContent = b + " (" + brandCounts[b] + ")";
      brandSelect.appendChild(opt);
    });
  }

  function showToast(txt) {
    const t = document.getElementById("toastMsg");
    if (!t) return;
    t.textContent = txt;
    t.style.display = "block";
    clearTimeout(window._toastTimer);
    window._toastTimer = setTimeout(() => { t.style.display = "none"; }, 2200);
  }

  function copySku(sku) {
    if (navigator.clipboard) navigator.clipboard.writeText(sku);
    showToast("Copied SKU: " + sku);
  }

  function renderDepartments() {
    const deptGrid = document.getElementById("deptGrid");
    if (!deptGrid) return;
    deptGrid.innerHTML = "";
    Object.entries(catCounts).sort((a, b) => b[1] - a[1]).forEach(([cat, cnt]) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "dept-card" + (activeCategory === cat ? " active" : "");
      const icon = DEPT_ICONS[cat] || "⊕";
      btn.innerHTML =
        '<div class="dept-top"><span class="dept-icon">' + icon + '</span><span class="dept-count">' + cnt.toLocaleString("en-ZA") + ' SKUs</span></div>' +
        '<div class="dept-title">' + cat + '</div>';
      btn.onclick = () => {
        activeCategory = (activeCategory === cat ? "" : cat);
        visibleLimit = 60;
        renderDepartments();
        renderPills();
        renderCatalogue();
        const shell = document.getElementById("armoury");
        if (shell && activeCategory) shell.scrollIntoView({ behavior: "smooth", block: "start" });
      };
      deptGrid.appendChild(btn);
    });
  }

  function renderPills() {
    const catWrap = document.getElementById("categoryPills");
    if (catWrap) {
      catWrap.innerHTML = '<span class="pill-label">Department:</span>';
      const allPill = document.createElement("button");
      allPill.className = "pill" + (activeCategory === "" ? " active" : "");
      allPill.textContent = "All (" + CATALOGUE.length.toLocaleString("en-ZA") + ")";
      allPill.onclick = () => { activeCategory = ""; visibleLimit = 60; renderDepartments(); renderPills(); renderCatalogue(); };
      catWrap.appendChild(allPill);

      Object.entries(catCounts).sort((a, b) => b[1] - a[1]).forEach(([cat, cnt]) => {
        const p = document.createElement("button");
        p.className = "pill" + (activeCategory === cat ? " active" : "");
        p.textContent = cat + " (" + cnt + ")";
        p.onclick = () => { activeCategory = (activeCategory === cat ? "" : cat); visibleLimit = 60; renderDepartments(); renderPills(); renderCatalogue(); };
        catWrap.appendChild(p);
      });
    }

    const calWrap = document.getElementById("calibrePills");
    if (calWrap) {
      calWrap.innerHTML = '<span class="pill-label">Quick Calibre / Spec:</span>';
      CALIBRE_CHIPS.forEach(ch => {
        const p = document.createElement("button");
        const isAct = searchQuery.toLowerCase().trim() === ch.q.toLowerCase();
        p.className = "pill" + (isAct ? " active" : "");
        p.textContent = ch.label;
        p.onclick = () => {
          const sInput = document.getElementById("searchInput");
          const cBtn = document.getElementById("clearSearchBtn");
          searchQuery = isAct ? "" : ch.q;
          if (sInput) sInput.value = searchQuery;
          if (cBtn) cBtn.style.display = searchQuery ? "block" : "none";
          visibleLimit = 60;
          renderPills();
          renderCatalogue();
        };
        calWrap.appendChild(p);
      });
    }

    const brandWrap = document.getElementById("topBrandPills");
    if (brandWrap) {
      brandWrap.innerHTML = '<span class="pill-label">Popular Brands:</span>';
      Object.entries(brandCounts).sort((a, b) => b[1] - a[1]).slice(0, 14).forEach(([br, cnt]) => {
        const p = document.createElement("button");
        p.className = "pill" + (activeBrand === br ? " active" : "");
        p.textContent = br + " (" + cnt + ")";
        p.onclick = () => {
          activeBrand = (activeBrand === br ? "" : br);
          if (brandSelect) brandSelect.value = activeBrand;
          visibleLimit = 60;
          renderPills();
          renderCatalogue();
        };
        brandWrap.appendChild(p);
      });
    }
  }

  function getFiltered() {
    const tokens = searchQuery.toLowerCase().trim().split(/\s+/).filter(Boolean);
    let list = CATALOGUE.filter(item => {
      if (activeCategory && item.c !== activeCategory) return false;
      if (activeBrand && item.b !== activeBrand) return false;
      if (tokens.length > 0) {
        const hay = (item.b + " " + item.s + " " + item.t + " " + item.c).toLowerCase();
        for (const tk of tokens) { if (!hay.includes(tk)) return false; }
      }
      return true;
    });
    if (sortMode === "price-asc") list.sort((a, b) => a.p - b.p);
    else if (sortMode === "price-desc") list.sort((a, b) => b.p - a.p);
    return list;
  }

  function singleItemWaUrl(item) {
    const qtyTxt = item.m > 1 ? item.m + " (Min Order)" : "1";
    const msg = "Hi BadgerShooting.co.za! Please confirm stock & lead time:\n" +
                "• " + item.b + " — " + item.t + "\n" +
                "• Ref: [" + item.r + "] | Qty: " + qtyTxt + "\n" +
                "• Listed Price: " + fmtRand(item.p) + " Incl. VAT each";
    return "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(msg);
  }

  function renderCatalogue() {
    const tbody = document.getElementById("catalogueBody");
    const gridWrap = document.getElementById("cardsGrid");
    const tableWrap = document.getElementById("tableWrap");
    if (!tbody) return;

    const filtered = getFiltered();
    tbody.innerHTML = "";
    if (gridWrap) gridWrap.innerHTML = "";

    const banner = document.getElementById("brandBanner");
    if (banner) {
      if (activeBrand && filtered.length > 0) {
        const prices = filtered.map(x => x.p);
        const minP = Math.min(...prices), maxP = Math.max(...prices);
        document.getElementById("brandBannerTitle").textContent = activeBrand + " South Africa Price List";
        document.getElementById("brandBannerMeta").textContent = " • " + filtered.length + " SKUs (" + fmtRand(minP) + " to " + fmtRand(maxP) + " Incl. VAT)";
        const seoPageLink = document.getElementById("brandSeoPageLink");
        if (seoPageLink && filtered[0].g) seoPageLink.href = "/brands/" + filtered[0].g + ".html";
        banner.style.display = "flex";
      } else {
        banner.style.display = "none";
      }
    }

    document.getElementById("resultsCountText").textContent =
      "Showing " + Math.min(visibleLimit, filtered.length).toLocaleString("en-ZA") + " of " + filtered.length.toLocaleString("en-ZA") + " verified SKUs";

    const slice = filtered.slice(0, visibleLimit);

    if (gridWrap && tableWrap) {
      if (viewMode === "grid") {
        gridWrap.style.display = "grid";
        tableWrap.style.display = "none";
      } else {
        gridWrap.style.display = "none";
        tableWrap.style.display = "block";
      }
    }

    if (slice.length === 0) {
      if (gridWrap && viewMode === "grid") {
        gridWrap.innerHTML = '<div style="grid-column:1/-1;text-align:center;padding:42px;color:var(--text-muted);">No matching SKUs found. Try clearing a filter or searching a shorter part number.</div>';
      } else {
        tbody.innerHTML = '<tr><td colspan="4" style="text-align:center;padding:42px;color:var(--text-muted);">No matching SKUs found. Try clearing a filter or searching a shorter part number.</td></tr>';
      }
    } else if (gridWrap && viewMode === "grid") {
      const frag = document.createDocumentFragment();
      slice.forEach(item => {
        const card = document.createElement("article");
        card.className = "sku-card";

        const top = document.createElement("div");
        top.className = "sku-card-top";
        const bBadge = document.createElement("span");
        bBadge.className = "brand-badge";
        bBadge.textContent = item.b;
        bBadge.onclick = () => { activeBrand = item.b; if (brandSelect) brandSelect.value = item.b; visibleLimit = 60; renderPills(); renderCatalogue(); };

        const sPill = document.createElement("span");
        sPill.className = "sku-copy-pill";
        sPill.title = "Click to copy SKU";
        sPill.textContent = item.s;
        sPill.onclick = () => copySku(item.s);
        top.appendChild(bBadge);
        top.appendChild(sPill);

        const mid = document.createElement("div");
        const tEl = document.createElement("div");
        tEl.className = "sku-card-title";
        tEl.textContent = item.t;
        const sub = document.createElement("div");
        sub.className = "item-sub";
        sub.style.marginTop = "8px";
        const cTag = document.createElement("span");
        cTag.className = "cat-tag";
        cTag.textContent = item.c;
        sub.appendChild(cTag);
        if (item.m > 1) {
          const mq = document.createElement("span");
          mq.className = "min-qty-badge";
          mq.textContent = "Min Qty: " + item.m;
          sub.appendChild(mq);
        }
        mid.appendChild(tEl);
        mid.appendChild(sub);

        const bot = document.createElement("div");
        bot.className = "sku-card-bottom";
        const pr = document.createElement("div");
        pr.innerHTML = '<span class="price-val">' + fmtRand(item.p) + '</span><span class="price-vat">Incl. 15% VAT</span>';

        const acts = document.createElement("div");
        const inQ = quoteCart.has(item.r);
        const addB = document.createElement("button");
        addB.className = "btn-add" + (inQ ? " in-quote" : "");
        addB.textContent = inQ ? "✓ Added" : "+ Quote";
        addB.onclick = () => addToQuote(item);

        const waA = document.createElement("a");
        waA.className = "btn-wa-row";
        waA.href = singleItemWaUrl(item);
        waA.target = "_blank";
        waA.rel = "noopener";
        waA.textContent = "WA";
        waA.title = "Instant WhatsApp Stock Check";

        acts.appendChild(addB);
        acts.appendChild(waA);
        bot.appendChild(pr);
        bot.appendChild(acts);

        card.appendChild(top);
        card.appendChild(mid);
        card.appendChild(bot);
        frag.appendChild(card);
      });
      gridWrap.appendChild(frag);
    } else {
      const frag = document.createDocumentFragment();
      slice.forEach(item => {
        const tr = document.createElement("tr");

        const tdBrand = document.createElement("td");
        tdBrand.className = "col-brand";
        const bSpan = document.createElement("div");
        bSpan.className = "brand-chip";
        bSpan.textContent = item.b;
        bSpan.onclick = () => { activeBrand = item.b; if (brandSelect) brandSelect.value = item.b; visibleLimit = 60; renderPills(); renderCatalogue(); };
        const sSpan = document.createElement("span");
        sSpan.className = "sku-code";
        sSpan.title = "Click to copy SKU";
        sSpan.textContent = "SKU: " + item.s;
        sSpan.onclick = () => copySku(item.s);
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
        const inQ = quoteCart.has(item.r);
        const addBtn = document.createElement("button");
        addBtn.className = "btn-add" + (inQ ? " in-quote" : "");
        addBtn.textContent = inQ ? "✓ In Quote" : "+ Add Quote";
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
    if (lmWrap) {
      if (filtered.length > visibleLimit) {
        lmWrap.style.display = "block";
        document.getElementById("loadMoreBtn").textContent = "Load Next 60 SKUs (" + (filtered.length - visibleLimit).toLocaleString("en-ZA") + " more)";
      } else {
        lmWrap.style.display = "none";
      }
    }
    if (window.parent && window.parent !== window) {
      window.parent.postMessage({ type: "bas-catalogue-resize", height: document.body.scrollHeight }, "*");
    }
  }

  function addToQuote(item) {
    if (quoteCart.has(item.r)) {
      quoteCart.get(item.r).qty += 1;
    } else {
      quoteCart.set(item.r, { item, qty: Math.max(1, item.m) });
    }
    persistQuote();
    updateQuoteBar();
    renderCatalogue();
    showToast("Added to Quote Crate: " + item.b);
  }

  function changeQty(ref, delta) {
    if (!quoteCart.has(ref)) return;
    const entry = quoteCart.get(ref);
    entry.qty += delta;
    if (entry.qty < Math.max(1, entry.item.m)) quoteCart.delete(ref);
    persistQuote();
    updateQuoteBar();
    renderCatalogue();
  }

  function updateQuoteBar() {
    const bar = document.getElementById("quoteBar");
    if (!bar) return;
    if (quoteCart.size === 0) { bar.style.display = "none"; return; }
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
      minus.className = "q-qty-btn"; minus.textContent = "−"; minus.onclick = () => changeQty(ref, -1);
      const qSpan = document.createElement("span"); qSpan.textContent = qty + " × " + fmtRand(item.p);
      const plus = document.createElement("button");
      plus.className = "q-qty-btn"; plus.textContent = "+"; plus.onclick = () => changeQty(ref, 1);

      ctrl.appendChild(minus); ctrl.appendChild(qSpan); ctrl.appendChild(plus);
      row.appendChild(ctrl);
      drawer.appendChild(row);
    });

    document.getElementById("quoteCount").textContent = totalItems;
    document.getElementById("quoteTotal").textContent = fmtRand(totalRand);

    const fullMsg = "Hi BadgerShooting.co.za! Please check live importer stock & send a quote for:\n\n" +
                    lines.join("\n") + "\n\nEstimated Total (Incl. 15% VAT): " + fmtRand(totalRand);
    document.getElementById("sendWhatsappQuoteBtn").href = "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(fullMsg);
    document.getElementById("sendEmailQuoteBtn").href = "mailto:" + SALES_EMAIL + "?subject=" + encodeURIComponent("BadgerShooting Quote Request (" + totalItems + " items)") + "&body=" + encodeURIComponent(fullMsg);
  }

  // Controls & Keyboard Shortcuts
  const sInput = document.getElementById("searchInput");
  const cBtn = document.getElementById("clearSearchBtn");
  const kbdHint = document.getElementById("kbdHint");

  document.addEventListener("keydown", (e) => {
    if ((e.key === "/" || (e.ctrlKey && e.key.toLowerCase() === "k")) && document.activeElement !== sInput) {
      if (sInput) { e.preventDefault(); sInput.focus(); }
    }
  });

  if (sInput) {
    sInput.addEventListener("input", (e) => {
      searchQuery = e.target.value;
      if (cBtn) cBtn.style.display = searchQuery ? "block" : "none";
      if (kbdHint) kbdHint.style.display = searchQuery ? "none" : "block";
      visibleLimit = 60;
      renderPills();
      renderCatalogue();
    });
  }
  if (cBtn) {
    cBtn.addEventListener("click", () => {
      searchQuery = "";
      sInput.value = "";
      cBtn.style.display = "none";
      if (kbdHint) kbdHint.style.display = "block";
      visibleLimit = 60;
      renderPills();
      renderCatalogue();
    });
  }
  if (brandSelect) {
    brandSelect.addEventListener("change", (e) => {
      activeBrand = e.target.value;
      visibleLimit = 60;
      renderPills();
      renderCatalogue();
    });
  }
  const sortEl = document.getElementById("sortSelect");
  if (sortEl) sortEl.addEventListener("change", (e) => { sortMode = e.target.value; renderCatalogue(); });

  const btnGrid = document.getElementById("viewGridBtn");
  const btnTable = document.getElementById("viewTableBtn");
  if (btnGrid && btnTable) {
    const syncViewBtns = () => {
      btnGrid.classList.toggle("active", viewMode === "grid");
      btnTable.classList.toggle("active", viewMode === "table");
    };
    btnGrid.onclick = () => { viewMode = "grid"; syncViewBtns(); renderCatalogue(); };
    btnTable.onclick = () => { viewMode = "table"; syncViewBtns(); renderCatalogue(); };
    syncViewBtns();
  }

  const lmBtn = document.getElementById("loadMoreBtn");
  if (lmBtn) lmBtn.addEventListener("click", () => { visibleLimit += 60; renderCatalogue(); });
  const tdBtn = document.getElementById("toggleDrawerBtn");
  if (tdBtn) tdBtn.addEventListener("click", () => {
    const d = document.getElementById("quoteDrawer");
    d.style.display = d.style.display === "block" ? "none" : "block";
  });

  const params = new URLSearchParams(window.location.search);
  if (params.get("brand")) {
    const match = Object.keys(brandCounts).find(b => b.toLowerCase() === params.get("brand").toLowerCase());
    if (match) { activeBrand = match; if (brandSelect) brandSelect.value = match; }
  }
  if (params.get("q") && sInput) {
    searchQuery = params.get("q");
    sInput.value = searchQuery;
    if (cBtn) cBtn.style.display = "block";
    if (kbdHint) kbdHint.style.display = "none";
  }

  renderDepartments();
  renderPills();
  updateQuoteBar();
  renderCatalogue();
})();
"@
[System.IO.File]::WriteAllText((Join-Path $DistDir "assets\app.js"), $appJs, [System.Text.Encoding]::UTF8)

$AllBrandGroups = $FullRows | Group-Object Brand | Sort-Object Name
$BrandLinksAllHtml = New-Object System.Text.StringBuilder
$BrandLinksBadgerHtml = New-Object System.Text.StringBuilder

$BadgerBrandSlugs = [System.Collections.Generic.HashSet[string]]::new([System.StringComparer]::OrdinalIgnoreCase)
foreach ($r in $BadgerRows) { [void]$BadgerBrandSlugs.Add($r.BrandSlug) }

$SharedNavHtml = @"
  <nav class="site-nav">
    <div class="nav-inner">
      <a href="/index.html" class="nav-brand">
        <img src="$LogoUrl" alt="BadgerShooting.co.za Tactical Emblem" />
        <div class="nav-wordmark">
          <strong>BADGER <em>SHOOTING</em></strong>
          <span>BadgerShooting.co.za &bull; SA Importer Armoury</span>
        </div>
      </a>
      <div class="nav-links">
        <a href="/index.html#departments">Departments</a>
        <a href="/index.html#armoury">SKU Search</a>
        <a href="/index.html#brands">124 Brands (A–Z)</a>
      </div>
      <div class="nav-cta-group">
        <a href="https://www.badgerairsport.co.za" target="_blank" rel="noopener" class="nav-sister-pill">Sister Store: Badger Air Sport &rarr;</a>
        <a href="https://wa.me/$WaNumber" target="_blank" rel="noopener" class="nav-wa-btn">WhatsApp Desk</a>
      </div>
    </div>
  </nav>
"@

$SharedFooterHtml = @"
  <footer class="site-footer">
    <div class="footer-brand">
      <img src="$LogoUrl" alt="BadgerShooting.co.za Logo" />
      <div>
        <h3>BadgerShooting.co.za</h3>
        <p>South Africa's direct-importer special-order catalogue for precision optics, reloading gear, brass, projectiles, tactical accessories, airguns, and blades. Sister division of <a href="https://www.badgerairsport.co.za" target="_blank" rel="noopener">Badger Air Sport</a> (Northcliff Country Club, Randburg).</p>
      </div>
    </div>
    <div>
      <h3>Zero-Risk Special Orders</h3>
      <p>All listed prices include <strong>15% SA VAT</strong>. Because importer stock moves daily, we verify live availability and 2–5 working day dispatch <strong>before</strong> sending an invoice or taking payment.</p>
    </div>
    <div>
      <h3>Direct Armoury Desk</h3>
      <p><strong>WhatsApp / Phone:</strong> <a href="https://wa.me/$WaNumber">$WaDisplay</a><br/>
      <strong>Quotes &amp; Trade:</strong> <a href="mailto:$SalesEmail">$SalesEmail</a><br/>
      <strong>Collection / Range:</strong> 1 Fir Drive, Northcliff, Randburg</p>
    </div>
  </footer>
"@

# 5. Build All 124 Brand SEO Pages with BadgerShooting.co.za Branding!
foreach ($bg in $AllBrandGroups) {
    $brandName = $bg.Name
    $items     = $bg.Group | Sort-Object CleanTitle
    $slug      = $items[0].BrandSlug
    $minP      = ($items | Measure-Object -Property RetailInclVAT -Minimum).Minimum
    $maxP      = ($items | Measure-Object -Property RetailInclVAT -Maximum).Maximum
    $minFmt    = "R" + ([int]$minP).ToString("N0", [System.Globalization.CultureInfo]::InvariantCulture).Replace(",", " ")
    $maxFmt    = "R" + ([int]$maxP).ToString("N0", [System.Globalization.CultureInfo]::InvariantCulture).Replace(",", " ")
    $extUrl    = ($items | Where-Object { $_.BrandWebsite -match '^https?://' } | Select-Object -First 1).BrandWebsite

    [void]$BrandLinksAllHtml.AppendLine("<a class=`"brand-link-card`" href=`"/brands/$slug.html`"><span><strong>$(Escape-Html $brandName)</strong></span><small>$($items.Count) SKUs</small></a>")
    if ($BadgerBrandSlugs.Contains($slug)) {
        [void]$BrandLinksBadgerHtml.AppendLine("<a class=`"brand-link-card`" href=`"/brands/$slug.html`"><span><strong>$(Escape-Html $brandName)</strong></span><small>$($items.Count) SKUs</small></a>")
    }

    $rowsSb = New-Object System.Text.StringBuilder
    $schemaElements = New-Object System.Collections.Generic.List[object]
    $pos = 1
    foreach ($it in $items) {
        $pFmt = "R" + ([int]$it.RetailInclVAT).ToString("N0", [System.Globalization.CultureInfo]::InvariantCulture).Replace(",", " ")
        $qtyTxt = if ([int]$it.MinOrderQty -gt 1) { "$($it.MinOrderQty) (Min Order)" } else { "1" }
        $waMsg = "Hi BadgerShooting.co.za! Please confirm stock & lead time:`n• $($it.Brand) — $($it.CleanTitle)`n• Ref: [$($it.CatalogRef)] | Qty: $qtyTxt`n• Listed Price: $pFmt Incl. VAT"
        $waHref = "https://wa.me/$WaNumber?text=" + [uri]::EscapeDataString($waMsg)
        $minBadge = if ([int]$it.MinOrderQty -gt 1) { "<span class=`"min-qty-badge`">Min Order Qty: $($it.MinOrderQty)</span>" } else { "" }

        [void]$rowsSb.AppendLine("<tr data-search=`"$(Escape-Html ($it.SKU + ' ' + $it.CleanTitle + ' ' + $it.Category).ToLower())`"><td class=`"col-brand`"><div class=`"brand-chip`">$(Escape-Html $it.Brand)</div><span class=`"sku-code`">SKU: $(Escape-Html $it.SKU)</span></td><td><div class=`"item-title`">$(Escape-Html $it.CleanTitle)</div><div class=`"item-sub`"><span class=`"cat-tag`">$(Escape-Html $it.Category)</span>$minBadge</div></td><td class=`"col-price`"><span class=`"price-val`">$pFmt</span><span class=`"price-vat`">Incl. 15% VAT</span></td><td class=`"col-actions`"><a class=`"btn-wa-row`" href=`"$waHref`" target=`"_blank`" rel=`"noopener`">WhatsApp Stock Check</a></td></tr>")

        if ($pos -le 100) {
            $schemaElements.Add([ordered]@{
                "@type"    = "ListItem"
                "position" = $pos
                "item"     = [ordered]@{
                    "@type" = "Product"
                    "name"  = $it.CleanTitle
                    "sku"   = $it.SKU
                    "brand" = @{ "@type" = "Brand"; "name" = $brandName }
                    "offers"= @{
                        "@type"         = "Offer"
                        "priceCurrency" = "ZAR"
                        "price"         = [int]$it.RetailInclVAT
                        "availability"  = "https://schema.org/PreOrder"
                    }
                }
            })
        }
        $pos++
    }

    $schemaJson = ([ordered]@{
        "@context"        = "https://schema.org"
        "@type"           = "ItemList"
        "name"            = "$brandName Price List South Africa | BadgerShooting.co.za"
        "numberOfItems"   = $items.Count
        "itemListElement" = $schemaElements
    }) | ConvertTo-Json -Compress -Depth 6

    $extLinkHtml = if ($extUrl) { " &bull; <a href=`"$(Escape-Html $extUrl)`" target=`"_blank`" rel=`"noopener`">Manufacturer Specs &rarr;</a>" } else { "" }

    $brandPageHtml = @"
<!DOCTYPE html>
<html lang="en-ZA">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>$(Escape-Html $brandName) Price List South Africa (2026) — $($items.Count) SKUs | BadgerShooting.co.za</title>
  <meta name="description" content="Official South African special-order retail price list for $(Escape-Html $brandName) at BadgerShooting.co.za. Browse $($items.Count) SKUs from $minFmt to $maxFmt Incl. 15% VAT." />
  <link rel="icon" type="image/png" href="$FavUrl" />
  <link rel="stylesheet" href="/assets/styles.css" />
  <script type="application/ld+json">$schemaJson</script>
</head>
<body>
$SharedNavHtml

  <div class="armoury-wrap" style="margin-top:28px;">
    <div class="cat-shell">
      <header class="embed-header">
        <div>
          <div class="eyebrow-tag"><span class="eyebrow-dot"></span><a href="/index.html" style="color:inherit;">&larr; All 124 Brands</a></div>
          <h1>$(Escape-Html $brandName) Price List — South Africa</h1>
          <p>Browse all <strong>$($items.Count)</strong> special-order $(Escape-Html $brandName) products from <strong>$minFmt</strong> to <strong>$maxFmt</strong> (Incl. 15% VAT). Live importer stock &amp; 2–5 day dispatch confirmed before payment$extLinkHtml</p>
        </div>
        <div style="display:flex;gap:12px;">
          <div class="metric-tile"><strong>$($items.Count)</strong><span>$(Escape-Html $brandName) SKUs</span></div>
          <div class="metric-tile"><strong>$minFmt</strong><span>Starting From</span></div>
        </div>
      </header>

      <section class="controls-bar" style="grid-template-columns: 1fr auto;">
        <input type="text" id="brandFilterInput" class="search-input" placeholder="Filter $(Escape-Html $brandName) part numbers, sizes, calibres or models..." />
        <a href="/index.html?brand=$([uri]::EscapeDataString($brandName))#armoury" class="btn-primary-ember" style="padding:11px 18px;font-size:13px;">Open in Multi-Item Quote Builder &rarr;</a>
      </section>

      <div class="results-meta">
        <span id="brandFilterMeta">Showing all $($items.Count) $(Escape-Html $brandName) SKUs</span>
        <span>BadgerShooting Desk: <strong>$WaDisplay</strong> &bull; <strong>$SalesEmail</strong></span>
      </div>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th class="col-brand">Brand &amp; SKU</th>
              <th>Product Description</th>
              <th class="col-price">Retail (Incl. VAT)</th>
              <th class="col-actions">Enquire / Order</th>
            </tr>
          </thead>
          <tbody id="brandTableBody">
$($rowsSb.ToString())
          </tbody>
        </table>
      </div>
    </div>
  </div>

$SharedFooterHtml

  <script>
    const inp = document.getElementById("brandFilterInput");
    const rows = Array.from(document.querySelectorAll("#brandTableBody tr"));
    const meta = document.getElementById("brandFilterMeta");
    inp.addEventListener("input", () => {
      const q = inp.value.toLowerCase().trim();
      let shown = 0;
      rows.forEach(r => {
        const match = !q || r.getAttribute("data-search").includes(q);
        r.style.display = match ? "" : "none";
        if (match) shown++;
      });
      meta.textContent = "Showing " + shown + " of " + rows.length + " SKUs";
    });
  </script>
</body>
</html>
"@
    [System.IO.File]::WriteAllText((Join-Path $DistDir "brands\$slug.html"), $brandPageHtml, [System.Text.Encoding]::UTF8)
}

$fullCntFmt   = $FullRows.Count.ToString("N0")
$badgerCntFmt = $BadgerRows.Count.ToString("N0")
$brandCntFmt  = $AllBrandGroups.Count

# 6. Build Flagship BadgerShooting.co.za Homepage (index.html)
$indexHtml = @"
<!DOCTYPE html>
<html lang="en-ZA">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>BadgerShooting.co.za | Precision Optics, Reloading, Tactical &amp; Blades Catalogue SA</title>
  <meta name="description" content="BadgerShooting.co.za — Search $fullCntFmt South African special-order shooting, reloading, optics, airgun, holster, and knife SKUs across $brandCntFmt global brands (Incl. 15% VAT)." />
  <link rel="icon" type="image/png" href="$FavUrl" />
  <meta property="og:title" content="BadgerShooting.co.za — SA Direct-Importer Shooting, Reloading &amp; Blades Armoury" />
  <meta property="og:image" content="$LogoUrl" />
  <link rel="stylesheet" href="/assets/styles.css" />
</head>
<body>
  <div id="toastMsg" class="toast-msg"></div>

$SharedNavHtml

  <section class="hero-section">
    <div class="hero-copy">
      <div class="eyebrow-tag">
        <span class="eyebrow-dot"></span>
        Direct SA Importer Catalogue &bull; Sister Company to Badger Air Sport
      </div>
      <h1>LOCK ONTO <span>$fullCntFmt+</span> SHOOTING, RELOADING, OPTICS &amp; BLADE SKUs</h1>
      <p>Welcome to <strong>BadgerShooting.co.za</strong>. Instead of hiding importer catalogues behind trade counters, we index live South African retail pricing across <strong>$brandCntFmt international brands</strong>—from Lee &amp; Lyman reloading gear to Nightforce &amp; Sightron optics, Timney triggers, Gamo spares, and Boker blades.</p>

      <div class="hero-metrics">
        <div class="metric-tile">
          <strong>$fullCntFmt</strong>
          <span>Verified SKUs</span>
        </div>
        <div class="metric-tile">
          <strong>$brandCntFmt</strong>
          <span>Global Brands</span>
        </div>
        <div class="metric-tile">
          <strong>15% VAT</strong>
          <span>Included in All Prices</span>
        </div>
        <div class="metric-tile">
          <strong>2–5 Days</strong>
          <span>Importer Dispatch</span>
        </div>
      </div>

      <div class="hero-actions">
        <a href="#armoury" class="btn-primary-ember" onclick="setTimeout(()=>document.getElementById('searchInput').focus(),250)">Search Part # or Brand &darr;</a>
        <a href="#departments" class="btn-ghost-steel">Browse 12 Departments</a>
        <a href="#brands" class="btn-ghost-steel">A–Z Brand Price Lists</a>
      </div>
    </div>

    <div class="hero-logo-stage">
      <div class="reticle-backdrop"></div>
      <img src="$LogoUrl" alt="BadgerShooting.co.za Official Honey Badger Emblem" class="hero-logo-img" />
    </div>
  </section>

  <section class="process-strip">
    <div class="process-inner">
      <div class="proc-step">
        <div class="proc-num">01</div>
        <div>
          <strong>Search Exact SKU, Calibre or Brand</strong>
          <span>Press <code>/</code> anytime to filter $fullCntFmt unregulated importer items instantaneously.</span>
        </div>
      </div>
      <div class="proc-step">
        <div class="proc-num">02</div>
        <div>
          <strong>Load Your Quote Armoury Crate</strong>
          <span>Combine reloading dies, cleaning rods, rings, and spares into one multi-item list.</span>
        </div>
      </div>
      <div class="proc-step">
        <div class="proc-num">03</div>
        <div>
          <strong>Verified Stock Before You Pay</strong>
          <span>1-click WhatsApp to Northcliff desk ($WaDisplay). Zero backorder surprises.</span>
        </div>
      </div>
    </div>
  </section>

  <section class="dept-section" id="departments">
    <div class="sec-head">
      <h2>Tactical Departments</h2>
      <span>Click any department to lock filter &bull; Click again to show all</span>
    </div>
    <div class="dept-grid" id="deptGrid"></div>
  </section>

  <main class="armoury-wrap" id="armoury">
    <div class="cat-shell">
      <section class="controls-bar">
        <div class="search-wrap">
          <input type="text" id="searchInput" class="search-input" placeholder="Search Brand, Model, Calibre (.308, 5.5mm, 1/2x20) or Exact Manufacturer SKU..." autocomplete="off" />
          <span class="kbd-hint" id="kbdHint">Press /</span>
          <button type="button" id="clearSearchBtn" class="clear-btn">Clear</button>
        </div>
        <select id="brandSelect" class="select-input">
          <option value="">All $brandCntFmt Brands</option>
        </select>
        <select id="sortSelect" class="select-input">
          <option value="brand">Sort: Brand (A–Z)</option>
          <option value="price-asc">Price: Low to High</option>
          <option value="price-desc">Price: High to Low</option>
        </select>
        <div class="view-toggle" role="group" aria-label="View Mode">
          <button type="button" class="view-btn active" id="viewGridBtn">Cards</button>
          <button type="button" class="view-btn" id="viewTableBtn">Pro Table</button>
        </div>
      </section>

      <section class="filter-strip">
        <div class="pill-row" id="calibrePills"></div>
        <div class="pill-row" id="topBrandPills"></div>
      </section>

      <div class="brand-hub-banner" id="brandBanner">
        <div>
          <strong id="brandBannerTitle" style="color:#fff;font-family:var(--font-display);font-size:16px;text-transform:uppercase;"></strong>
          <span id="brandBannerMeta" style="color:var(--text-muted);font-size:13px;"></span>
        </div>
        <a href="#" id="brandSeoPageLink" style="font-weight:700;font-size:13px;">Open Dedicated Brand Price-List Page &rarr;</a>
      </div>

      <div class="results-meta">
        <span id="resultsCountText">Loading armoury...</span>
        <span>Click any SKU code to copy &bull; Nationwide courier from Randburg or collect at Northcliff</span>
      </div>

      <div class="cards-grid" id="cardsGrid"></div>

      <div class="table-wrap" id="tableWrap" style="display:none;">
        <table>
          <thead>
            <tr>
              <th class="col-brand">Brand &amp; SKU</th>
              <th>Product Description</th>
              <th class="col-price">Retail (Incl. VAT)</th>
              <th class="col-actions">Quote Crate / WhatsApp</th>
            </tr>
          </thead>
          <tbody id="catalogueBody"></tbody>
        </table>
      </div>

      <div class="load-more-wrap" id="loadMoreWrap" style="display:none;">
        <button type="button" class="btn-load-more" id="loadMoreBtn">Load More Products</button>
      </div>
    </div>
  </main>

  <section class="brand-directory" id="brands">
    <div class="brand-dir-box">
      <h2>Official South African Brand Price Lists ($brandCntFmt Brands A–Z)</h2>
      <p>Every brand below has its own dedicated, fast-loading price-list page with full SKU tables and instant WhatsApp stock checks.</p>
      <div class="brand-grid">
$($BrandLinksAllHtml.ToString())
      </div>
    </div>
  </section>

$SharedFooterHtml

  <div class="quote-bar" id="quoteBar">
    <div class="quote-bar-top">
      <div class="quote-summary">
        Quote Armoury Crate (<span id="quoteCount" style="font-size:15px;margin:0;">0</span> items):
        <span id="quoteTotal">R0</span> <small style="color:var(--text-muted);font-weight:400;text-transform:none;">Incl. 15% VAT</small>
      </div>
      <div class="quote-actions">
        <button type="button" class="btn-secondary" id="toggleDrawerBtn">Inspect / Edit Crate</button>
        <a href="#" target="_blank" rel="noopener" class="btn-wa-send" id="sendWhatsappQuoteBtn">Verify Stock via WhatsApp &rarr;</a>
        <a href="#" class="btn-secondary" id="sendEmailQuoteBtn">Email Quote</a>
      </div>
    </div>
    <div class="quote-items-drawer" id="quoteDrawer"></div>
  </div>

  <script>window.DEFAULT_VIEW_MODE = "grid";</script>
  <script src="/assets/full-data.js"></script>
  <script src="/assets/app.js"></script>
</body>
</html>
"@
[System.IO.File]::WriteAllText((Join-Path $DistDir "index.html"), $indexHtml, [System.Text.Encoding]::UTF8)

# 7. Streamlined Embeddable Badger Air Sport Page (badger.html — clean iframe embed for badgerairsport.co.za!)
$badgerEmbedHtml = @"
<!DOCTYPE html>
<html lang="en-ZA">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Badger Air Sport — Special-Order Airgun, Optics &amp; Range Price List</title>
  <link rel="icon" type="image/png" href="$FavUrl" />
  <link rel="stylesheet" href="/assets/styles.css" />
</head>
<body class="embed-badger">
  <div id="toastMsg" class="toast-msg"></div>
  <main class="armoury-wrap" id="armoury">
    <div class="cat-shell">
      <header class="embed-header">
        <div>
          <div class="eyebrow-tag"><span class="eyebrow-dot"></span>Official Badger Air Sport Special-Order Desk &bull; $badgerCntFmt SKUs</div>
          <h1>Special-Order Airgun, Optics, Mounts &amp; Range Catalogue</h1>
          <p>Search live South African retail prices (Incl. 15% VAT) across Nightforce, Sightron, Swampfox, Audere, Warne, Gamo genuine spares, Weihrauch, Daystate, Bore Tech, and Birchwood Casey.</p>
        </div>
      </header>

      <section class="controls-bar">
        <div class="search-wrap">
          <input type="text" id="searchInput" class="search-input" placeholder="Search Brand, Part #, Thread (1/2x20) or Calibre (4.5mm, 5.5mm)..." autocomplete="off" />
          <span class="kbd-hint" id="kbdHint">Press /</span>
          <button type="button" id="clearSearchBtn" class="clear-btn">Clear</button>
        </div>
        <select id="brandSelect" class="select-input">
          <option value="">All Airgun &amp; Optics Brands</option>
        </select>
        <select id="sortSelect" class="select-input">
          <option value="brand">Sort: Brand (A–Z)</option>
          <option value="price-asc">Price: Low to High</option>
          <option value="price-desc">Price: High to Low</option>
        </select>
        <div class="view-toggle">
          <button type="button" class="view-btn" id="viewGridBtn">Cards</button>
          <button type="button" class="view-btn active" id="viewTableBtn">Table</button>
        </div>
      </section>

      <section class="filter-strip">
        <div class="pill-row" id="categoryPills"></div>
        <div class="pill-row" id="topBrandPills"></div>
      </section>

      <div class="results-meta">
        <span id="resultsCountText">Loading catalogue...</span>
        <span>Looking for Reloading, Brass, Knives or Holsters? Visit <a href="/index.html" target="_blank" rel="noopener"><strong>BadgerShooting.co.za ($fullCntFmt SKUs) &rarr;</strong></a></span>
      </div>

      <div class="cards-grid" id="cardsGrid" style="display:none;"></div>

      <div class="table-wrap" id="tableWrap">
        <table>
          <thead>
            <tr>
              <th class="col-brand">Brand &amp; SKU</th>
              <th>Product Description</th>
              <th class="col-price">Retail (Incl. VAT)</th>
              <th class="col-actions">Quote / WhatsApp</th>
            </tr>
          </thead>
          <tbody id="catalogueBody"></tbody>
        </table>
      </div>

      <div class="load-more-wrap" id="loadMoreWrap" style="display:none;">
        <button type="button" class="btn-load-more" id="loadMoreBtn">Show More Products</button>
      </div>
    </div>
  </main>

  <div class="quote-bar" id="quoteBar">
    <div class="quote-bar-top">
      <div class="quote-summary">
        Special-Order Quote (<span id="quoteCount" style="font-size:15px;margin:0;">0</span> items):
        <span id="quoteTotal">R0</span> <small style="color:var(--text-muted);font-weight:400;text-transform:none;">Incl. VAT</small>
      </div>
      <div class="quote-actions">
        <button type="button" class="btn-secondary" id="toggleDrawerBtn">View / Edit Items</button>
        <a href="#" target="_blank" rel="noopener" class="btn-wa-send" id="sendWhatsappQuoteBtn">Confirm Stock via WhatsApp &rarr;</a>
        <a href="#" class="btn-secondary" id="sendEmailQuoteBtn">Email Quote</a>
      </div>
    </div>
    <div class="quote-items-drawer" id="quoteDrawer"></div>
  </div>

  <script>window.DEFAULT_VIEW_MODE = "table";</script>
  <script src="/assets/badger-data.js"></script>
  <script src="/assets/app.js"></script>
</body>
</html>
"@
[System.IO.File]::WriteAllText((Join-Path $DistDir "badger.html"), $badgerEmbedHtml, [System.Text.Encoding]::UTF8)

# 8. robots.txt & sitemap.xml
$sitemapSlugs = $AllBrandGroups | ForEach-Object { $_.Group[0].BrandSlug }
$smSb = New-Object System.Text.StringBuilder
[void]$smSb.AppendLine('<?xml version="1.0" encoding="UTF-8"?>')
[void]$smSb.AppendLine('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">')
[void]$smSb.AppendLine("  <url><loc>$SiteOrigin/</loc></url>")
[void]$smSb.AppendLine("  <url><loc>$SiteOrigin/badger.html</loc></url>")
foreach ($sl in $sitemapSlugs) {
    [void]$smSb.AppendLine("  <url><loc>$SiteOrigin/brands/$sl.html</loc></url>")
}
[void]$smSb.AppendLine('</urlset>')
[System.IO.File]::WriteAllText((Join-Path $DistDir "sitemap.xml"), $smSb.ToString(), [System.Text.Encoding]::UTF8)
[System.IO.File]::WriteAllText((Join-Path $DistDir "robots.txt"), "User-agent: *`nAllow: /`nSitemap: $SiteOrigin/sitemap.xml`n", [System.Text.Encoding]::UTF8)

# 9. Pack ZIP
if (Test-Path $ZipPath) { Remove-Item -Force $ZipPath }
$zipStream = [System.IO.File]::Open($ZipPath, [System.IO.FileMode]::Create)
$zipArch   = New-Object System.IO.Compression.ZipArchive($zipStream, [System.IO.Compression.ZipArchiveMode]::Create)
try {
    $allFiles = Get-ChildItem -Path $DistDir -Recurse -File
    foreach ($f in $allFiles) {
        $relPath = $f.FullName.Substring($DistDir.Length + 1).Replace('\', '/')
        $entry   = $zipArch.CreateEntry($relPath, [System.IO.Compression.CompressionLevel]::Optimal)
        $entryStream = $entry.Open()
        $fileBytes   = [System.IO.File]::ReadAllBytes($f.FullName)
        $entryStream.Write($fileBytes, 0, $fileBytes.Length)
        $entryStream.Close()
    }
}
finally {
    $zipArch.Dispose()
    $zipStream.Close()
}

Write-Host ("Built {0} BadgerShooting.co.za files into {1} ({2} KB)" -f $allFiles.Count, $ZipPath, [Math]::Round((Get-Item $ZipPath).Length / 1KB, 1)) -ForegroundColor Green
