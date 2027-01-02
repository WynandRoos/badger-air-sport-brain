/*******************************************************************************
 * Badger Air Sport (Pty) Ltd — Category-Gated Compliant Product Feed (Velo)
 * File path in Wix Editor (Dev Mode -> Backend): backend/http-functions.js
 *
 * PURPOSE:
 * Automatically synchronizes ONLY products placed in the dedicated hidden Wix
 * Store category "External Ad Sync - Safe Gear" to Google Merchant Center,
 * Meta (Facebook & Instagram) Commerce Manager, Pinterest, and Microsoft Ads —
 * protected by a 4-layer Dangerous Products (Weapons / Silencers / Ammo) firewall.
 *
 * LIVE ENDPOINTS ONCE PUBLISHED:
 * 1. Google Merchant Center Feed (RSS 2.0 XML — Clean .xml Filename):
 *    https://www.badgerairsport.co.za/_functions/channelFeed/google-feed.xml
 *
 * 2. Meta (Facebook & Instagram) Catalog Feed (RSS 2.0 XML):
 *    https://www.badgerairsport.co.za/_functions/channelFeed/meta-feed.xml?channel=meta
 *
 * 3. Tab-Separated Values (TSV — Clean .tsv Filename):
 *    https://www.badgerairsport.co.za/_functions/channelFeed/google-feed.tsv?format=tsv
 *
 * 4. Live Compliance & Sync Audit JSON (Human Diagnostic View):
 *    https://www.badgerairsport.co.za/_functions/channelFeedAudit
 *
 * 100% Built-In Wix Classic Velo Modules — ZERO npm package installs required:
 * - wix-http-functions (ok, serverError)
 * - wix-data           (Stores/Products on CATALOG_V1)
 *******************************************************************************/

import { ok, badRequest, serverError, response } from 'wix-http-functions';
import { elevate } from 'wix-auth';
import { secrets } from 'wix-secrets-backend.v2';
import wixData from 'wix-data';
import { getPublicLeaderboardBundle, executeAdminRpcAction } from 'backend/truescore.web';

const SITE_BASE_URL = 'https://www.badgerairsport.co.za';
const DEFAULT_BRAND = 'Badger Air Sport';
const DEFAULT_GOOGLE_CATEGORY = 'Sporting Goods > Outdoor Recreation';

/**
 * Dedicated hidden Wix Store Category: "External Ad Sync - Safe Gear"
 * Only visible products explicitly ticked into this category are eligible to sync.
 */
const SAFE_SYNC_COLLECTION_ID = '492ebada-a231-4096-82a3-baa53c7f03b4';

/**
 * Layer 2 Hard-Block Category IDs (Badger Air Sport Catalog V1):
 * Even if someone accidentally ticks "External Ad Sync - Safe Gear" on a rifle,
 * moderator, or tin of pellets/slugs, membership in ANY of these collections
 * immediately blocks the item from leaving Wix.
 */
const RESTRICTED_COLLECTION_IDS = [
  'dd9834fa-9bca-f2e2-e416-c26df25e5ccb', // Air Rifles
  'b518f8dc-a10d-97ba-707e-0c91cc1a39f4', // PCP Air Rifles
  'af6ef644-532b-a52d-7435-ca87002f9ed4', // Springer & Piston Air Rifles
  'b43d9d7e-44b5-dfca-889d-6ab0bb30b55e', // Pre - Loved Rifles
  '14800ee2-2532-c1c1-0e40-c9bd5b9e5996', // Silencers / Moderator
  '7e05a2db-0736-c2c6-8828-84ada6ef7fee', // Pellets & Slugs
  'e86dd3a5-69da-40a8-b09b-5a1d9bba4aaa', // Air Rifle Slugs
  'adf4e2fe-0edc-4d86-abb9-17039c25f2e6', // Forge & Field (Slugs)
  'f0f9eb5f-b408-7b86-246a-65517d85aab2'  // Rifle Scopes & Rings (flagged as weapon optics on Meta/GMC)
];

/**
 * Curated policy-safe overrides for flagship non-weapon SKUs whose organic Wix
 * SEO copy mentions PCP air rifles on the website. Keeps rich SEO on-site while
 * serving 100% policy-clean titles and descriptions to Google & Meta.
 */
const CURATED_SAFE_OVERRIDES = {
  '300-bar-cylinder-fills': {
    title: '300-Bar Carbon Scuba & Breathing-Air Cylinder Fills',
    description:
      'Instant 300-bar high-pressure moisture-filtered carbon cylinder refills at Badger Air Sport, Northcliff Country Club, Randburg (Johannesburg). Fast while-you-wait fills for 6L, 6.8L, 9L, and 10L 300-bar cylinders.',
    productType: 'High-Pressure Air Equipment > 300-Bar Cylinder Fills'
  },
  '300-bar-cylinder-6-fill-pass-pay-for-5-get-1-free': {
    title: '300-Bar Carbon Cylinder 6-Fill Pass (Pay for 5, Get 1 Free)',
    description:
      'Prepaid 6-fill pass for moisture-filtered 300-bar scuba and carbon fibre high-pressure cylinder refills at Badger Air Sport, Northcliff Country Club, 1 Fir Drive, Randburg.',
    productType: 'High-Pressure Air Equipment > 300-Bar Cylinder Fills'
  },
  '9l-carbon-fibre-cylinder': {
    title: '9L 300-Bar Carbon Fibre High-Pressure Charging Cylinder',
    description:
      'Ultra-lightweight 9L 300-bar carbon fibre high-pressure charging cylinder with integrated pressure gauge, DIN 300 valve, and high-pressure foster whip hose. Available in Northcliff, Randburg or couriered nationwide across South Africa.',
    productType: 'High-Pressure Air Equipment > 300-Bar Carbon Fibre Cylinders'
  },
  '6-8l-carbon-fibre-cylinder-with-filling-station': {
    title: '6.8L 300-Bar Carbon Fibre Cylinder with Filling Station',
    description:
      'Portable 6.8L 300-bar carbon fibre high-pressure cylinder complete with integrated filling station, pressure gauge, bleed valve, and high-pressure fill whip. Available in Northcliff, Randburg or shipped nationwide.',
    productType: 'High-Pressure Air Equipment > 300-Bar Carbon Fibre Cylinders'
  },
  'tuxing-300bar-compressor': {
    title: 'Tuxing 300-Bar Twin-Cylinder High-Pressure Air Compressor',
    description:
      'Heavy-duty Tuxing 300-bar twin-cylinder water- and fan-cooled high-pressure air compressor for filling 6.8L and 9L carbon fibre dive and sport cylinders at home or on site.',
    productType: 'High-Pressure Air Equipment > 300-Bar Compressors'
  },
  'labradar-lx-doppler-radar-chronograph': {
    title: 'Labradar LX Compact Doppler Radar Chronograph',
    description:
      'Pocket-sized Doppler radar velocity chronograph for precision target sports, measuring speed, extreme spread (ES), and standard deviation (SD) in any lighting condition.',
    productType: 'Range Telemetry > Doppler Radar Chronographs'
  }
};

/**
 * Layer 3A — URL Slug Blocker:
 * Ad-platform crawlers inspect the URL path itself. If the product slug contains
 * a restricted weapon/silencer/ammo term, the product cannot be advertised safely.
 */
const RESTRICTED_SLUG_REGEX =
  /(?:^|[-_])(rifle|rifles|airgun|airguns|gun|guns|pistol|pistols|firearm|weapon|silencer|silencers|moderator|moderators|suppressor|suppressors|pellet|pellets|slug|slugs|ammo|ammunition|sniper|tactical|bullpup|carbine|barrel|magazine|scope|scopes)(?:$|[-_])/i;

/**
 * Layer 3B — Restricted Product Identity Blocker (Raw Product Name):
 * Catches weapons, moderators, barrels, internal action parts, scopes, and ammo
 * even if they were never added to one of RESTRICTED_COLLECTION_IDS.
 */
const HARD_BLOCKED_PRODUCT_IDENTITY_REGEX =
  /\b(silencer|silencers|moderator|moderators|suppressor|suppressors|shroud|pellet|pellets|slug|slugs|ammo|ammunition|hollow[\s-]*point|pistol|pistols|revolver|bullpup|carbine|barrel|liner|magazine|cocking|trigger|sniper|tactical|riflescope|reticle|red\s*dot|tuned\s*rig|starter\s*rig|competition\s*setup|5\.5\s*mm|4\.5\s*mm|6\.35\s*mm|7\.62\s*mm|\.177\b|\.20\b|\.22\b|\.25\b|\.30\b)\b/i;

const STANDALONE_RIFLE_IDENTITY_REGEX =
  /\b(air\s*rifle|pcp\s*rifle|springer\s*rifle|hunting\s*rifle)\b/i;

const SAFE_EQUIPMENT_NOUN_REGEX =
  /\b(cylinder|cylinders|fill|fills|filling|compressor|compressors|chronograph|chronographs|radar|tripod|tripods|clamp|rest|rests|rangefinder|anemometer|wind\s*meter|pressure\s*gauge|whip|coupler|adapter|plug|compressor)\b/i;

/**
 * Layer 4 — Final Outgoing Copy Firewall:
 * Zero-tolerance check on the final sanitized title, description, and product_type.
 * If ANY restricted trigger word remains, the item is quarantined instead of emitted.
 */
const FINAL_FORBIDDEN_OUTPUT_REGEX =
  /\b(rifle|rifles|airgun|airguns|pcpair|gun|guns|firearm|firearms|weapon|weapons|pistol|pistols|revolver|silencer|silencers|moderator|moderators|suppressor|suppressors|ammo|ammunition|pellet|pellets|slug|slugs|hollow[\s-]*point|sniper|tactical|ballistic|muzzle|caliber|calibre|bullpup|carbine)\b/i;

// ============================================================================
// PUBLIC HTTP ENDPOINTS
// ============================================================================

/**
 * GET / HEAD /_functions/channelFeed[/google-feed.xml | /meta-feed.xml | /google-feed.tsv]
 * Exporting both get_channelFeed and use_channelFeed ensures HTTP HEAD preflight
 * checks from Google Merchant Center & Meta Commerce Manager return 200 OK.
 */
export async function get_channelFeed(request) {
  return handleChannelFeedRequest(request);
}

export async function use_channelFeed(request) {
  return handleChannelFeedRequest(request);
}

async function handleChannelFeedRequest(request) {
  try {
    const query = request && request.query ? request.query : {};
    const pathSegment =
      request && Array.isArray(request.path) && request.path.length > 0
        ? String(request.path.join('/')).toLowerCase()
        : '';

    const isMetaFromPath = pathSegment.includes('meta');
    const isTsvFromPath = pathSegment.endsWith('.tsv') || pathSegment.endsWith('.txt');

    const channel =
      String(query.channel || (isMetaFromPath ? 'meta' : 'google')).toLowerCase() === 'meta'
        ? 'meta'
        : 'google';
    const format =
      String(query.format || (isTsvFromPath ? 'tsv' : 'xml')).toLowerCase() === 'tsv'
        ? 'tsv'
        : 'xml';

    const evaluation = await loadAndEvaluateFeedItems(channel);

    if (format === 'tsv') {
      const tsvBody = renderTsvFeed(evaluation.approved, channel);
      return ok({
        headers: {
          'Content-Type': 'text/tab-separated-values; charset=utf-8',
          'Cache-Control': 'public, max-age=900'
        },
        body: tsvBody
      });
    }

    const xmlBody = renderXmlFeed(evaluation.approved, channel);
    return ok({
      headers: {
        'Content-Type': 'application/xml; charset=utf-8',
        'Cache-Control': 'public, max-age=900'
      },
      body: xmlBody
    });
  } catch (err) {
    console.error('[channelFeed] Fatal error:', err);
    return serverError({
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({
        ok: false,
        error: err && err.message ? err.message : String(err)
      })
    });
  }
}

/**
 * GET /_functions/channelFeedAudit
 * Human-readable JSON audit showing approved products vs blocked/quarantined SKUs.
 */
export async function get_channelFeedAudit(request) {
  try {
    const query = request && request.query ? request.query : {};
    const channel = String(query.channel || 'google').toLowerCase() === 'meta' ? 'meta' : 'google';
    const evaluation = await loadAndEvaluateFeedItems(channel);

    const report = {
      ok: true,
      generatedAt: new Date().toISOString(),
      channel,
      syncCategory: {
        name: 'External Ad Sync - Safe Gear',
        collectionId: SAFE_SYNC_COLLECTION_ID
      },
      endpoints: {
        googleXml: SITE_BASE_URL + '/_functions/channelFeed?channel=google',
        metaXml: SITE_BASE_URL + '/_functions/channelFeed?channel=meta',
        googleTsv: SITE_BASE_URL + '/_functions/channelFeed?channel=google&format=tsv'
      },
      counts: {
        candidatesInSyncCategory: evaluation.totalCandidates,
        approvedForSync: evaluation.approved.length,
        quarantinedByFirewall: evaluation.blocked.length
      },
      approvedItems: evaluation.approved,
      quarantinedItems: evaluation.blocked
    };

    return ok({
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store'
      },
      body: JSON.stringify(report, null, 2)
    });
  } catch (err) {
    console.error('[channelFeedAudit] Fatal error:', err);
    return serverError({
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({
        ok: false,
        error: err && err.message ? err.message : String(err)
      })
    });
  }
}

// ============================================================================
// CORE DATA & COMPLIANCE ENGINE
// ============================================================================

async function fetchAllProductsByCollectionIds(collectionIds) {
  const allItems = [];
  const pageSize = 100;
  let offset = 0;

  while (true) {
    const res = await wixData
      .query('Stores/Products')
      .hasSome('collections', collectionIds)
      .limit(pageSize)
      .skip(offset)
      .find({ suppressAuth: true });

    const batch = res && Array.isArray(res.items) ? res.items : [];
    allItems.push(...batch);

    if (batch.length < pageSize || allItems.length >= 1000) {
      break;
    }
    offset += pageSize;
  }

  return allItems;
}

async function loadAndEvaluateFeedItems(channel) {
  const [candidateProducts, restrictedProducts] = await Promise.all([
    fetchAllProductsByCollectionIds([SAFE_SYNC_COLLECTION_ID]),
    fetchAllProductsByCollectionIds(RESTRICTED_COLLECTION_IDS)
  ]);

  const restrictedIdSet = new Set(
    restrictedProducts.map((p) => p && p._id).filter(Boolean)
  );

  const approved = [];
  const blocked = [];

  for (const product of candidateProducts) {
    if (!product || !product._id) continue;

    const decision = evaluateProductForFeed(product, restrictedIdSet, channel);
    if (decision.ok) {
      approved.push(decision.feedItem);
    } else {
      blocked.push({
        productId: product._id,
        sku: String(product.sku || '').trim(),
        slug: product.slug || '',
        rawName: product.name || '',
        reason: decision.reason
      });
    }
  }

  approved.sort((a, b) => a.id.localeCompare(b.id));
  return {
    totalCandidates: candidateProducts.length,
    approved,
    blocked
  };
}

function evaluateProductForFeed(product, restrictedIdSet, channel = 'google') {
  // Hidden / draft check
  if (product.visible === false) {
    return { ok: false, reason: 'HIDDEN_PRODUCT: Product visibility is false.' };
  }

  // Digital / subscription check (unsupported by GMC & Meta Shops)
  if (product.productType && String(product.productType).toLowerCase() === 'digital') {
    return { ok: false, reason: 'DIGITAL_PRODUCT: Google & Meta catalogs require physical goods.' };
  }

  // Layer 2: Restricted Wix Store Collection check
  if (restrictedIdSet && restrictedIdSet.has(product._id)) {
    return {
      ok: false,
      reason: 'RESTRICTED_CATEGORY: Product also belongs to a restricted Rifle, Silencer, Scope, or Slugs/Pellets category.'
    };
  }

  const slug = String(product.slug || '').trim();
  if (!slug) {
    return { ok: false, reason: 'MISSING_SLUG: Product has no URL slug.' };
  }

  // Layer 3A: URL slug must not contain weapon/ammo words
  if (RESTRICTED_SLUG_REGEX.test(slug)) {
    return {
      ok: false,
      reason: `RESTRICTED_URL_SLUG: URL slug "${slug}" contains a weapon/silencer/ammo trigger term.`
    };
  }

  const rawName = decodeHtmlEntities(stripHtml(String(product.name || ''))).trim();
  const rawDesc = decodeHtmlEntities(stripHtml(String(product.description || ''))).trim();
  const curated = CURATED_SAFE_OVERRIDES[slug] || null;

  // Layer 3B: Restricted product identity check (for uncurated items)
  if (!curated) {
    const identityMatch = rawName.match(HARD_BLOCKED_PRODUCT_IDENTITY_REGEX);
    if (identityMatch) {
      return {
        ok: false,
        reason: `RESTRICTED_PRODUCT_IDENTITY: Product title contains restricted weapon/ammo/part term "${identityMatch[0]}".`
      };
    }

    if (STANDALONE_RIFLE_IDENTITY_REGEX.test(rawName) && !SAFE_EQUIPMENT_NOUN_REGEX.test(rawName)) {
      return {
        ok: false,
        reason: 'RESTRICTED_WEAPON_TITLE: Product title identifies an air rifle rather than non-weapon equipment.'
      };
    }
  }

  // Price validation
  const basePrice = Number(product.price);
  if (!Number.isFinite(basePrice) || basePrice <= 0) {
    return { ok: false, reason: 'INVALID_PRICE: Product price must be greater than R0.00.' };
  }
  const discPrice = Number(product.discountedPrice);
  const hasSale = Number.isFinite(discPrice) && discPrice > 0 && discPrice < basePrice;

  // Image resolution (wix:image://v1/... -> https://static.wixstatic.com/media/...)
  const imageLink = resolvePublicMediaUrl(product.mainMedia, product.mediaItems);
  if (!imageLink) {
    return { ok: false, reason: 'MISSING_IMAGE: Product has no valid public image URL.' };
  }

  // Build policy-clean title & description
  const cleanTitle = truncateText(
    curated ? curated.title : sanitizePolicyCopy(rawName),
    150
  );
  const rawCandidateDesc = curated
    ? curated.description
    : sanitizePolicyCopy(rawDesc || rawName);
  const cleanDescription = truncateText(
    rawCandidateDesc.length >= 30
      ? rawCandidateDesc
      : `${cleanTitle} — available from Badger Air Sport at Northcliff Country Club, Randburg, Johannesburg or shipped nationwide across South Africa.`,
    4500
  );
  const productType = curated
    ? curated.productType
    : inferSafeProductType(cleanTitle);

  // Layer 4: Final zero-tolerance scan on outgoing text
  const combinedOutgoing = `${cleanTitle} || ${cleanDescription} || ${productType}`;
  const leakedMatch = combinedOutgoing.match(FINAL_FORBIDDEN_OUTPUT_REGEX);
  if (leakedMatch) {
    return {
      ok: false,
      reason: `FIREWALL_QUARANTINE: Outgoing copy still contained restricted trigger word "${leakedMatch[0]}".`
    };
  }

  const rawSku = String(product.sku || '').trim();
  const skuCode = rawSku || `BAS-${String(product._id).slice(0, 8).toUpperCase()}`;
  // Wix's native Meta Pixel sends product._id (GUID) in content_ids, whereas Google Merchant Center prefers SKU
  const feedId = channel === 'meta' ? String(product._id) : skuCode;
  const currency = String(product.currency || 'ZAR').trim().toUpperCase() || 'ZAR';
  const inStockBool = product.inStock !== false;
  const availability =
    channel === 'meta'
      ? inStockBool
        ? 'in stock'
        : 'out of stock'
      : inStockBool
        ? 'in_stock'
        : 'out_of_stock';

  const productLink = product.productPageUrl
    ? SITE_BASE_URL + (String(product.productPageUrl).startsWith('/') ? product.productPageUrl : '/' + product.productPageUrl)
    : `${SITE_BASE_URL}/product-page/${slug}`;

  const rawBrand = sanitizePolicyCopy(String(product.brand || '').trim());
  const cleanBrand =
    rawBrand && !FINAL_FORBIDDEN_OUTPUT_REGEX.test(rawBrand) ? rawBrand : DEFAULT_BRAND;

  return {
    ok: true,
    feedItem: {
      id: feedId,
      wixProductId: product._id,
      title: cleanTitle,
      description: cleanDescription,
      link: productLink,
      image_link: imageLink,
      availability,
      price: `${basePrice.toFixed(2)} ${currency}`,
      sale_price: hasSale ? `${discPrice.toFixed(2)} ${currency}` : '',
      condition: 'new',
      brand: cleanBrand,
      identifier_exists: 'no',
      mpn: skuCode,
      google_product_category: DEFAULT_GOOGLE_CATEGORY,
      product_type: productType,
      ships_from_country: 'ZA'
    }
  };
}

// ============================================================================
// SANITIZATION, MEDIA & SERIALIZATION HELPERS
// ============================================================================

function sanitizePolicyCopy(text) {
  if (!text) return '';
  return String(text)
    // Multi-word phrases first so grammar stays natural
    .replace(/\bpcp\s*air\s*rifles?\b/gi, 'high-pressure pneumatic equipment')
    .replace(/\bpcpair\s*rifles?\b/gi, 'high-pressure pneumatic equipment')
    .replace(/\bair\s*rifles?\b/gi, 'precision target equipment')
    .replace(/\bair\s*guns?\b/gi, 'high-pressure pneumatic equipment')
    .replace(/\bairguns?\b/gi, 'high-pressure pneumatic equipment')
    .replace(/\bpcp\s*rifles?\b/gi, 'high-pressure pneumatic systems')
    .replace(/\bgun's\b/gi, "equipment's")
    .replace(/\brifle's\b/gi, "system's")
    .replace(/\brifles?\b/gi, 'target equipment')
    .replace(/\bguns?\b/gi, 'equipment')
    .replace(/\bmuzzle\s+velocity\b/gi, 'launch velocity')
    .replace(/\bballistic\b/gi, 'velocity')
    .replace(/\btactical\b/gi, 'field')
    .replace(/\bsniper\b/gi, 'long-range')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function inferSafeProductType(cleanTitle) {
  const lower = String(cleanTitle || '').toLowerCase();
  if (lower.includes('fill')) return 'High-Pressure Air Equipment > 300-Bar Cylinder Fills';
  if (lower.includes('compressor')) return 'High-Pressure Air Equipment > 300-Bar Compressors';
  if (lower.includes('cylinder')) return 'High-Pressure Air Equipment > 300-Bar Carbon Fibre Cylinders';
  if (lower.includes('chronograph') || lower.includes('radar')) {
    return 'Range Telemetry > Doppler Radar Chronographs';
  }
  if (lower.includes('tripod') || lower.includes('clamp') || lower.includes('rest')) {
    return 'Outdoor Target Sport Equipment > Tripods & Precision Rests';
  }
  return 'Outdoor Target Sport Equipment > Precision Accessories';
}

function resolvePublicMediaUrl(mainMedia, mediaItems) {
  const candidates = [];
  if (typeof mainMedia === 'string' && mainMedia.trim()) {
    candidates.push(mainMedia.trim());
  } else if (mainMedia && typeof mainMedia === 'object' && mainMedia.src) {
    candidates.push(String(mainMedia.src).trim());
  }

  if (Array.isArray(mediaItems)) {
    for (const m of mediaItems) {
      if (m && m.src && String(m.type || 'Image').toLowerCase() === 'image') {
        candidates.push(String(m.src).trim());
      }
    }
  }

  for (const raw of candidates) {
    if (/^https?:\/\//i.test(raw)) {
      return raw;
    }
    // Wix Velo URI format: wix:image://v1/<mediaId>/<filename>#originWidth=W&originHeight=H
    const wixImgMatch = raw.match(/^wix:image:\/\/v1\/([^/#?]+)/i);
    if (wixImgMatch && wixImgMatch[1]) {
      const mediaId = wixImgMatch[1];
      // Automatically transcode .webp uploads to universal JPEG so Meta Commerce Manager never rejects WebP
      if (/\.webp$/i.test(mediaId)) {
        const wMatch = raw.match(/originWidth=(\d+)/i);
        const hMatch = raw.match(/originHeight=(\d+)/i);
        const w = wMatch ? Math.min(Math.max(parseInt(wMatch[1], 10), 500), 1600) : 1200;
        const h = hMatch ? Math.min(Math.max(parseInt(hMatch[1], 10), 500), 1600) : 1200;
        return `https://static.wixstatic.com/media/${mediaId}/v1/fit/w_${w},h_${h},q_90/file.jpg`;
      }
      return `https://static.wixstatic.com/media/${mediaId}`;
    }
  }

  return null;
}

function stripHtml(html) {
  return String(html || '')
    .replace(/<\/(p|li|div|h[1-6]|tr)>/gi, ' ')
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function decodeHtmlEntities(str) {
  return String(str || '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&ndash;/gi, '-')
    .replace(/&mdash;/gi, '—')
    .replace(/\u200b/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function truncateText(str, maxLen) {
  const clean = String(str || '').trim();
  if (clean.length <= maxLen) return clean;
  return clean.slice(0, maxLen - 1).trimEnd() + '…';
}

function escapeXml(val) {
  return String(val == null ? '' : val)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function cleanTsvCell(val) {
  return String(val == null ? '' : val)
    .replace(/[\t\r\n]+/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function renderXmlFeed(items, channel) {
  const xmlItems = items
    .map((item) => {
      const lines = [
        '    <item>',
        `      <g:id>${escapeXml(item.id)}</g:id>`,
        `      <g:title>${escapeXml(item.title)}</g:title>`,
        `      <g:description>${escapeXml(item.description)}</g:description>`,
        `      <g:link>${escapeXml(item.link)}</g:link>`,
        `      <g:image_link>${escapeXml(item.image_link)}</g:image_link>`,
        `      <g:availability>${escapeXml(item.availability)}</g:availability>`,
        `      <g:price>${escapeXml(item.price)}</g:price>`
      ];
      if (item.sale_price) {
        lines.push(`      <g:sale_price>${escapeXml(item.sale_price)}</g:sale_price>`);
      }
      lines.push(
        `      <g:condition>${escapeXml(item.condition)}</g:condition>`,
        `      <g:brand>${escapeXml(item.brand)}</g:brand>`,
        `      <g:identifier_exists>${escapeXml(item.identifier_exists)}</g:identifier_exists>`,
        `      <g:mpn>${escapeXml(item.mpn)}</g:mpn>`,
        `      <g:google_product_category>${escapeXml(item.google_product_category)}</g:google_product_category>`,
        `      <g:product_type>${escapeXml(item.product_type)}</g:product_type>`
      );
      if (channel === 'google') {
        lines.push(`      <g:ships_from_country>${escapeXml(item.ships_from_country)}</g:ships_from_country>`);
      }
      lines.push('    </item>');
      return lines.join('\n');
    })
    .join('\n');

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">',
    '  <channel>',
    '    <title>Badger Air Sport — High-Pressure Air &amp; Range Telemetry Catalog</title>',
    `    <link>${SITE_BASE_URL}</link>`,
    '    <description>Policy-compliant non-weapon high-pressure air cylinders, compressors, and Doppler telemetry equipment from Badger Air Sport, Northcliff Country Club, Randburg.</description>',
    xmlItems,
    '  </channel>',
    '</rss>'
  ].join('\n');
}

function renderTsvFeed(items, channel) {
  const columns = [
    'id',
    'title',
    'description',
    'link',
    'image_link',
    'availability',
    'price',
    'sale_price',
    'condition',
    'brand',
    'identifier_exists',
    'mpn',
    'google_product_category',
    'product_type'
  ];
  if (channel === 'google') {
    columns.push('ships_from_country');
  }

  const header = columns.join('\t');
  const rows = items.map((item) => columns.map((col) => cleanTsvCell(item[col])).join('\t'));
  return [header, ...rows].join('\n');
}

// ============================================================================
// BADGER TRUESCORE MOBILE PWA ENDPOINTS
// - GET  /_functions/truescoreRankings?year=2026
// - POST /_functions/truescoreShooterSync
// - POST /_functions/truescorePracticeLog
// ============================================================================

const TRUESCORE_CORS_HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type'
};

export function options_truescoreRankings() {
  return response({ status: 204, headers: TRUESCORE_CORS_HEADERS });
}

export function options_truescoreShooterSync() {
  return response({ status: 204, headers: TRUESCORE_CORS_HEADERS });
}

export function options_truescorePracticeLog() {
  return response({ status: 204, headers: TRUESCORE_CORS_HEADERS });
}

export function options_truescoreAdminRpc() {
  return response({ status: 204, headers: TRUESCORE_CORS_HEADERS });
}

function constantTimeEquals(a, b) {
  const sa = String(a || '');
  const sb = String(b || '');
  if (!sa || !sb || sa.length !== sb.length) return false;
  let diff = 0;
  for (let i = 0; i < sa.length; i += 1) {
    diff |= sa.charCodeAt(i) ^ sb.charCodeAt(i);
  }
  return diff === 0;
}

export async function post_truescoreAdminRpc(request) {
  try {
    const body = await request.body.json();
    const providedKey = String(body?.adminKey || '').trim();
    if (!providedKey || providedKey.length < 12) {
      return ok({
        headers: TRUESCORE_CORS_HEADERS,
        body: JSON.stringify({ ok: false, error: 'Enter your valid TRUESCORE_ADMIN_KEY to unlock live standalone mode.' })
      });
    }

    let expectedKey = '';
    try {
      const elevatedGetSecretValue = elevate(secrets.getSecretValue);
      const secRes = await elevatedGetSecretValue('TRUESCORE_ADMIN_KEY');
      // wix-secrets-backend.v2 getSecretValue returns { value: "..." }
      const rawVal =
        secRes && typeof secRes === 'object'
          ? secRes.value ?? secRes.secret?.value ?? ''
          : secRes;
      expectedKey = String(rawVal || '').trim();
    } catch (_secErr) {
      return ok({
        headers: TRUESCORE_CORS_HEADERS,
        body: JSON.stringify({
          ok: false,
          error: 'Secret TRUESCORE_ADMIN_KEY not found in Wix Secrets Manager. Add TRUESCORE_ADMIN_KEY in Wix Dashboard -> Developer Tools -> Secrets Manager.'
        })
      });
    }

    if (!expectedKey || expectedKey.length < 12 || !constantTimeEquals(providedKey, expectedKey)) {
      return ok({
        headers: TRUESCORE_CORS_HEADERS,
        body: JSON.stringify({ ok: false, error: 'Invalid TRUESCORE_ADMIN_KEY. Check Wix Secrets Manager and try again.' })
      });
    }

    const result = await executeAdminRpcAction(body?.action, body?.payload || {});
    return ok({
      headers: TRUESCORE_CORS_HEADERS,
      body: JSON.stringify({ ok: true, result })
    });
  } catch (err) {
    return ok({
      headers: TRUESCORE_CORS_HEADERS,
      body: JSON.stringify({ ok: false, error: err?.message || String(err) })
    });
  }
}

export async function get_truescoreRankings(request) {
  try {
    const seasonYear = Number(request?.query?.year || 0);
    const shootSlug = String(request?.query?.shoot || '');
    const data = await getPublicLeaderboardBundle({ seasonYear, shootSlug });
    const cacheCtrl = data?.liveShootSlug
      ? 'public, max-age=15, stale-while-revalidate=30'
      : 'public, max-age=120, stale-while-revalidate=600';
    return ok({
      headers: {
        ...TRUESCORE_CORS_HEADERS,
        'Cache-Control': cacheCtrl
      },
      body: JSON.stringify({ ok: true, data })
    });
  } catch (err) {
    return serverError({
      headers: TRUESCORE_CORS_HEADERS,
      body: JSON.stringify({ ok: false, error: err?.message || String(err) })
    });
  }
}

export async function post_truescoreShooterSync(request) {
  try {
    const body = await request.body.json();
    const shooterNumber = Number(body.shooterNumber || 0);
    const email = String(body.email || '').trim().toLowerCase();
    if (!shooterNumber || !email) {
      return badRequest({
        headers: TRUESCORE_CORS_HEADERS,
        body: JSON.stringify({ ok: false, error: 'Enter your #10xx Shooter Number and registered email.' })
      });
    }

    const sRes = await wixData
      .query('TrueScoreShooters')
      .eq('shooterNumber', shooterNumber)
      .limit(1)
      .find({ suppressAuth: true });
    const shooter = sRes.items?.[0];
    if (!shooter) {
      return badRequest({
        headers: TRUESCORE_CORS_HEADERS,
        body: JSON.stringify({ ok: false, error: `Shooter #${shooterNumber} not found.` })
      });
    }

    const storedEmail = String(shooter.email || '').trim().toLowerCase();
    if (storedEmail && storedEmail !== email) {
      return badRequest({
        headers: TRUESCORE_CORS_HEADERS,
        body: JSON.stringify({ ok: false, error: 'Email does not match the email linked to this Shooter ID.' })
      });
    }

    const logsRes = await wixData
      .query('TrueScorePracticeLogs')
      .eq('shooterNumber', shooterNumber)
      .descending('_createdDate')
      .limit(50)
      .find({ suppressAuth: true });

    let rifles = [];
    try { rifles = JSON.parse(shooter.riflesJson || '[]'); } catch (_e) { rifles = []; }
    if (!rifles.length && shooter.defaultRifle) {
      rifles = [{
        id: 'rig_1',
        rigClass: 'OPEN',
        label: 'Primary Rig',
        rifleModel: shooter.defaultRifle,
        calibreMm: shooter.defaultCalibre || '5.5',
        pelletSlug: shooter.defaultPellet || ''
      }];
    }

    return ok({
      headers: TRUESCORE_CORS_HEADERS,
      body: JSON.stringify({
        ok: true,
        shooter: {
          shooterNumber: shooter.shooterNumber,
          fullName: shooter.fullName,
          club: shooter.club,
          division: shooter.division,
          isLeftHanded: Boolean(shooter.isLeftHanded),
          rifles
        },
        practiceLogs: logsRes.items || []
      })
    });
  } catch (err) {
    return serverError({
      headers: TRUESCORE_CORS_HEADERS,
      body: JSON.stringify({ ok: false, error: err?.message || String(err) })
    });
  }
}

export async function post_truescorePracticeLog(request) {
  try {
    const body = await request.body.json();
    const shooterNumber = Number(body.shooterNumber || 0);
    const email = String(body.email || '').trim().toLowerCase();
    if (!shooterNumber || !email) {
      return badRequest({
        headers: TRUESCORE_CORS_HEADERS,
        body: JSON.stringify({ ok: false, error: 'Shooter Number and email are required to sync to Wix.' })
      });
    }

    const sRes = await wixData
      .query('TrueScoreShooters')
      .eq('shooterNumber', shooterNumber)
      .limit(1)
      .find({ suppressAuth: true });
    const shooter = sRes.items?.[0];
    if (!shooter) {
      return badRequest({ headers: TRUESCORE_CORS_HEADERS, body: JSON.stringify({ ok: false, error: 'Shooter not found.' }) });
    }
    const storedEmail = String(shooter.email || '').trim().toLowerCase();
    if (storedEmail && storedEmail !== email) {
      return badRequest({ headers: TRUESCORE_CORS_HEADERS, body: JSON.stringify({ ok: false, error: 'Email mismatch.' }) });
    }

    const hasTarget = Number(body.totalScore || 0) > 0 || Number(body.groupMm || 0) > 0;
    const hasChrony = Number(body.chronyShotsCount || 0) > 0 || Number(body.chronyAvgFps || 0) > 0;
    const logType = hasTarget && hasChrony ? 'COMBINED' : hasChrony ? 'CHRONY_ONLY' : 'TARGET_25M';

    const saved = await wixData.insert(
      'TrueScorePracticeLogs',
      {
        shooterNumber,
        shooterName: shooter.fullName,
        wixMemberId: shooter.wixMemberId || '',
        sessionDate: String(body.sessionDate || new Date().toISOString().slice(0, 10)).slice(0, 10),
        logType,
        rigId: String(body.rigId || ''),
        rigClass: String(body.rigClass || 'OPEN'),
        rifleModel: String(body.rifleModel || shooter.defaultRifle || ''),
        calibreMm: String(body.calibreMm || shooter.defaultCalibre || '5.5'),
        pelletSlug: String(body.pelletSlug || shooter.defaultPellet || ''),
        pelletWeightGr: Number(body.pelletWeightGr || 0),
        distanceM: Number(body.distanceM || 25),
        totalScore: Number(body.totalScore || 0),
        xCount: Number(body.xCount || 0),
        firstMiss: Number(body.firstMiss || 25),
        groupMm: Number(body.groupMm || 0),
        bullScoresJson: typeof body.bullScoresJson === 'string' ? body.bullScoresJson : JSON.stringify(body.bullScores || []),
        cardImageUrl: '',
        chronyAvgFps: Number(body.chronyAvgFps || 0),
        chronyEsFps: Number(body.chronyEsFps || 0),
        chronySdFps: Number(body.chronySdFps || 0),
        chronyEnergyFpe: Number(body.chronyEnergyFpe || 0),
        chronyEnergyJoules: Number(body.chronyEnergyJoules || 0),
        chronyShotsCount: Number(body.chronyShotsCount || 0),
        chronyShotsJson: typeof body.chronyShotsJson === 'string' ? body.chronyShotsJson : JSON.stringify(body.chronyShots || []),
        weatherSummary: String(body.weatherSummary || ''),
        airDensityKgM3: Number(body.airDensityKgM3 || 0),
        notes: String(body.notes || '')
      },
      { suppressAuth: true }
    );

    return ok({ headers: TRUESCORE_CORS_HEADERS, body: JSON.stringify({ ok: true, saved }) });
  } catch (err) {
    return serverError({
      headers: TRUESCORE_CORS_HEADERS,
      body: JSON.stringify({ ok: false, error: err?.message || String(err) })
    });
  }
}
