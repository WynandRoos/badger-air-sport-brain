# =============================================================================
# Multi-Supplier Pricelist Normalizer, SA FCA Filter & Catalogue Generator
# Supports: Stonewolf / ISS (SW) + Nicholas Yale (NY) + Standard CSV/XLSX
# =============================================================================
$ErrorActionPreference = "Stop"
Add-Type -AssemblyName System.IO.Compression.FileSystem

$EngineRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
$ConfigPath = Join-Path $EngineRoot "suppliers-config.json"
$InputDir   = Join-Path $EngineRoot "input-pricelists"
$OutputDir  = Join-Path $EngineRoot "output-feeds"
$ProtoDir   = Join-Path $EngineRoot "live-prototypes"

New-Item -ItemType Directory -Force -Path $OutputDir | Out-Null
New-Item -ItemType Directory -Force -Path $ProtoDir  | Out-Null

$Config = Get-Content -Raw -Path $ConfigPath -Encoding UTF8 | ConvertFrom-Json

$MarginFrac = [double]$Config.pricing.trueMarginPercent / 100.0
$VatMult    = 1.0 + ([double]$Config.pricing.vatPercent / 100.0)
$RoundStep  = [double]$Config.pricing.roundUpToNearestRand
$MinProfit  = [double]$Config.pricing.minimumGrossProfitExclRand

$BrandFixes = @{}
foreach ($p in $Config.brandFixes.PSObject.Properties) {
    $BrandFixes[$p.Name.Trim().ToUpper()] = $p.Value
}

$NyPrefixes = @{}
if ($Config.nicholasYalePrefixes) {
    foreach ($p in $Config.nicholasYalePrefixes.PSObject.Properties) {
        $NyPrefixes[$p.Name.Trim().ToUpper()] = $p.Value
    }
}

$BlockedClasses = [System.Collections.Generic.HashSet[string]]::new([System.StringComparer]::OrdinalIgnoreCase)
foreach ($c in $Config.fcaCompliance.blockedClasses) { [void]$BlockedClasses.Add($c.Trim()) }

$BucketAMap = @{}
foreach ($grp in $Config.bucketACategories.PSObject.Properties) {
    foreach ($cls in $grp.Value) {
        $BucketAMap[$cls.Trim().ToUpper()] = $grp.Name
    }
}

$BucketBMap = @{}
foreach ($grp in $Config.bucketBCategories.PSObject.Properties) {
    foreach ($cls in $grp.Value) {
        $BucketBMap[$cls.Trim().ToUpper()] = $grp.Name
    }
}

$UpperTokens = [System.Collections.Generic.HashSet[string]]::new([System.StringComparer]::OrdinalIgnoreCase)
@(
    'PCP','CO2','FAC','HP','XR','BRK','HW','HW100','HW100T','HW110','HW44','HW30','HW50','HW77','HW97','HW95','HW80',
    'UNF','UNEF','MOA','MRAD','MIL','FFP','SFP','HD','ED','LRF','IR','NV','II','III','IV','VI','NX8','NXS','ATACR','SHV',
    'XTR','RT-6','AR','AR15','AR-15','AR10','AR-10','AK','AKM','AK47','M4','M16','NATO','BLK','FDE','OD','ODG','CAMO',
    'JSB','H&N','ATN','GRS','MTM','SKB','JPW','S&W','B725','B525','A-BOLT','X-BOLT','HPBT','VLD','ELD','XTP','FMJ','LR',
    'WSM','PRC','ARC','WIN','REM','RND','RD','PC','PCS','STD','XL','XXL','3XL','LED','USB','AC','DC','PRO','GEN','LA','SA',
    'O/U','BDC','PSR','IGT','CAA','HKS','OSG','M&P','MOS','TPI','PSI','AICS'
) | ForEach-Object { [void]$UpperTokens.Add($_) }

function Format-BrandName([string]$raw) {
    if ([string]::IsNullOrWhiteSpace($raw)) { return "" }
    $clean = ($raw -replace '\s+', ' ').Trim()
    $upper = $clean.ToUpper()
    if ($BrandFixes.ContainsKey($upper)) { return $BrandFixes[$upper] }
    if ($clean -cmatch '[a-z]') { return $clean } # Already mixed case from NY prefix map
    $ti = (Get-Culture).TextInfo
    $titled = $ti.ToTitleCase($clean.ToLower())
    if ($clean.Length -le 3 -and $clean -cmatch '^[A-Z0-9.&]+$') { return $clean }
    return $titled
}

function Get-Slug([string]$text) {
    return ($text.ToLower() -replace '&', 'and' -replace '[^a-z0-9]+', '-' -replace '^-+|-+$', '')
}

function Expand-NyShorthand([string]$desc) {
    $s = ($desc -replace '\s+', ' ').Trim()
    # Strip Nicholas Yale ZZ clearance prefix on brand words
    $s = $s -replace '^(?i)ZZ\s*(GAMO|LYMAN|BC|CAT|TAC STAR|NEGRINI|SW|HORNADY)', '$1'
    # Expand common distributor shorthand at start of description
    $s = $s -replace '^(?i)GAMOP\b', 'GAMO SPARE'
    $s = $s -replace '^(?i)LEEP\b', 'LEE SPARE'
    $s = $s -replace '^(?i)LYMANP\b', 'LYMAN SPARE'
    $s = $s -replace '^(?i)BC\b', 'BIRCHWOOD CASEY'
    $s = $s -replace '^(?i)SFOX\b', 'SWAMPFOX'
    $s = $s -replace '^(?i)CHRONYP\b', 'SHOOTING CHRONY'
    $s = $s -replace '^(?i)STEALTH S\b', 'STEALTH'
    $s = $s -replace '^(?i)TIMNEY TR\b', 'TIMNEY TRIGGER'
    $s = $s -replace '^(?i)TAURUSP\b', 'TAURUS SPARE'
    $s = $s -replace '^(?i)FABARMP\b', 'FABARM SPARE'
    $s = $s -replace '^(?i)SW P\b', 'S&W SPARE'
    $s = $s -replace '^(?i)PANZERP\b', 'PANZER SPARE'
    $s = $s -replace '^(?i)SARP\b', 'SAR SPARE'
    $s = $s -replace '^(?i)ROSSIP\b', 'ROSSI SPARE'
    $s = $s -replace '^(?i)GLOCK\s*P\b', 'GLOCK SPARE'
    $s = $s -replace '^(?i)BERGARAP?\s+P\b', 'BERGARA SPARE'
    $s = $s -replace '^(?i)BERGARAP\b', 'BERGARA SPARE'
    $s = $s -replace '^(?i)BOITOP\b', 'BOITO SPARE'
    $s = $s -replace '^(?i)WIN BUL\b', 'WINCHESTER BULLETS'
    $s = $s -replace '^(?i)SWIFT BUL\b', 'SWIFT BULLETS'
    $s = $s -replace '^(?i)LAPUA BUL\b', 'LAPUA BULLETS'
    $s = $s -replace '^(?i)RED MOOSE BUL\b', 'RED MOOSE BULLETS'
    $s = $s -replace '^(?i)KL\b', 'BALLISTOL / KLEVER'
    return $s
}

function Clean-Description([string]$raw, [ref]$minQtyOut, [string]$unitCode = "") {
    $minQtyOut.Value = 1
    if ([string]::IsNullOrWhiteSpace($raw)) { return "" }
    $s = ($raw -replace '\s+', ' ').Trim()

    if ($s -match '\(\s*MIN(?:IMUM)?\s*(?:ORDER\s*)?QTY\s*[:=]?\s*(\d+)\s*\)') {
        $minQtyOut.Value = [int]$Matches[1]
        $s = ($s -replace '\(\s*MIN(?:IMUM)?\s*(?:ORDER\s*)?QTY\s*[:=]?\s*\d+\s*\)', '').Trim()
    }

    $words = $s -split ' '
    $outWords = New-Object System.Collections.Generic.List[string]
    foreach ($w in $words) {
        if ([string]::IsNullOrWhiteSpace($w)) { continue }
        $core = $w.Trim('(', ')', ',', '[', ']')
        if ($UpperTokens.Contains($core)) {
            $outWords.Add($w.ToUpper())
        }
        elseif ($core -match '^\d+(\.\d+)?(MM|CM|M|GR|G|KG|LB|OZ|ML|L|IN|FT|BAR|PSI)$') {
            $formatted = [regex]::Replace($w, '(?i)(MM|CM|M|GR|G|KG|LB|OZ|ML|L|IN|FT|BAR|PSI)\b', { param($m) $m.Value.ToLower() })
            $outWords.Add($formatted)
        }
        elseif ($core -match '^\d+([/xX-]\d+)+') {
            $formatted = $w -replace '(\d)[X](\d)', '$1x$2'
            $outWords.Add($formatted)
        }
        elseif ($core -match '[0-9]' -and $core.Length -le 6) {
            $outWords.Add($w.ToUpper())
        }
        else {
            $lower = $w.ToLower()
            $titled = [regex]::Replace($lower, '(^|[-/(])([a-z])', { param($m) $m.Groups[1].Value + $m.Groups[2].Value.ToUpper() })
            $outWords.Add($titled)
        }
    }
    $res = ($outWords -join ' ') -replace '\s+', ' '

    # Append unit pack size when Nicholas Yale sells wholesale sleeves/bulk packs
    $u = $unitCode.Trim().ToUpper()
    if ($u -eq '10T' -and $res -notmatch '10\s*Tin') {
        $res = "$res — Sleeve of 10 Tins"
    }
    elseif ($u -eq '1000' -and $res -notmatch '1000') {
        $res = "$res (Pack of 1000)"
    }
    elseif ($u -eq '100' -and $res -notmatch '\b100\b') {
        $res = "$res (Pack of 100)"
    }
    return $res
}

function Resolve-NicholasYaleMeta([string]$code, [string]$desc) {
    $pfx = ""
    if ($code -match '^([A-Za-z0-9]+)-') {
        $pfx = $Matches[1].ToUpper()
    }
    $brand = "Nicholas Yale"
    $cls   = "NY_PARTS_MAGS_TRIGGERS"
    $url   = ""

    if ($pfx -and $NyPrefixes.ContainsKey($pfx)) {
        $meta  = $NyPrefixes[$pfx]
        $brand = $meta.brand
        $cls   = $meta.class
        $url   = $meta.url
    }
    elseif ($code -match '^XFAB') {
        $brand = "Fabarm"
        $cls   = if ($desc -match 'BAG|CASE') { "NY_CASES_AND_PROTECTION" } else { "NY_PARTS_MAGS_TRIGGERS" }
        $url   = "https://www.fabarm.com/"
    }
    elseif ($code -match '^ZZRLY') {
        $brand = "Lyman"
        $cls   = "NY_RELOADING"
        $url   = "https://www.lymanproducts.com/"
    }
    elseif ($code -match '^ZZXBN') {
        $brand = "Bianchi"
        $cls   = "NY_HOLSTERS_DEFENSE"
        $url   = ""
    }

    $du = $desc.ToUpper()

    # Smart sub-routing for multi-category NY prefixes
    if ($pfx -eq 'BC') {
        if ($du -match '\bTARGET\b|\bSHOOT-N-C\b') { $cls = "NY_BIPODS_RESTS_TARGETS" }
    }
    elseif ($pfx -eq 'ALL') {
        if ($du -match 'SHOTGUN SHELL') { $cls = "NY_RELOADING" }
    }
    elseif ($pfx -eq 'Y') {
        if ($du -match 'PCP.*COMPRESSOR|300BAR') { $cls = "NY_PCP_COMPRESSORS" }
        elseif ($du -match '\bCO2\b') { $cls = "NY_AIRGUNS_AND_SPARES" }
        elseif ($du -match '\bBIPOD') { $cls = "NY_BIPODS_RESTS_TARGETS" }
        elseif ($du -match '\bEAR\s+(MUFF|PLUG)') { $cls = "NY_CASES_AND_PROTECTION" }
        elseif ($du -match 'FLANNELETTE|WAX TREATED CLOTH') { $cls = "NY_CLEANING" }
        elseif ($du -match 'SLINGSHOT|STOOL|SEAT STICK') { $cls = "NY_OUTDOOR_LIGHTING" }
    }
    elseif ($pfx -eq 'T') {
        # Block complete Troy centrefire/9mm rifles & carbines
        if ($du -match '\bP/A RIFLE\b|\bCARBINE\b|\bLRBHO\b') { $cls = "FCA_BLOCKED" }
    }

    # Additional FCA firearm-component check on centrefire/handgun spare parts prefixes
    if ($cls -eq "NY_PARTS_MAGS_TRIGGERS") {
        if ($du -match '\bBARREL\b' -and $du -notmatch 'RIB FOR BARREL|BARREL LINK|BARREL NUT|BARREL CLEAN|BARREL/MAG|BARREL BAND') {
            $cls = "FCA_BLOCKED"
        }
        elseif ($du -match '\bSLIDE\b' -and $du -notmatch 'SLIDE CATCH|SLIDE STOP|SLIDE LOCK|CARTRIDGE SLIDE|SLIDE RELEASE|SLIDE COVER') {
            $cls = "FCA_BLOCKED"
        }
        elseif ($du -match '\bBOLT\b' -and $du -notmatch 'BOLT RELEASE|BOLT STOP|BOLT HANDLE|BOLT RECOIL LEVER|BOLT CATCH') {
            $cls = "FCA_BLOCKED"
        }
    }

    return @{ Brand = $brand; Class = $cls; Url = $url; Prefix = $pfx }
}

function Get-NormalizedMfgSku([string]$supplierCode, [string]$sku) {
    $s = $sku.Trim().ToUpper()
    if ($supplierCode -eq 'NY' -and $s -match '^[A-Z0-9]+-(.+)$') {
        $s = $Matches[1]
    }
    return ($s -replace '[^A-Z0-9]', '')
}

function Read-XlsxRows([string]$filePath, [int]$sheetIdx, [int]$headerRow) {
    $zip = [System.IO.Compression.ZipFile]::OpenRead($filePath)
    try {
        $ss = @()
        $ssEntry = $zip.GetEntry('xl/sharedStrings.xml')
        if ($ssEntry) {
            $sr = New-Object System.IO.StreamReader($ssEntry.Open(), [System.Text.Encoding]::UTF8)
            $ssXml = [xml]$sr.ReadToEnd()
            $sr.Close()
            $ss = $ssXml.sst.si | ForEach-Object {
                if ($null -ne $_.t) {
                    if ($_.t -is [string]) { $_.t } else { $_.t.'#text' }
                } elseif ($_.r) {
                    ($_.r | ForEach-Object { if ($_.t -is [string]) { $_.t } else { $_.t.'#text' } }) -join ''
                } else { '' }
            }
        }
        $sheetEntry = $zip.GetEntry("xl/worksheets/sheet$sheetIdx.xml")
        $sr2 = New-Object System.IO.StreamReader($sheetEntry.Open(), [System.Text.Encoding]::UTF8)
        $sXml = [xml]$sr2.ReadToEnd()
        $sr2.Close()

        $parsedRows = New-Object System.Collections.Generic.List[hashtable]
        foreach ($r in $sXml.worksheet.sheetData.row) {
            $rNum = [int]$r.r
            if ($rNum -le $headerRow) { continue }
            $rowMap = @{ '_row' = $rNum }
            foreach ($c in $r.c) {
                $colLetters = ($c.r -replace '\d+', '')
                $v = $c.v
                if ($c.t -eq 's' -and $null -ne $v -and $v -ne '') {
                    $v = $ss[[int]$v]
                } elseif ($c.t -eq 'inlineStr') {
                    $v = $c.is.t
                }
                $rowMap[$colLetters] = [string]$v
            }
            $parsedRows.Add($rowMap)
        }
        return $parsedRows
    }
    finally {
        $zip.Dispose()
    }
}

$CandidateApproved = New-Object System.Collections.Generic.List[pscustomobject]
$ExcludedList      = New-Object System.Collections.Generic.List[pscustomobject]

foreach ($sup in $Config.suppliers) {
    $files = Get-ChildItem -Path $InputDir -Filter $sup.filePattern -File -ErrorAction SilentlyContinue
    foreach ($file in $files) {
        Write-Host "Processing [$($sup.supplierName)] -> $($file.Name)..." -ForegroundColor Cyan
        if ($sup.format -eq 'xlsx') {
            $rawRows = Read-XlsxRows -filePath $file.FullName -sheetIdx ([int]$sup.sheetIndex) -headerRow ([int]$sup.headerRow)
            foreach ($r in $rawRows) {
                $rawSku  = ([string]$r[$sup.columns.sku]).Trim()
                $rawDesc = ([string]$r[$sup.columns.description]).Trim()
                $rawCost = ([string]$r[$sup.columns.costExcl]).Trim()
                $rawUnit = if ($sup.columns.unit) { ([string]$r[$sup.columns.unit]).Trim() } else { "" }

                if ([string]::IsNullOrWhiteSpace($rawSku) -or [string]::IsNullOrWhiteSpace($rawDesc)) { continue }

                $rawBrand = ""
                $rawClass = ""
                $rawUrl   = ""

                if ($sup.layout -eq "nicholas_yale") {
                    $nyMeta   = Resolve-NicholasYaleMeta -code $rawSku -desc $rawDesc
                    $rawBrand = $nyMeta.Brand
                    $rawClass = $nyMeta.Class
                    $rawUrl   = $nyMeta.Url
                    $rawDesc  = Expand-NyShorthand $rawDesc
                } else {
                    $rawBrand = ([string]$r[$sup.columns.brand]).Trim()
                    $rawClass = ([string]$r[$sup.columns.category]).Trim()
                    $rawUrl   = ([string]$r[$sup.columns.url]).Trim()
                }

                if ($rawBrand -match 'PLEASE NOTE|GRAND TOTAL|SUBJECT TO CHANGE') { continue }
                $costVal = 0.0
                if (-not [double]::TryParse($rawCost, [System.Globalization.NumberStyles]::Any, [System.Globalization.CultureInfo]::InvariantCulture, [ref]$costVal)) { continue }
                if ($costVal -le 0) { continue }

                $brandClean = Format-BrandName $rawBrand
                $minQty = 1
                $titleClean = Clean-Description -raw $rawDesc -minQtyOut ([ref]$minQty) -unitCode $rawUnit
                $classUpper = $rawClass.ToUpper()
                $descUpper  = $rawDesc.ToUpper()

                # --- SA FCA COMPLIANCE GATE ---
                $excludeReason = $null
                if ($BlockedClasses.Contains($classUpper)) {
                    $excludeReason = "FCA Blocked Category ($rawClass)"
                }
                elseif ($classUpper -notmatch 'AIR RIFLE|AIRGUN|CLEANING|SCOPE|OPTIC') {
                    foreach ($kw in $Config.fcaCompliance.blockedPartKeywords) {
                        if ($descUpper -match $kw) {
                            $excludeReason = "FCA Regulated Component Keyword ($kw)"
                            break
                        }
                    }
                }
                if (-not $excludeReason -and ($classUpper -match '^AIR RIFLE|NY_AIRGUNS') -and $descUpper -notmatch 'PELLET|TARGET|PISTOL|MAGAZINE|ADAPTER|O-RING|SPRING|SEAL|SIGHT|SILENCER') {
                    if ($descUpper -match $Config.fcaCompliance.largeBoreAirgunRegex) {
                        $excludeReason = "FCA Review: Large-Bore (>5.5mm) Air Rifle"
                    }
                }

                $sellExcl = $costVal / (1.0 - $MarginFrac)
                if (($sellExcl - $costVal) -lt $MinProfit) {
                    $sellExcl = $costVal + $MinProfit
                }
                $grossProfit = [Math]::Round($sellExcl - $costVal, 2)
                $retailExact = [Math]::Round($sellExcl * $VatMult, 2)
                $retailRound = if ($RoundStep -gt 0) { [int]([Math]::Ceiling($retailExact / $RoundStep) * $RoundStep) } else { [int][Math]::Round($retailExact, 0) }

                if ($excludeReason) {
                    $ExcludedList.Add([pscustomobject]@{
                        SupplierCode    = $sup.supplierCode
                        SupplierName    = $sup.supplierName
                        Brand           = $brandClean
                        SKU             = $rawSku
                        RawDescription  = $rawDesc
                        SupplierClass   = $rawClass
                        CostExcl        = [Math]::Round($costVal, 2)
                        ExclusionReason = $excludeReason
                    })
                    continue
                }

                $bucket = "Bucket B - Sister Outdoor Site"
                $cleanCategory = "General Outdoor & Shooting"

                if ($BucketAMap.ContainsKey($classUpper)) {
                    if ($brandClean -eq 'Byrna' -and $descUpper -notmatch 'CO2') {
                        $bucket = "Bucket B - Sister Outdoor Site"
                        $cleanCategory = "Self-Defense, Holsters & Safes"
                    } else {
                        $bucket = "Bucket A - Badger Air Sport"
                        $cleanCategory = $BucketAMap[$classUpper]
                    }
                }
                elseif ($BucketBMap.ContainsKey($classUpper)) {
                    $bucket = "Bucket B - Sister Outdoor Site"
                    $cleanCategory = $BucketBMap[$classUpper]
                }

                $bSlug = Get-Slug $brandClean
                $dedupKey = "$bSlug|" + (Get-NormalizedMfgSku -supplierCode $sup.supplierCode -sku $rawSku)

                $CandidateApproved.Add([pscustomobject]@{
                    _DedupKey       = $dedupKey
                    CatalogRef      = "$($sup.supplierCode)-$rawSku"
                    SupplierCode    = $sup.supplierCode
                    Brand           = $brandClean
                    BrandSlug       = $bSlug
                    SKU             = $rawSku
                    CleanTitle      = $titleClean
                    Category        = $cleanCategory
                    SupplierClass   = $rawClass
                    Bucket          = $bucket
                    MinOrderQty     = $minQty
                    CostExcl        = [Math]::Round($costVal, 2)
                    SellExcl        = [Math]::Round($sellExcl, 2)
                    GrossProfitExcl = $grossProfit
                    RetailInclExact = $retailExact
                    RetailInclVAT   = $retailRound
                    BrandWebsite    = $rawUrl
                })
            }
        }
    }
}

# Cross-Supplier Deduplication: keep lowest CostExcl when BrandSlug + MfgSKU match
$DedupDict = @{}
$DuplicatesRemoved = 0
foreach ($item in $CandidateApproved) {
    $k = $item._DedupKey
    if ($DedupDict.ContainsKey($k)) {
        $DuplicatesRemoved++
        if ($item.CostExcl -lt $DedupDict[$k].CostExcl) {
            $DedupDict[$k] = $item
        }
    } else {
        $DedupDict[$k] = $item
    }
}

$AllApprovedSorted = $DedupDict.Values | Select-Object * -ExcludeProperty _DedupKey | Sort-Object Brand, CleanTitle
$BucketASorted     = $AllApprovedSorted | Where-Object { $_.Bucket -like "Bucket A*" }
$ExcludedSorted    = $ExcludedList | Sort-Object ExclusionReason, Brand, SKU

$CsvBadger   = Join-Path $OutputDir "1-badger-air-sport-special-orders.csv"
$CsvSister   = Join-Path $OutputDir "2-sister-site-full-unregulated-catalogue.csv"
$CsvExcluded = Join-Path $OutputDir "3-excluded-fca-audit-log.csv"
$CsvBrands   = Join-Path $OutputDir "4-brand-seo-summary.csv"

$BucketASorted     | Export-Csv -Path $CsvBadger   -NoTypeInformation -Encoding UTF8
$AllApprovedSorted | Export-Csv -Path $CsvSister   -NoTypeInformation -Encoding UTF8
$ExcludedSorted    | Export-Csv -Path $CsvExcluded -NoTypeInformation -Encoding UTF8

$BrandSummary = $AllApprovedSorted | Group-Object Brand | ForEach-Object {
    $items = $_.Group
    $bACount = ($items | Where-Object { $_.Bucket -like "Bucket A*" }).Count
    $bBCount = $items.Count - $bACount
    $minPrice = ($items | Measure-Object -Property RetailInclVAT -Minimum).Minimum
    $maxPrice = ($items | Measure-Object -Property RetailInclVAT -Maximum).Maximum
    $primaryTarget = if ($bACount -gt 0 -and $bBCount -eq 0) { "Badger Air Sport + Sister Site" } elseif ($bACount -gt 0) { "Split (Badger: $bACount / Sister: $bBCount)" } else { "Sister Outdoor Site Only" }
    [pscustomobject]@{
        Brand          = $_.Name
        BrandSlug      = $items[0].BrandSlug
        TotalSKUs      = $items.Count
        BadgerSKUs     = $bACount
        SisterOnlySKUs = $bBCount
        MinRetailIncl  = $minPrice
        MaxRetailIncl  = $maxPrice
        RecommendedHub = $primaryTarget
        SampleCategory = $items[0].Category
    }
} | Sort-Object TotalSKUs -Descending

$BrandSummary | Export-Csv -Path $CsvBrands -NoTypeInformation -Encoding UTF8

Write-Host ""
Write-Host "=== MULTI-SUPPLIER CONVERSION SUMMARY ===" -ForegroundColor Green
Write-Host ("Total Approved Unregulated SKUs : {0} (Deduplicated {1} overlapping SKUs)" -f $AllApprovedSorted.Count, $DuplicatesRemoved)
Write-Host (" -> Bucket A (Badger Air Sport) : {0} SKUs" -f $BucketASorted.Count)
Write-Host (" -> Bucket B (Sister Site Extra): {0} SKUs" -f ($AllApprovedSorted.Count - $BucketASorted.Count))
Write-Host ("Auto-Excluded SA FCA SKUs       : {0} SKUs" -f $ExcludedSorted.Count)
Write-Host ("Unique Approved Brands          : {0} Brands" -f $BrandSummary.Count)

$HtmlBuilder = Join-Path $EngineRoot "Build-HtmlPrototypes.ps1"
if (Test-Path $HtmlBuilder) {
    & $HtmlBuilder
}
