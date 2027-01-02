/*******************************************************************************
 * Badger Air Sport (Pty) Ltd — TrueScore Web Velo Backend Module (v1.0)
 * File path in Wix Editor (Dev Mode -> Backend): backend/truescore.web.js
 *
 * 100% Built-In Wix Velo Modules — ZERO npm package installs required:
 * - wix-web-module       (Permissions, webMethod)
 * - wix-auth             (elevate)
 * - wix-data             (TrueScore* CMS Collections)
 * - wix-members-backend  (currentMember — Single Sign-On & Admin role guard)
 * - wix-media.v2         (files.generateFileUploadUrl -> TrueScore Target Cards)
 * - wix-crm.v2           (contacts — Auto-match & create contacts)
 * - wix-loyalty.v2       (accounts — Badger Marksman Rewards earnPoints & balance)
 * - wix-events.v2        (wixEventsV2, guests — Club Shoot ticket/RSVP sync)
 *******************************************************************************/

import { Permissions, webMethod } from 'wix-web-module';
import { elevate } from 'wix-auth';
import { fetch } from 'wix-fetch';
import wixData from 'wix-data';
import { currentMember } from 'wix-members-backend';
import { files } from 'wix-media.v2';
import { contacts } from 'wix-crm.v2';
import { accounts } from 'wix-loyalty.v2';
import { wixEventsV2, guests } from 'wix-events.v2';

const COL_SHOOTERS = 'TrueScoreShooters';
const COL_SHOOTS = 'TrueScoreShoots';
const COL_REGS = 'TrueScoreRegistrations';
const COL_CARDS = 'TrueScoreCards';
const COL_CONFIG = 'TrueScoreSeasonConfig';
const COL_PRACTICE = 'TrueScorePracticeLogs';

const TRUESCORE_MEDIA_FOLDER_ID = '63fda076e60543fd8bfc2ff4735fa3ba';
const LOYALTY_APP_ID = '553c79f3-5625-4f38-b14b-ef7c0d1e87df';
const ADMIN_EMAILS = ['wynand@badgerairsport.co.za', 'sales@badgerairsport.co.za'];
const NORTHCLIFF_LAT = -26.135847;
const NORTHCLIFF_LON = 27.9647731;

// ============================================================================
// INTERNAL HELPERS (Multi-Rifle Locker & Northcliff Ballistic Weather)
// ============================================================================

function normalizeRifleLocker(rawRifles, shooterFallback = {}) {
  let parsed = safeJsonParse(rawRifles, []);
  if (!Array.isArray(parsed)) parsed = [];

  const cleaned = parsed
    .filter((r) => r && String(r.rifleModel || '').trim())
    .map((r, idx) => {
      const rigClass = ['SUB12', 'SUB20', 'OPEN', 'ANY'].includes(String(r.rigClass || '').toUpperCase())
        ? String(r.rigClass).toUpperCase()
        : 'OPEN';
      const calibreMm = ['4.5', '5.0', '5.5'].includes(String(r.calibreMm)) ? String(r.calibreMm) : '5.5';
      return {
        id: String(r.id || `rig_${idx + 1}`),
        label: String(r.label || `${rigClass === 'OPEN' ? 'Open / Unlimited' : rigClass} Rig`).trim(),
        rigClass,
        rifleModel: String(r.rifleModel || '').trim(),
        calibreMm,
        pelletSlug: String(r.pelletSlug || '').trim()
      };
    });

  if (cleaned.length === 0 && String(shooterFallback.defaultRifle || '').trim()) {
    cleaned.push({
      id: 'rig_1',
      label: 'Primary Rig',
      rigClass: 'OPEN',
      rifleModel: String(shooterFallback.defaultRifle).trim(),
      calibreMm: ['4.5', '5.0', '5.5'].includes(String(shooterFallback.defaultCalibre))
        ? String(shooterFallback.defaultCalibre)
        : '5.5',
      pelletSlug: String(shooterFallback.defaultPellet || '').trim()
    });
  }
  return cleaned;
}

function compassFromDeg(deg) {
  const dirs = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
  const idx = Math.round(((Number(deg) % 360) + 360) % 360 / 22.5) % 16;
  return dirs[idx];
}

async function fetchNorthcliffWeatherByDate(shootDate, isNight = false) {
  const dateStr = String(shootDate || '').slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return null;

  const todayMs = Date.now();
  const targetMs = new Date(`${dateStr}T10:00:00+02:00`).getTime();
  const diffDays = (targetMs - todayMs) / 86400000;

  // Beyond 16-day forecast horizon: weather not available yet
  if (diffDays > 15.5) {
    return null;
  }

  const hourlyVars =
    'temperature_2m,relative_humidity_2m,dew_point_2m,surface_pressure,pressure_msl,cloud_cover,precipitation,wind_speed_10m,wind_gusts_10m,wind_direction_10m';
  const useForecast = diffDays >= -4;
  const baseUrl = useForecast
    ? 'https://api.open-meteo.com/v1/forecast'
    : 'https://archive-api.open-meteo.com/v1/archive';
  const url =
    `${baseUrl}?latitude=${NORTHCLIFF_LAT}&longitude=${NORTHCLIFF_LON}` +
    `&start_date=${dateStr}&end_date=${dateStr}&hourly=${hourlyVars}&timezone=Africa%2FJohannesburg`;

  const res = await fetch(url, { method: 'get' });
  if (!res.ok) return null;
  const data = await res.json();
  const h = data?.hourly;
  if (!h || !Array.isArray(h.time)) return null;

  const targetHours = isNight
    ? ['18:00', '19:00', '20:00', '21:00']
    : ['08:00', '09:00', '10:00', '11:00', '12:00', '13:00'];

  const idxs = [];
  for (let i = 0; i < h.time.length; i += 1) {
    const t = String(h.time[i] || '');
    const hhmm = t.slice(11, 16);
    if (t.startsWith(dateStr) && targetHours.includes(hhmm) && h.temperature_2m[i] != null) {
      idxs.push(i);
    }
  }
  if (idxs.length === 0) return null;

  const avg = (arr) => arr.reduce((s, v) => s + Number(v || 0), 0) / arr.length;
  const temps = idxs.map((i) => Number(h.temperature_2m[i]));
  const hums = idxs.map((i) => Number(h.relative_humidity_2m[i]));
  const dews = idxs.map((i) => Number(h.dew_point_2m[i]));
  const spres = idxs.map((i) => Number(h.surface_pressure[i]));
  const mpres = idxs.map((i) => Number(h.pressure_msl[i]));
  const clouds = idxs.map((i) => Number(h.cloud_cover[i] || 0));
  const rains = idxs.map((i) => Number(h.precipitation[i] || 0));
  const wspd = idxs.map((i) => Number(h.wind_speed_10m[i] || 0));
  const wgst = idxs.map((i) => Number(h.wind_gusts_10m[i] || 0));
  const wdir = idxs.map((i) => Number(h.wind_direction_10m[i] || 0));

  const tempC = Math.round(avg(temps) * 10) / 10;
  const tempMinC = Math.round(Math.min(...temps) * 10) / 10;
  const tempMaxC = Math.round(Math.max(...temps) * 10) / 10;
  const humidityPct = Math.round(avg(hums));
  const dewPointC = Math.round(avg(dews) * 10) / 10;
  const stationPressureHpa = Math.round(avg(spres) * 10) / 10;
  const mslPressureHpa = Math.round(avg(mpres) * 10) / 10;
  const cloudCoverPct = Math.round(avg(clouds));
  const precipMm = Math.round(rains.reduce((s, v) => s + v, 0) * 10) / 10;
  const windKmh = Math.round(avg(wspd) * 10) / 10;
  const windGustKmh = Math.round(Math.max(...wgst) * 10) / 10;
  const windMs = Math.round((windKmh / 3.6) * 10) / 10;
  const windGustMs = Math.round((windGustKmh / 3.6) * 10) / 10;

  let sinSum = 0;
  let cosSum = 0;
  for (const d of wdir) {
    const rad = (d * Math.PI) / 180;
    sinSum += Math.sin(rad);
    cosSum += Math.cos(rad);
  }
  let windDeg = Math.round((Math.atan2(sinSum / wdir.length, cosSum / wdir.length) * 180) / Math.PI);
  if (windDeg < 0) windDeg += 360;
  const windDir = compassFromDeg(windDeg);

  // Humid Air Density & Highveld Density Altitude
  const es = 6.1078 * Math.pow(10, (7.5 * tempC) / (tempC + 237.3));
  const e = es * (humidityPct / 100);
  const pd = stationPressureHpa - e;
  const rho = (pd * 100) / (287.058 * (tempC + 273.15)) + (e * 100) / (461.495 * (tempC + 273.15));
  const airDensityKgM3 = Math.round(rho * 1000) / 1000;
  const relAirDensityPct = Math.round((rho / 1.225) * 1000) / 10;
  const densityAltitudeM = Math.round(44330 * (1 - Math.pow(rho / 1.225, 1 / 4.25588)));

  const windRating =
    windKmh < 7
      ? 'Calm'
      : windKmh < 15
        ? 'Light Breeze'
        : windKmh < 23
          ? 'Switchy Wind'
          : 'Gusty / Challenging';

  const mirageRating = isNight
    ? 'None (Night)'
    : cloudCoverPct < 35 && tempMaxC >= 22 && windKmh < 16
      ? 'High Scope Mirage'
      : cloudCoverPct < 65 && tempMaxC >= 18
        ? 'Moderate Mirage'
        : 'Low Mirage';

  const weather = {
    source: useForecast ? 'OPEN_METEO_FORECAST' : 'OPEN_METEO_ARCHIVE',
    window: isNight ? '18:00-21:00 SAST' : '08:00-13:00 SAST',
    elevationM: Math.round(Number(data.elevation || 1586)),
    tempC,
    tempMinC,
    tempMaxC,
    humidityPct,
    dewPointC,
    stationPressureHpa,
    mslPressureHpa,
    windKmh,
    windMs,
    windGustKmh,
    windGustMs,
    windDeg,
    windDir,
    windRating,
    cloudCoverPct,
    precipMm,
    airDensityKgM3,
    relAirDensityPct,
    densityAltitudeM,
    mirageRating
  };

  const summary = `${tempC}°C (${tempMinC}-${tempMaxC}°C) · Wind ${windKmh} km/h ${windDir} (gusts ${windGustKmh} km/h) · ${stationPressureHpa} hPa · Air Density ${airDensityKgM3} kg/m³ (${relAirDensityPct}%)`;
  return { weather, summary };
}

function safeJsonParse(raw, fallback) {
  if (!raw) return fallback;
  if (typeof raw === 'object') return raw;
  try {
    return JSON.parse(String(raw));
  } catch (_e) {
    return fallback;
  }
}

function normalizeName(str) {
  return String(str || '')
    .trim()
    .replace(/\s+/g, ' ')
    .toLowerCase();
}

function deterministicGuid(seed) {
  let h1 = 0xdeadbeef ^ seed.length;
  let h2 = 0x41c6ce57 ^ seed.length;
  let h3 = 0x9e3779b9 ^ seed.length;
  let h4 = 0x85ebca6b ^ seed.length;
  for (let i = 0; i < seed.length; i += 1) {
    const ch = seed.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
    h3 = Math.imul(h3 ^ ch, 2246822519);
    h4 = Math.imul(h4 ^ ch, 3266489917);
  }
  const hex = (n) => (n >>> 0).toString(16).padStart(8, '0');
  const raw = hex(h1) + hex(h2) + hex(h3) + hex(h4);
  return (
    raw.slice(0, 8) +
    '-' +
    raw.slice(8, 12) +
    '-4' +
    raw.slice(13, 16) +
    '-a' +
    raw.slice(17, 20) +
    '-' +
    raw.slice(20, 32)
  );
}

async function queryAllItems(collectionId, buildQueryFn) {
  const all = [];
  let skip = 0;
  const pageSize = 500;
  for (let page = 0; page < 20; page += 1) {
    let q = wixData.query(collectionId);
    if (buildQueryFn) {
      q = buildQueryFn(q);
    }
    const res = await q.skip(skip).limit(pageSize).find({ suppressAuth: true });
    const batch = res.items || [];
    for (const item of batch) {
      all.push(item);
    }
    if (batch.length < pageSize) break;
    skip += pageSize;
  }
  return all;
}

function defaultSeasonYear() {
  return Math.max(2027, new Date().getFullYear());
}

async function getSeasonConfig(seasonYear) {
  const yr = Number(seasonYear) || defaultSeasonYear();
  const res = await wixData
    .query(COL_CONFIG)
    .eq('seasonYear', yr)
    .limit(1)
    .find({ suppressAuth: true });

  if (res.items && res.items.length > 0) {
    return res.items[0];
  }
  return {
    seasonYear: yr,
    openBestN: 8,
    sub12BestN: 4,
    sub20BestN: 4,
    groupingBestN: 6,
    groupingMinShoots: 3,
    ptsShootComplete: 15,
    ptsPodium1: 50,
    ptsPodium2: 30,
    ptsPodium3: 20,
    ptsPersonalBest: 20,
    ptsPerfect250: 100,
    mediaFolderId: TRUESCORE_MEDIA_FOLDER_ID
  };
}

async function getNextShooterNumber() {
  const res = await wixData
    .query(COL_SHOOTERS)
    .descending('shooterNumber')
    .limit(1)
    .find({ suppressAuth: true });
  if (res.items && res.items.length > 0 && res.items[0].shooterNumber) {
    return Number(res.items[0].shooterNumber) + 1;
  }
  return 1001;
}

async function getCurrentMemberWithRole() {
  try {
    const member = await currentMember.getMember({ fieldsets: ['FULL'] });
    if (!member) return { member: null, isAdmin: false };
    let roles = [];
    try {
      roles = (await currentMember.getRoles()) || [];
    } catch (_e) {
      roles = [];
    }
    const email = String(member.loginEmail || '').trim().toLowerCase();
    const hasAdminRole = roles.some(
      (r) =>
        r &&
        (r.title === 'Admin' ||
          r._id === 'admin' ||
          String(r.title || '').toLowerCase().includes('admin') ||
          String(r.title || '').toLowerCase().includes('range officer'))
    );
    const isAdmin = hasAdminRole || ADMIN_EMAILS.includes(email);
    return { member, isAdmin };
  } catch (_err) {
    return { member: null, isAdmin: false };
  }
}

async function assertAdmin() {
  const { member, isAdmin } = await getCurrentMemberWithRole();
  if (!member || !isAdmin) {
    throw new Error('Admin access required. Please sign in with a Badger Air Sport Admin account.');
  }
  return member;
}

function toPublicWixMediaUrl(rawUrlOrId) {
  const s = String(rawUrlOrId || '').trim();
  if (!s) return '';
  if (s.startsWith('https://') || s.startsWith('http://')) return s;
  const match = s.match(/^wix:image:\/\/v1\/([^/#?]+)/);
  if (match) {
    return `https://static.wixstatic.com/media/${match[1]}`;
  }
  return `https://static.wixstatic.com/media/${s}`;
}

// ============================================================================
// 1. PUBLIC & SEASON LEADERBOARDS (Open, Sub-12, Sub-20, Grouping + Match View)
// ============================================================================

function isSandboxShoot(shoot) {
  if (!shoot) return false;
  return (
    String(shoot.status || '').toUpperCase() === 'SANDBOX' ||
    /^sandbox[-_]/i.test(String(shoot.shootSlug || ''))
  );
}

async function loadAllWixLoyaltyAccountsSafe() {
  try {
    const elevatedSearch = elevate(accounts.searchAccounts);
    const all = [];
    let cursor = '';
    for (let page = 0; page < 10; page += 1) {
      const paging = cursor ? { limit: 100, cursor } : { limit: 100 };
      const res = await elevatedSearch({ cursorPaging: paging });
      const batch = res?.accounts || [];
      for (const acc of batch) all.push(acc);
      if (!res?.pagingMetadata?.hasNext || !res?.pagingMetadata?.cursors?.next || batch.length === 0) {
        break;
      }
      cursor = res.pagingMetadata.cursors.next;
    }
    return all;
  } catch (_e) {
    return [];
  }
}

function buildLoyaltyTotalsMap({ shooters, shoots, cards, seasonConfig, seasonYear, wixLoyaltyAccounts }) {
  const targetYr = Number(seasonYear) || defaultSeasonYear();
  const cfg = seasonConfig || {};
  const ptsComplete = Number(cfg.ptsShootComplete || 15);
  const pts1 = Number(cfg.ptsPodium1 || 50);
  const pts2 = Number(cfg.ptsPodium2 || 30);
  const pts3 = Number(cfg.ptsPodium3 || 20);
  const ptsPb = Number(cfg.ptsPersonalBest || 20);
  const pts250 = Number(cfg.ptsPerfect250 || 100);

  const byContact = new Map();
  const byMember = new Map();
  const byEmail = new Map();
  for (const acc of wixLoyaltyAccounts || []) {
    if (!acc) continue;
    const balance = Number(acc.points?.balance || 0);
    const earned = Number(acc.points?.earned || 0) + Math.max(0, Number(acc.points?.adjusted || 0));
    const wixEarned = Math.max(balance, earned);
    const info = { balance, wixEarned };
    const cid = String(acc.contactId || acc.contact?._id || '').trim();
    const mid = String(acc.memberId || '').trim();
    const em = String(acc.contact?.email || '').trim().toLowerCase();
    if (cid) byContact.set(cid, info);
    if (mid) byMember.set(mid, info);
    if (em) byEmail.set(em, info);
  }

  // Compute TrueScore competition points earned across official shoots
  const shootPointsByShooter = new Map();
  const addShootPts = (sNum, pts) => {
    if (!sNum || !pts) return;
    shootPointsByShooter.set(sNum, (shootPointsByShooter.get(sNum) || 0) + pts);
  };

  const officialShoots = (shoots || [])
    .filter((s) => !isSandboxShoot(s) && Number(s.seasonYear) === targetYr)
    .slice()
    .sort((a, b) => String(a.shootDate || '').localeCompare(String(b.shootDate || '')));
  const cardsByShoot = new Map();
  for (const c of cards || []) {
    const slug = c.shootSlug || c.shootId;
    if (!slug || /^sandbox[-_]/i.test(String(slug))) continue;
    if (!cardsByShoot.has(slug)) cardsByShoot.set(slug, []);
    cardsByShoot.get(slug).push(c);
  }

  const openHistory = new Map(); // sNum -> [matchScore, ...]
  const dummyShootersMap = new Map((shooters || []).map((s) => [Number(s.shooterNumber), s]));

  for (const sh of officialShoots) {
    const mCards = cardsByShoot.get(sh.shootSlug) || [];
    if (!mCards.length) continue;
    const participants = new Set(mCards.map((c) => Number(c.shooterNumber)).filter(Boolean));
    for (const sNum of participants) {
      addShootPts(sNum, ptsComplete);
    }
    for (const mc of mCards) {
      if (mc.stageKey !== 'GROUPING' && Number(mc.totalScore) === 250) {
        addShootPts(Number(mc.shooterNumber), pts250);
      }
    }
    const mr = buildSingleMatchResults(sh, mCards, dummyShootersMap, cfg, null);
    const isPublished = String(sh.status || '').toUpperCase() === 'PUBLISHED' || Boolean(sh.loyaltyAwarded);
    if (isPublished) {
      const podiumLists = [mr.open, mr.sub12, mr.sub20, (mr.grouping || []).filter((g) => g.competing)];
      for (const rows of podiumLists) {
        if (rows[0]) addShootPts(rows[0].shooterNumber, pts1);
        if (rows[1]) addShootPts(rows[1].shooterNumber, pts2);
        if (rows[2]) addShootPts(rows[2].shooterNumber, pts3);
      }
    }
    for (const row of mr.open || []) {
      const sNum = row.shooterNumber;
      const hist = openHistory.get(sNum) || [];
      if (isPublished && hist.length >= 2) {
        const prevBest = Math.max(...hist);
        if (row.totalScore > prevBest) addShootPts(sNum, ptsPb);
      }
      hist.push(row.totalScore);
      openHistory.set(sNum, hist);
    }
  }

  const out = new Map();
  const allNums = new Set([
    ...(shooters || []).map((s) => Number(s.shooterNumber)).filter(Boolean),
    ...shootPointsByShooter.keys()
  ]);

  for (const sNum of allNums) {
    const sh = dummyShootersMap.get(sNum);
    const cid = String(sh?.contactId || '').trim();
    const mid = String(sh?.wixMemberId || '').trim();
    const em = String(sh?.email || '').trim().toLowerCase();
    const wixInfo = (cid && byContact.get(cid)) || (mid && byMember.get(mid)) || (em && byEmail.get(em)) || null;
    const shootPts = Number(shootPointsByShooter.get(sNum) || 0);
    out.set(sNum, {
      earnedToDate: shootPts,
      balance: wixInfo ? wixInfo.balance : shootPts,
      shootPoints: shootPts,
      source: wixInfo ? 'WIX_LOYALTY' : 'SHOOT_POINTS'
    });
  }
  return out;
}

function computeRankingsFromData({ shoots, cards, shootersByNumber, seasonConfig, seasonYear, loyaltyByShooter = null }) {
  const yr = Number(seasonYear) || defaultSeasonYear();
  const sandboxSlugs = new Set((shoots || []).filter(isSandboxShoot).map((s) => s.shootSlug));
  const officialShoots = (shoots || []).filter((s) => !isSandboxShoot(s));
  const yearCards = cards.filter(
    (c) =>
      Number(c.seasonYear) === yr &&
      !sandboxSlugs.has(c.shootSlug) &&
      !/^sandbox[-_]/i.test(String(c.shootSlug || ''))
  );
  const yearShoots = officialShoots
    .filter((s) => Number(s.seasonYear) === yr)
    .sort((a, b) => String(b.shootDate || '').localeCompare(String(a.shootDate || '')));

  // Group cards by shootSlug + shooterNumber
  const byShootShooter = new Map();
  for (const card of yearCards) {
    const slug = card.shootSlug || card.shootId;
    const sNum = Number(card.shooterNumber);
    if (!slug || !sNum) continue;
    const key = `${slug}__${sNum}`;
    if (!byShootShooter.has(key)) {
      byShootShooter.set(key, {
        shootSlug: slug,
        shootDate: card.shootDate || '',
        shooterNumber: sNum,
        shooterName: card.shooterName || shootersByNumber.get(sNum)?.fullName || `Shooter #${sNum}`,
        club: shootersByNumber.get(sNum)?.club || card.club || 'Visitor',
        division: shootersByNumber.get(sNum)?.division || card.division || 'Snr',
        rifleModel: card.rifleModel || shootersByNumber.get(sNum)?.defaultRifle || '',
        pelletSlug: card.pelletSlug || shootersByNumber.get(sNum)?.defaultPellet || '',
        cards: {}
      });
    }
    const entry = byShootShooter.get(key);
    if (card.rifleModel && !entry.rifleModel) entry.rifleModel = card.rifleModel;
    if (card.pelletSlug && !entry.pelletSlug) entry.pelletSlug = card.pelletSlug;
    entry.cards[card.stageKey] = card;
  }

  // Per-shooter season buckets
  const openMap = new Map();
  const sub12Map = new Map();
  const sub20Map = new Map();
  const groupingMap = new Map();

  function ensureBucket(map, sNum, meta) {
    if (!map.has(sNum)) {
      map.set(sNum, {
        shooterNumber: sNum,
        shooterName: meta.shooterName,
        club: meta.club,
        division: meta.division,
        rifleModel: meta.rifleModel || '',
        pelletSlug: meta.pelletSlug || '',
        matchEntries: []
      });
    } else {
      const b = map.get(sNum);
      if (meta.rifleModel) b.rifleModel = meta.rifleModel;
      if (meta.pelletSlug) b.pelletSlug = meta.pelletSlug;
    }
    return map.get(sNum);
  }

  for (const item of byShootShooter.values()) {
    const c = item.cards;

    // A) OPEN (25m_1, 25m_2, 25m_SNAP, 50m_1, 50m_2, 50m_SNAP)
    const openKeys = ['25M_1', '25M_2', '25M_SNAP', '50M_1', '50M_2', '50M_SNAP'];
    const openCards = openKeys.map((k) => c[k]).filter((x) => x && x.countsForRanking !== false);
    if (openCards.length > 0) {
      const score25 = ['25M_1', '25M_2', '25M_SNAP'].reduce((sum, k) => sum + (c[k]?.countsForRanking !== false ? Number(c[k]?.totalScore || 0) : 0), 0);
      const x25 = ['25M_1', '25M_2', '25M_SNAP'].reduce((sum, k) => sum + (c[k]?.countsForRanking !== false ? Number(c[k]?.xCount || 0) : 0), 0);
      const score50 = ['50M_1', '50M_2', '50M_SNAP'].reduce((sum, k) => sum + (c[k]?.countsForRanking !== false ? Number(c[k]?.totalScore || 0) : 0), 0);
      const x50 = ['50M_1', '50M_2', '50M_SNAP'].reduce((sum, k) => sum + (c[k]?.countsForRanking !== false ? Number(c[k]?.xCount || 0) : 0), 0);
      const totalScore = score25 + score50;
      const totalX = x25 + x50;
      const bestSingleCard = Math.max(...openCards.map((oc) => Number(oc.totalScore || 0)));
      const perfect250s = openCards.filter((oc) => Number(oc.totalScore) === 250).length;

      ensureBucket(openMap, item.shooterNumber, item).matchEntries.push({
        shootSlug: item.shootSlug,
        shootDate: item.shootDate,
        score25,
        x25,
        score50,
        x50,
        totalScore,
        totalX,
        cardsShot: openCards.length,
        bestSingleCard,
        perfect250s
      });
    }

    // B) SUB-12 (SUB12_1 + SUB12_2)
    const s12Cards = ['SUB12_1', 'SUB12_2'].map((k) => c[k]).filter((x) => x && x.countsForRanking !== false);
    if (s12Cards.length > 0) {
      const totalScore = s12Cards.reduce((s, x) => s + Number(x.totalScore || 0), 0);
      const totalX = s12Cards.reduce((s, x) => s + Number(x.xCount || 0), 0);
      const bestSingleCard = Math.max(...s12Cards.map((oc) => Number(oc.totalScore || 0)));
      ensureBucket(sub12Map, item.shooterNumber, item).matchEntries.push({
        shootSlug: item.shootSlug,
        shootDate: item.shootDate,
        card1: Number(c.SUB12_1?.totalScore || 0),
        card2: Number(c.SUB12_2?.totalScore || 0),
        totalScore,
        totalX,
        cardsShot: s12Cards.length,
        bestSingleCard
      });
    }

    // C) SUB-20 (SUB20_1 + SUB20_2)
    const s20Cards = ['SUB20_1', 'SUB20_2'].map((k) => c[k]).filter((x) => x && x.countsForRanking !== false);
    if (s20Cards.length > 0) {
      const totalScore = s20Cards.reduce((s, x) => s + Number(x.totalScore || 0), 0);
      const totalX = s20Cards.reduce((s, x) => s + Number(x.xCount || 0), 0);
      const bestSingleCard = Math.max(...s20Cards.map((oc) => Number(oc.totalScore || 0)));
      ensureBucket(sub20Map, item.shooterNumber, item).matchEntries.push({
        shootSlug: item.shootSlug,
        shootDate: item.shootDate,
        card1: Number(c.SUB20_1?.totalScore || 0),
        card2: Number(c.SUB20_2?.totalScore || 0),
        totalScore,
        totalX,
        cardsShot: s20Cards.length,
        bestSingleCard
      });
    }

    // D) 5-SHOT GROUPING (Smallest valid 5-shot bull in mm)
    const grp = c.GROUPING;
    if (grp && grp.countsForRanking !== false && Number(grp.groupMm) > 0) {
      ensureBucket(groupingMap, item.shooterNumber, item).matchEntries.push({
        shootSlug: item.shootSlug,
        shootDate: item.shootDate,
        groupMm: Number(grp.groupMm),
        groupMoa: Number(grp.groupMoa || 0),
        selectedBull: grp.selectedBull || 'TL'
      });
    }
  }

  function finalisePointsTable(bucketMap, bestN) {
    const n = Math.max(1, Number(bestN) || 8);
    const list = [];
    for (const b of bucketMap.values()) {
      const sorted = [...b.matchEntries].sort(
        (x, y) => y.totalScore - x.totalScore || y.totalX - x.totalX || y.bestSingleCard - x.bestSingleCard
      );
      const topN = sorted.slice(0, n);
      const bestNScore = topN.reduce((s, e) => s + e.totalScore, 0);
      const bestNX = topN.reduce((s, e) => s + e.totalX, 0);
      const allScore = b.matchEntries.reduce((s, e) => s + e.totalScore, 0);
      const avgMatchScore = b.matchEntries.length > 0 ? Math.round((allScore / b.matchEntries.length) * 10) / 10 : 0;
      const personalBestMatch = sorted.length > 0 ? sorted[0].totalScore : 0;
      const personalBestCard = Math.max(...b.matchEntries.map((e) => e.bestSingleCard || 0));

      const loy = loyaltyByShooter ? loyaltyByShooter.get(b.shooterNumber) : null;
      list.push({
        shooterNumber: b.shooterNumber,
        shooterName: b.shooterName,
        club: b.club,
        division: b.division,
        rifleModel: b.rifleModel,
        pelletSlug: b.pelletSlug,
        shootsAttended: b.matchEntries.length,
        shootsCounted: topN.length,
        bestNTarget: n,
        seasonScore: bestNScore,
        seasonX: bestNX,
        avgMatchScore,
        personalBestMatch,
        personalBestCard,
        loyaltyPointsToDate: Number(loy?.earnedToDate || 0),
        loyaltyBalance: Number(loy?.balance || 0),
        loyaltySource: loy?.source || 'SHOOT_POINTS',
        matches: b.matchEntries.sort((x, y) => String(y.shootDate).localeCompare(String(x.shootDate)))
      });
    }
    list.sort(
      (a, b) =>
        b.seasonScore - a.seasonScore ||
        b.seasonX - a.seasonX ||
        b.personalBestCard - a.personalBestCard ||
        a.shooterName.localeCompare(b.shooterName)
    );
    return list.map((row, idx) => ({ rank: idx + 1, ...row }));
  }

  // Grouping ranks by LOWEST average mm across Best N shoots (qualified shooters with >= minShoots ranked ahead of provisional)
  const grpBestN = Math.max(1, Number(seasonConfig.groupingBestN) || 6);
  const grpMinShoots = Math.max(1, Number(seasonConfig.groupingMinShoots) || 3);
  const groupingList = [];
  for (const b of groupingMap.values()) {
    const sorted = [...b.matchEntries].sort((x, y) => x.groupMm - y.groupMm);
    const topN = sorted.slice(0, grpBestN);
    const avgBestMm =
      Math.round((topN.reduce((s, e) => s + e.groupMm, 0) / topN.length) * 100) / 100;
    const smallestMm = sorted[0].groupMm;
    const qualified = b.matchEntries.length >= Math.min(grpMinShoots, Math.max(1, yearShoots.filter((ys) => String(ys.stagesJson || '').includes('GROUPING')).length));
    const loy = loyaltyByShooter ? loyaltyByShooter.get(b.shooterNumber) : null;
    groupingList.push({
      shooterNumber: b.shooterNumber,
      shooterName: b.shooterName,
      club: b.club,
      division: b.division,
      rifleModel: b.rifleModel,
      pelletSlug: b.pelletSlug,
      shootsAttended: b.matchEntries.length,
      shootsCounted: topN.length,
      qualified,
      avgBestMm,
      smallestMm,
      loyaltyPointsToDate: Number(loy?.earnedToDate || 0),
      loyaltyBalance: Number(loy?.balance || 0),
      loyaltySource: loy?.source || 'SHOOT_POINTS',
      matches: b.matchEntries.sort((x, y) => String(y.shootDate).localeCompare(String(x.shootDate)))
    });
  }
  groupingList.sort((a, b) => {
    if (a.qualified !== b.qualified) return a.qualified ? -1 : 1;
    return a.avgBestMm - b.avgBestMm || a.smallestMm - b.smallestMm || b.shootsAttended - a.shootsAttended;
  });
  const rankedGrouping = groupingList.map((row, idx) => ({ rank: idx + 1, ...row }));

  return {
    seasonYear: yr,
    seasonConfig,
    shoots: yearShoots,
    open: finalisePointsTable(openMap, seasonConfig.openBestN),
    sub12: finalisePointsTable(sub12Map, seasonConfig.sub12BestN),
    sub20: finalisePointsTable(sub20Map, seasonConfig.sub20BestN),
    grouping: rankedGrouping
  };
}

function toSastDateString(val) {
  if (!val) return '';
  const ms = new Date(val).getTime();
  if (!Number.isFinite(ms)) return String(val).slice(0, 10);
  // SAST (Africa/Johannesburg) is fixed UTC+02:00 year-round
  return new Date(ms + 2 * 3600 * 1000).toISOString().slice(0, 10);
}

function inferMatchTypeFromTitle(title) {
  const t = String(title || '');
  const has12 = /sub\s*[-_]*12/i.test(t);
  const has20 = /sub\s*[-_]*20/i.test(t);
  if (has12 && has20) return 'SUB12_SUB20';
  if (has12) return 'SUB12';
  if (has20) return 'SUB20';
  return 'OPEN';
}

function defaultStagesForMatchType(matchType) {
  if (matchType === 'SUB12_SUB20') return ['SUB12_1', 'SUB12_2', 'SUB20_1', 'SUB20_2'];
  if (matchType === 'SUB12') return ['SUB12_1', 'SUB12_2'];
  if (matchType === 'SUB20') return ['SUB20_1', 'SUB20_2'];
  return ['25M_1', '25M_2', '25M_SNAP', '50M_1', '50M_2', '50M_SNAP', 'GROUPING'];
}

function defaultEntryClassesForMatchType(matchType) {
  if (matchType === 'SUB12_SUB20') return ['SUB12', 'SUB20'];
  if (matchType === 'SUB12') return ['SUB12'];
  if (matchType === 'SUB20') return ['SUB20'];
  return ['OPEN'];
}

async function queryWixEventsSafe(limitCount = 50) {
  try {
    const elevatedQueryEvents = elevate(wixEventsV2.queryEvents);
    const evRes = await elevatedQueryEvents().limit(limitCount).find();
    const raw = evRes?.items || evRes?._items || evRes?.events || [];
    return raw.map((e) => {
      const slug = String(e.slug || '').trim();
      const startDateRaw = e.dateAndTimeSettings?.startDate || '';
      return {
        id: String(e._id || e.id || '').trim(),
        title: String(e.title || '').trim(),
        slug,
        status: String(e.status || '').toUpperCase(),
        startDate: startDateRaw,
        shootDate: toSastDateString(startDateRaw),
        wixEventUrl: slug ? `https://www.badgerairsport.co.za/event-details/${slug}` : ''
      };
    }).filter((e) => e.id && e.title);
  } catch (_e) {
    return [];
  }
}

async function syncGuestsForShootEvent(shoot, targetEventId, relayNumber = 1, preloadedShooters = null) {
  const evId = String(targetEventId || shoot?.wixEventId || '').trim();
  if (!shoot || !evId) return { syncedGuests: 0, newlyRegistered: 0 };

  const elevatedQueryGuests = elevate(guests.queryGuests);
  const gRes = await elevatedQueryGuests({ fields: ['GUEST_DETAILS'] })
    .eq('eventId', evId)
    .eq('attendanceStatus', 'ATTENDING')
    .limit(100)
    .find();

  const rawItems = gRes?.items || gRes?._items || gRes?.guests || [];
  // Prefer TICKET_HOLDER / RSVP first, then BUYER fallback (when guestsAssignedSeparately is false)
  const ordered = [
    ...rawItems.filter((g) => g.guestType === 'TICKET_HOLDER' || g.guestType === 'RSVP'),
    ...rawItems.filter((g) => g.guestType === 'BUYER')
  ];

  const seenPeople = new Set();
  const uniqueGuests = [];
  for (const g of ordered) {
    const det = g.guestDetails || {};
    const gEmail = String(det.email || '').trim().toLowerCase();
    const gName = `${det.firstName || ''} ${det.lastName || ''}`.trim();
    if (!gName && !gEmail) continue;
    const dedupeKey = gEmail || normalizeName(gName);
    if (seenPeople.has(dedupeKey)) continue;
    seenPeople.add(dedupeKey);
    uniqueGuests.push(g);
  }

  if (uniqueGuests.length === 0) {
    return { syncedGuests: 0, newlyRegistered: 0 };
  }

  const [allShooters, existingRegs] = await Promise.all([
    preloadedShooters ? Promise.resolve(preloadedShooters) : queryAllItems(COL_SHOOTERS),
    queryAllItems(COL_REGS, (q) => q.eq('shootSlug', shoot.shootSlug))
  ]);

  let nextNum = allShooters.reduce((mx, s) => Math.max(mx, Number(s.shooterNumber || 1000)), 1000) + 1;
  let added = 0;

  for (const g of uniqueGuests) {
    const det = g.guestDetails || {};
    const gEmail = String(det.email || '').trim().toLowerCase();
    const gName = `${det.firstName || ''} ${det.lastName || ''}`.trim();

    let shooter =
      (g.memberId && allShooters.find((s) => s.wixMemberId === g.memberId)) ||
      (g.contactId && allShooters.find((s) => s.contactId === g.contactId)) ||
      (gEmail && allShooters.find((s) => String(s.email || '').trim().toLowerCase() === gEmail)) ||
      (gName && allShooters.find((s) => normalizeName(s.fullName) === normalizeName(gName)));

    if (!shooter) {
      shooter = await wixData.insert(
        COL_SHOOTERS,
        {
          shooterNumber: nextNum,
          shooterCode: String(nextNum),
          fullName: gName || gEmail,
          legacyIdsJson: '[]',
          aliasesJson: '[]',
          wixMemberId: g.memberId || '',
          contactId: g.contactId || '',
          email: gEmail,
          phone: det.phone || '',
          club: 'Visitor',
          division: 'Snr',
          isLeftHanded: false,
          defaultRifle: '',
          defaultCalibre: '5.5',
          defaultPellet: '',
          claimStatus: g.memberId ? 'LINKED' : 'UNCLAIMED',
          pendingClaimMemberId: '',
          pendingClaimEmail: '',
          active: true
        },
        { suppressAuth: true }
      );
      allShooters.push(shooter);
      nextNum += 1;
    }

    const alreadyIn = existingRegs.some((r) => Number(r.shooterNumber) === Number(shooter.shooterNumber));
    if (!alreadyIn) {
      const entryClasses = defaultEntryClassesForMatchType(shoot.matchType);
      const locker = normalizeRifleLocker(shooter.riflesJson, shooter);
      const rigPick = locker.find((r) => entryClasses.includes(r.rigClass)) || locker[0] || null;
      const created = await wixData.insert(
        COL_REGS,
        {
          shootId: shoot._id,
          shootSlug: shoot.shootSlug,
          shooterId: shooter._id,
          shooterNumber: Number(shooter.shooterNumber),
          shooterName: shooter.fullName,
          entryClassesJson: JSON.stringify(entryClasses),
          classRigsJson: '{}',
          isCompeting: true,
          relay: Number(relayNumber) || 1,
          benchNumber: 0,
          benchLocked: false,
          isLeftHanded: Boolean(shooter.isLeftHanded),
          rifleModel: rigPick?.rifleModel || shooter.defaultRifle || '',
          calibreMm: rigPick?.calibreMm || shooter.defaultCalibre || '5.5',
          pelletSlug: rigPick?.pelletSlug || shooter.defaultPellet || '',
          source: 'WIX_EVENT',
          wixTicketOrderNumber: String(g.orderNumber || g.ticketNumber || ''),
          checkedIn: Boolean(det.checkedIn)
        },
        { suppressAuth: true }
      );
      existingRegs.push(created);
      added += 1;
    }
  }

  return { syncedGuests: uniqueGuests.length, newlyRegistered: added };
}

let lastEventAutoSyncMs = 0;
let eventSyncInFlight = null;
const EVENT_SYNC_TTL_MS = 10 * 60 * 1000; // 10 minutes
const LEADERBOARD_CACHE_TTL_MS = 2 * 60 * 1000; // 2 minutes warm Velo cache
const leaderboardSeasonCache = new Map();

function invalidateTrueScoreCache() {
  leaderboardSeasonCache.clear();
}

function triggerBackgroundEventSync() {
  const now = Date.now();
  if (eventSyncInFlight || now - lastEventAutoSyncMs < EVENT_SYNC_TTL_MS) return;
  eventSyncInFlight = autoSyncUpcomingWixEvents({ force: false })
    .catch(() => {})
    .finally(() => {
      eventSyncInFlight = null;
    });
}

async function autoSyncUpcomingWixEvents({ force = false } = {}) {
  const now = Date.now();
  if (!force && now - lastEventAutoSyncMs < EVENT_SYNC_TTL_MS) return [];
  lastEventAutoSyncMs = now;

  try {
    const wixEvents = await queryWixEventsSafe(50);
    const shootCandidates = wixEvents.filter(
      (e) =>
        (e.status === 'UPCOMING' || e.status === 'STARTED') &&
        e.shootDate &&
        /\b(shoot|benchrest|target|sub\s*[-_]*12|sub\s*[-_]*20|club\s+match)\b/i.test(e.title)
    );
    if (!shootCandidates.length) return wixEvents;

    const [shoots, shooters] = await Promise.all([
      queryAllItems(COL_SHOOTS),
      queryAllItems(COL_SHOOTERS)
    ]);

    for (const ev of shootCandidates) {
      const inferredType = inferMatchTypeFromTitle(ev.title);
      const nonSandboxShoots = shoots.filter((s) => !isSandboxShoot(s));
      let matched =
        nonSandboxShoots.find((s) => s.wixEventId === ev.id) ||
        nonSandboxShoots.find((s) => !s.wixEventId && s.shootDate === ev.shootDate && s.matchType === inferredType) ||
        nonSandboxShoots.find((s) => !s.wixEventId && s.shootDate === ev.shootDate);

      if (!matched) {
        const seasonYear = Number(ev.shootDate.slice(0, 4)) || new Date().getFullYear();
        const monthNumber = Number(ev.shootDate.slice(5, 7)) || 1;
        const baseSlug = `${ev.shootDate.slice(0, 7)}-${inferredType.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
        let shootSlug = baseSlug;
        if (shoots.some((s) => s.shootSlug === shootSlug)) {
          shootSlug = `${ev.shootDate}-${inferredType.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
        }

        let weatherJson = '';
        let weatherSummary = '';
        try {
          const wx = await fetchNorthcliffWeatherByDate(ev.shootDate, /night/i.test(ev.title));
          if (wx) {
            weatherJson = JSON.stringify(wx.weather);
            weatherSummary = wx.summary;
          }
        } catch (_e) {}

        matched = await wixData.insert(
          COL_SHOOTS,
          {
            shootSlug,
            title: ev.title,
            shootDate: ev.shootDate,
            seasonYear,
            monthNumber,
            matchType: inferredType,
            stagesJson: JSON.stringify(defaultStagesForMatchType(inferredType)),
            wixEventId: ev.id,
            wixEventTitle: ev.title,
            wixEventUrl: ev.wixEventUrl,
            activeLanes: 11,
            leftHandLanesJson: JSON.stringify([1, 11]),
            relayCount: 1,
            relayLabelsJson: JSON.stringify(['Single Relay']),
            weatherJson,
            weatherSummary,
            status: 'REGISTRATION',
            loyaltyAwarded: false,
            notes: ''
          },
          { suppressAuth: true }
        );
        shoots.push(matched);
      } else {
        let dirty = false;
        if (!matched.wixEventId) {
          matched.wixEventId = ev.id;
          dirty = true;
        }
        if (ev.title && matched.wixEventTitle !== ev.title) {
          matched.wixEventTitle = ev.title;
          dirty = true;
        }
        if (ev.wixEventUrl && matched.wixEventUrl !== ev.wixEventUrl) {
          matched.wixEventUrl = ev.wixEventUrl;
          dirty = true;
        }
        if (!matched.weatherJson) {
          try {
            const wx = await fetchNorthcliffWeatherByDate(matched.shootDate, /night/i.test(matched.title));
            if (wx) {
              matched.weatherJson = JSON.stringify(wx.weather);
              matched.weatherSummary = wx.summary;
              dirty = true;
            }
          } catch (_e) {}
        }
        if (dirty) {
          matched = await wixData.update(COL_SHOOTS, matched, { suppressAuth: true });
        }
      }

      if (matched && matched.wixEventId && (matched.status === 'REGISTRATION' || matched.status === 'SCORING')) {
        try {
          await syncGuestsForShootEvent(matched, matched.wixEventId, 1, shooters);
        } catch (_e) {}
      }
    }
    return wixEvents;
  } catch (_err) {
    return [];
  }
}

export const getPublicLeaderboardBundle = webMethod(Permissions.Anyone, async (payload = {}) => {
  // Never block public mobile visitors on Wix Events + Open-Meteo sync; run in background!
  triggerBackgroundEventSync();
  const currentYear = defaultSeasonYear();
  const seasonYear = Number(payload.seasonYear) || currentYear;
  const requestedShootSlug = String(payload.shootSlug || '').trim();

  const nowMs = Date.now();
  let cachedEntry = leaderboardSeasonCache.get(seasonYear);
  const ttlMs = cachedEntry?.hasLiveScoringShoot ? 15 * 1000 : LEADERBOARD_CACHE_TTL_MS;
  if (!cachedEntry || nowMs - cachedEntry.ts > ttlMs) {
    const [seasonConfig, shoots, shooters, cards, wixLoyaltyAccounts] = await Promise.all([
      getSeasonConfig(seasonYear),
      queryAllItems(COL_SHOOTS),
      queryAllItems(COL_SHOOTERS),
      queryAllItems(COL_CARDS, (q) => q.eq('seasonYear', seasonYear)),
      loadAllWixLoyaltyAccountsSafe()
    ]);

    const shootersByNumber = new Map();
    for (const sh of shooters) {
      shootersByNumber.set(Number(sh.shooterNumber), sh);
    }

    const loyaltyByShooter = buildLoyaltyTotalsMap({
      shooters,
      shoots,
      cards,
      shootersByNumber,
      seasonConfig,
      seasonYear,
      wixLoyaltyAccounts
    });

    const seasonData = computeRankingsFromData({
      shoots,
      cards,
      shootersByNumber,
      seasonConfig,
      seasonYear,
      loyaltyByShooter
    });

    const yearSet = new Set([currentYear, seasonYear]);
    for (const s of shoots) {
      if (!isSandboxShoot(s) && Number(s.seasonYear)) yearSet.add(Number(s.seasonYear));
    }
    const availableYears = Array.from(yearSet).sort((a, b) => b - a);
    const hasLiveScoringShoot = seasonData.shoots.some((s) => String(s.status || '').toUpperCase() === 'SCORING');

    cachedEntry = {
      ts: nowMs,
      hasLiveScoringShoot,
      shoots,
      cards,
      shootersByNumber,
      seasonConfig,
      loyaltyByShooter,
      seasonData,
      availableYears: availableYears.length > 0 ? availableYears : [seasonYear]
    };
    leaderboardSeasonCache.set(seasonYear, cachedEntry);
  }

  const { shoots, cards, shootersByNumber, seasonConfig, loyaltyByShooter, seasonData, availableYears } = cachedEntry;
  const validRequestedSlug =
    requestedShootSlug &&
    !/^sandbox[-_]/i.test(requestedShootSlug) &&
    !shoots.some((s) => s.shootSlug === requestedShootSlug && isSandboxShoot(s))
      ? requestedShootSlug
      : '';

  const liveScoringShoot =
    seasonData.shoots.find(
      (s) =>
        String(s.status || '').toUpperCase() === 'SCORING' &&
        cards.some((c) => (c.shootSlug || c.shootId) === s.shootSlug)
    ) ||
    seasonData.shoots.find((s) => String(s.status || '').toUpperCase() === 'SCORING') ||
    null;

  const shootsWithCards = seasonData.shoots.filter((s) =>
    cards.some((c) => (c.shootSlug || c.shootId) === s.shootSlug)
  );

  const activeShootSlug =
    validRequestedSlug ||
    (liveScoringShoot ? liveScoringShoot.shootSlug : '') ||
    (shootsWithCards.length > 0 ? shootsWithCards[0].shootSlug : '') ||
    (seasonData.shoots.length > 0 ? seasonData.shoots[0].shootSlug : '');

  let matchDetail = null;
  if (activeShootSlug) {
    const matchCards = cards.filter((c) => (c.shootSlug || c.shootId) === activeShootSlug);
    const shootMeta = shoots.find((s) => s.shootSlug === activeShootSlug || s._id === activeShootSlug) || null;
    matchDetail = buildSingleMatchResults(shootMeta, matchCards, shootersByNumber, seasonConfig, loyaltyByShooter);
  }

  const loyaltySummaryObj = {};
  for (const [sNum, lInfo] of loyaltyByShooter.entries()) {
    loyaltySummaryObj[sNum] = lInfo;
  }

  return {
    availableYears,
    ...seasonData,
    liveShootSlug: liveScoringShoot ? liveScoringShoot.shootSlug : '',
    activeShootSlug,
    matchDetail,
    loyaltyByShooter: loyaltySummaryObj
  };
});

function buildSingleMatchResults(shootMeta, matchCards, shootersByNumber, seasonConfig = null, loyaltyByShooter = null) {
  const cfg = seasonConfig || {};
  const byShooter = new Map();
  for (const c of matchCards) {
    const sNum = Number(c.shooterNumber);
    if (!byShooter.has(sNum)) {
      const prof = shootersByNumber.get(sNum);
      const loy = loyaltyByShooter ? loyaltyByShooter.get(sNum) : null;
      byShooter.set(sNum, {
        shooterNumber: sNum,
        shooterName: c.shooterName || prof?.fullName || `Shooter #${sNum}`,
        club: prof?.club || c.club || 'Visitor',
        division: prof?.division || c.division || 'Snr',
        rifleModel: c.rifleModel || prof?.defaultRifle || '',
        pelletSlug: c.pelletSlug || prof?.defaultPellet || '',
        countsForRanking: c.countsForRanking !== false,
        loyaltyPointsToDate: Number(loy?.earnedToDate || 0),
        loyaltyBalance: Number(loy?.balance || 0),
        loyaltySource: loy?.source || 'SHOOT_POINTS',
        stages: {}
      });
    }
    const row = byShooter.get(sNum);
    if (c.countsForRanking === false) row.hasGuestCard = true;
    row.stages[c.stageKey] = {
      stageKey: c.stageKey,
      totalScore: Number(c.totalScore || 0),
      xCount: Number(c.xCount || 0),
      firstMiss: Number(c.firstMiss || 25),
      bullScores: safeJsonParse(c.bullScoresJson, []),
      groupMm: Number(c.groupMm || 0),
      groupMoa: Number(c.groupMoa || 0),
      selectedBull: c.selectedBull || '',
      countsForRanking: c.countsForRanking !== false,
      cardImageUrl: c.cardImageUrl || ''
    };
  }

  const openRows = [];
  const sub12Rows = [];
  const sub20Rows = [];
  const guestRows = [];
  const groupingRows = [];

  for (const r of byShooter.values()) {
    const st = r.stages;
    // Open
    if (st['25M_1'] || st['25M_2'] || st['25M_SNAP'] || st['50M_1'] || st['50M_2'] || st['50M_SNAP']) {
      const s25 = (st['25M_1']?.totalScore || 0) + (st['25M_2']?.totalScore || 0) + (st['25M_SNAP']?.totalScore || 0);
      const x25 = (st['25M_1']?.xCount || 0) + (st['25M_2']?.xCount || 0) + (st['25M_SNAP']?.xCount || 0);
      const s50 = (st['50M_1']?.totalScore || 0) + (st['50M_2']?.totalScore || 0) + (st['50M_SNAP']?.totalScore || 0);
      const x50 = (st['50M_1']?.xCount || 0) + (st['50M_2']?.xCount || 0) + (st['50M_SNAP']?.xCount || 0);
      const bestFm = Math.max(
        st['25M_1']?.firstMiss || 0,
        st['25M_2']?.firstMiss || 0,
        st['25M_SNAP']?.firstMiss || 0,
        st['50M_1']?.firstMiss || 0,
        st['50M_2']?.firstMiss || 0,
        st['50M_SNAP']?.firstMiss || 0
      );
      openRows.push({
        ...r,
        s25,
        x25,
        s50,
        x50,
        totalScore: s25 + s50,
        totalX: x25 + x50,
        bestFm
      });
    }
    // Sub-12
    if (st.SUB12_1 || st.SUB12_2) {
      const competing = (st.SUB12_1?.countsForRanking ?? true) && (st.SUB12_2?.countsForRanking ?? true);
      const row = {
        ...r,
        card1: st.SUB12_1?.totalScore || 0,
        x1: st.SUB12_1?.xCount || 0,
        card2: st.SUB12_2?.totalScore || 0,
        x2: st.SUB12_2?.xCount || 0,
        totalScore: (st.SUB12_1?.totalScore || 0) + (st.SUB12_2?.totalScore || 0),
        totalX: (st.SUB12_1?.xCount || 0) + (st.SUB12_2?.xCount || 0),
        bestFm: Math.max(st.SUB12_1?.firstMiss || 0, st.SUB12_2?.firstMiss || 0),
        competing
      };
      if (competing) sub12Rows.push(row);
      else guestRows.push({ ...row, guestCategory: 'SUB12' });
    }
    // Sub-20
    if (st.SUB20_1 || st.SUB20_2) {
      const competing = (st.SUB20_1?.countsForRanking ?? true) && (st.SUB20_2?.countsForRanking ?? true);
      const row = {
        ...r,
        card1: st.SUB20_1?.totalScore || 0,
        x1: st.SUB20_1?.xCount || 0,
        card2: st.SUB20_2?.totalScore || 0,
        x2: st.SUB20_2?.xCount || 0,
        totalScore: (st.SUB20_1?.totalScore || 0) + (st.SUB20_2?.totalScore || 0),
        totalX: (st.SUB20_1?.xCount || 0) + (st.SUB20_2?.xCount || 0),
        bestFm: Math.max(st.SUB20_1?.firstMiss || 0, st.SUB20_2?.firstMiss || 0),
        competing
      };
      if (competing) sub20Rows.push(row);
      else guestRows.push({ ...row, guestCategory: 'SUB20' });
    }
    // Grouping
    if (st.GROUPING && st.GROUPING.groupMm > 0) {
      groupingRows.push({
        ...r,
        groupMm: st.GROUPING.groupMm,
        groupMoa: st.GROUPING.groupMoa,
        selectedBull: st.GROUPING.selectedBull,
        competing: st.GROUPING.countsForRanking
      });
    }
  }

  const sortPoints = (arr) =>
    arr
      .sort((a, b) => b.totalScore - a.totalScore || b.totalX - a.totalX || b.bestFm - a.bestFm)
      .map((x, i) => ({ rank: i + 1, ...x }));

  groupingRows.sort((a, b) => {
    if (a.competing !== b.competing) return a.competing ? -1 : 1;
    return a.groupMm - b.groupMm;
  });

  const rankedOpen = sortPoints(openRows);
  const rankedSub12 = sortPoints(sub12Rows);
  const rankedSub20 = sortPoints(sub20Rows);
  const rankedGuests = sortPoints(guestRows);
  const rankedGrouping = groupingRows.map((x, i) => ({ rank: x.competing ? i + 1 : null, ...x }));

  // Projected / Shoot Marksman Points for this shoot (+15 Complete, +50/+30/+20 Podium, +100 250-Club)
  const matchPtsMap = new Map();
  const addMatchPts = (sNum, pts) => {
    if (!sNum || !pts) return;
    matchPtsMap.set(sNum, (matchPtsMap.get(sNum) || 0) + pts);
  };
  for (const r of byShooter.values()) {
    addMatchPts(r.shooterNumber, Number(cfg.ptsShootComplete || 15));
    for (const stVal of Object.values(r.stages || {})) {
      if (stVal.stageKey !== 'GROUPING' && Number(stVal.totalScore) === 250) {
        addMatchPts(r.shooterNumber, Number(cfg.ptsPerfect250 || 100));
      }
    }
  }
  const podiumLists = [rankedOpen, rankedSub12, rankedSub20, rankedGrouping.filter((g) => g.competing)];
  for (const tbl of podiumLists) {
    if (tbl[0]) addMatchPts(tbl[0].shooterNumber, Number(cfg.ptsPodium1 || 50));
    if (tbl[1]) addMatchPts(tbl[1].shooterNumber, Number(cfg.ptsPodium2 || 30));
    if (tbl[2]) addMatchPts(tbl[2].shooterNumber, Number(cfg.ptsPodium3 || 20));
  }
  const attachMatchPts = (arr) =>
    arr.map((row) => ({ ...row, matchLoyaltyPoints: Number(matchPtsMap.get(row.shooterNumber) || 0) }));

  return {
    shoot: shootMeta,
    isProvisional: Boolean(shootMeta && String(shootMeta.status || '').toUpperCase() !== 'PUBLISHED'),
    open: attachMatchPts(rankedOpen),
    sub12: attachMatchPts(rankedSub12),
    sub20: attachMatchPts(rankedSub20),
    guests: attachMatchPts(rankedGuests),
    grouping: attachMatchPts(rankedGrouping)
  };
}

// ============================================================================
// 2. UNIFIED MEMBER SHOOTER + LOYALTY PORTAL (Single Sign-On)
// ============================================================================

export const getMyShooterAndLoyaltyHub = webMethod(Permissions.Anyone, async () => {
  triggerBackgroundEventSync();
  const { member, isAdmin } = await getCurrentMemberWithRole();
  if (!member) {
    const upcomingShoots = await queryAllItems(COL_SHOOTS, (q) => q.eq('status', 'REGISTRATION'));
    return { signedIn: false, isAdmin: false, upcomingShoots };
  }

  const memberId = member._id;
  const contactId = member.contactId || '';
  const email = String(member.loginEmail || '').trim().toLowerCase();
  const fullName = `${member.contactDetails?.firstName || member.profile?.nickname || ''} ${member.contactDetails?.lastName || ''}`.trim();

  // 1. Fast indexed lookup for already-linked members; only scan full table if unlinked
  const directRes = await wixData
    .query(COL_SHOOTERS)
    .eq('wixMemberId', memberId)
    .limit(1)
    .find({ suppressAuth: true });
  let myShooter = directRes.items?.[0] || null;
  let allShooters = null;

  if (!myShooter) {
    allShooters = await queryAllItems(COL_SHOOTERS);
    myShooter = allShooters.find((s) => s.wixMemberId === memberId) || null;
  }

  if (!myShooter && email && allShooters) {
    const emailMatch = allShooters.find((s) => String(s.email || '').trim().toLowerCase() === email);
    if (emailMatch && !emailMatch.wixMemberId) {
      emailMatch.wixMemberId = memberId;
      emailMatch.contactId = contactId || emailMatch.contactId || '';
      emailMatch.claimStatus = 'LINKED';
      myShooter = await wixData.update(COL_SHOOTERS, emailMatch, { suppressAuth: true });
      invalidateTrueScoreCache();
    }
  }

  if (!myShooter && fullName && allShooters) {
    const normMemberName = normalizeName(fullName);
    const exactNameMatches = allShooters.filter(
      (s) => !s.wixMemberId && normalizeName(s.fullName) === normMemberName
    );
    if (exactNameMatches.length === 1) {
      const m = exactNameMatches[0];
      m.wixMemberId = memberId;
      m.contactId = contactId || m.contactId || '';
      m.email = email || m.email || '';
      m.claimStatus = 'LINKED';
      myShooter = await wixData.update(COL_SHOOTERS, m, { suppressAuth: true });
      invalidateTrueScoreCache();
    }
  }

  // 2. Fetch Badger Marksman Rewards Loyalty balance
  let loyalty = { balance: 0, earned: 0, redeemed: 0, rewardAvailable: false };
  try {
    if (contactId) {
      const elevatedSearch = elevate(accounts.searchAccounts);
      const lRes = await elevatedSearch({
        filter: { contactId },
        cursorPaging: { limit: 1 }
      });
      const acc = lRes?.accounts?.[0];
      if (acc && acc.points) {
        loyalty = {
          accountId: acc._id,
          balance: Number(acc.points.balance || 0),
          earned: Number(acc.points.earned || 0),
          redeemed: Number(acc.points.redeemed || 0),
          rewardAvailable: Boolean(acc.rewardAvailable)
        };
      }
    }
  } catch (_e) {
    // Loyalty lookup non-blocking
  }

  // 3. Fetch upcoming shoots + my registrations + my card history + practice/chrony logs
  const [shoots, myRegs, myCards, myPracticeLogs] = await Promise.all([
    queryAllItems(COL_SHOOTS),
    myShooter
      ? queryAllItems(COL_REGS, (q) => q.eq('shooterNumber', Number(myShooter.shooterNumber)))
      : Promise.resolve([]),
    myShooter
      ? queryAllItems(COL_CARDS, (q) => q.eq('shooterNumber', Number(myShooter.shooterNumber)))
      : Promise.resolve([]),
    myShooter
      ? queryAllItems(COL_PRACTICE, (q) => q.eq('shooterNumber', Number(myShooter.shooterNumber)))
      : Promise.resolve([])
  ]);

  const unclaimedCandidates = myShooter
    ? []
    : (allShooters || [])
        .filter((s) => !s.wixMemberId && s.claimStatus !== 'LINKED')
        .map((s) => ({
          _id: s._id,
          shooterNumber: s.shooterNumber,
          fullName: s.fullName,
          club: s.club,
          division: s.division
        }));

  if (myShooter) {
    myShooter.rifles = normalizeRifleLocker(myShooter.riflesJson, myShooter);
  }

  return {
    signedIn: true,
    isAdmin,
    member: {
      memberId,
      contactId,
      email,
      fullName: fullName || member.profile?.nickname || email
    },
    loyalty,
    shooter: myShooter || null,
    unclaimedCandidates,
    upcomingShoots: shoots
      .filter((s) => !isSandboxShoot(s) && (s.status === 'REGISTRATION' || s.status === 'SCORING'))
      .sort((a, b) => String(a.shootDate).localeCompare(String(b.shootDate))),
    myRegistrations: myRegs.filter(
      (r) => !/^sandbox[-_]/i.test(String(r.shootSlug || '')) && !shoots.some((s) => s.shootSlug === r.shootSlug && isSandboxShoot(s))
    ),
    myCards: myCards
      .filter((c) => !/^sandbox[-_]/i.test(String(c.shootSlug || '')) && !shoots.some((s) => s.shootSlug === c.shootSlug && isSandboxShoot(s)))
      .sort((a, b) => String(b.shootDate).localeCompare(String(a.shootDate))),
    myPracticeLogs: myPracticeLogs.sort((a, b) => String(b.sessionDate || b._createdDate || '').localeCompare(String(a.sessionDate || a._createdDate || '')))
  };
});

export const createOrUpdateMyShooterProfile = webMethod(Permissions.SiteMember, async (payload = {}) => {
  const { member } = await getCurrentMemberWithRole();
  if (!member) throw new Error('Please log into your Badger Air Sport account first.');

  const existingRes = await wixData
    .query(COL_SHOOTERS)
    .eq('wixMemberId', member._id)
    .limit(1)
    .find({ suppressAuth: true });

  const isLeftHanded = Boolean(payload.isLeftHanded);
  const club = String(payload.club || 'NCC').trim();
  const division = String(payload.division || 'Snr').trim();
  const phone = String(payload.phone || '').trim();

  const incomingRifles = Array.isArray(payload.rifles)
    ? normalizeRifleLocker(payload.rifles, payload)
    : normalizeRifleLocker(existingRes.items?.[0]?.riflesJson, {
        defaultRifle: payload.defaultRifle ?? existingRes.items?.[0]?.defaultRifle,
        defaultCalibre: payload.defaultCalibre ?? existingRes.items?.[0]?.defaultCalibre,
        defaultPellet: payload.defaultPellet ?? existingRes.items?.[0]?.defaultPellet
      });

  const primaryRig =
    incomingRifles.find((r) => r.rigClass === 'OPEN') ||
    incomingRifles[0] || {
      rifleModel: String(payload.defaultRifle || '').trim(),
      calibreMm: ['4.5', '5.0', '5.5'].includes(String(payload.defaultCalibre)) ? String(payload.defaultCalibre) : '5.5',
      pelletSlug: String(payload.defaultPellet || '').trim()
    };

  const defaultRifle = primaryRig.rifleModel || '';
  const defaultCalibre = primaryRig.calibreMm || '5.5';
  const defaultPellet = primaryRig.pelletSlug || '';
  const riflesJson = JSON.stringify(incomingRifles);

  if (existingRes.items && existingRes.items.length > 0) {
    const rec = existingRes.items[0];
    if (payload.fullName && String(payload.fullName).trim()) {
      rec.fullName = String(payload.fullName).trim();
    }
    rec.isLeftHanded = isLeftHanded;
    rec.club = club;
    rec.division = division;
    rec.defaultRifle = defaultRifle;
    rec.defaultCalibre = defaultCalibre;
    rec.defaultPellet = defaultPellet;
    rec.riflesJson = riflesJson;
    if (phone) rec.phone = phone;
    const saved = await wixData.update(COL_SHOOTERS, rec, { suppressAuth: true });
    invalidateTrueScoreCache();
    saved.rifles = incomingRifles;
    return saved;
  }

  // Create brand-new sequential shooter ID starting after highest 10xx
  const shooterNumber = await getNextShooterNumber();
  const fullName =
    String(payload.fullName || '').trim() ||
    `${member.contactDetails?.firstName || ''} ${member.contactDetails?.lastName || ''}`.trim() ||
    member.profile?.nickname ||
    'Badger Shooter';

  const newShooter = {
    shooterNumber,
    shooterCode: String(shooterNumber),
    fullName,
    legacyIdsJson: '[]',
    aliasesJson: '[]',
    wixMemberId: member._id,
    contactId: member.contactId || '',
    email: String(member.loginEmail || '').trim().toLowerCase(),
    phone,
    club,
    division,
    isLeftHanded,
    defaultRifle,
    defaultCalibre,
    defaultPellet,
    riflesJson,
    claimStatus: 'LINKED',
    pendingClaimMemberId: '',
    pendingClaimEmail: '',
    active: true
  };
  const inserted = await wixData.insert(COL_SHOOTERS, newShooter, { suppressAuth: true });
  inserted.rifles = incomingRifles;
  return inserted;
});

export const requestShooterProfileClaim = webMethod(Permissions.SiteMember, async (shooterNumber) => {
  const { member } = await getCurrentMemberWithRole();
  if (!member) throw new Error('Please sign in first.');

  const num = Number(shooterNumber);
  const res = await wixData
    .query(COL_SHOOTERS)
    .eq('shooterNumber', num)
    .limit(1)
    .find({ suppressAuth: true });

  if (!res.items || res.items.length === 0) {
    throw new Error(`Shooter #${num} was not found.`);
  }
  const target = res.items[0];
  if (target.wixMemberId && target.wixMemberId !== member._id) {
    throw new Error('This Shooter ID is already linked to another member account.');
  }
  target.pendingClaimMemberId = member._id;
  target.pendingClaimEmail = String(member.loginEmail || '').trim().toLowerCase();
  target.claimStatus = 'PENDING_APPROVAL';
  await wixData.update(COL_SHOOTERS, target, { suppressAuth: true });
  return { ok: true, shooterNumber: num, status: 'PENDING_APPROVAL' };
});

export const registerMeForShoot = webMethod(Permissions.SiteMember, async (payload = {}) => {
  const { member } = await getCurrentMemberWithRole();
  if (!member) throw new Error('Please sign in to register for a shoot.');

  const shootId = String(payload.shootId || '').trim();
  if (!shootId) throw new Error('Please select a shoot.');

  const [shootRes, shooterRes] = await Promise.all([
    wixData.query(COL_SHOOTS).eq('_id', shootId).limit(1).find({ suppressAuth: true }),
    wixData.query(COL_SHOOTERS).eq('wixMemberId', member._id).limit(1).find({ suppressAuth: true })
  ]);

  const shoot = shootRes.items?.[0];
  if (!shoot) throw new Error('Selected shoot not found.');
  const shooter = shooterRes.items?.[0];
  if (!shooter) throw new Error('Please complete or claim your Shooter Profile first.');

  const entryClasses = Array.isArray(payload.entryClasses) && payload.entryClasses.length > 0
    ? payload.entryClasses
    : [shoot.matchType === 'SUB12_SUB20' ? 'SUB12' : 'OPEN'];
  const isCompeting = !entryClasses.includes('GUEST');
  const classRigs = payload.classRigs && typeof payload.classRigs === 'object' ? payload.classRigs : {};
  const firstClassRig = classRigs[entryClasses[0]] || classRigs.OPEN || classRigs.SUB12 || classRigs.SUB20 || null;

  const rifleModel = String(payload.rifleModel || firstClassRig?.rifleModel || shooter.defaultRifle || '').trim();
  const rawCal = String(payload.calibreMm || firstClassRig?.calibreMm || shooter.defaultCalibre || '5.5');
  const calibreMm = ['4.5', '5.0', '5.5'].includes(rawCal) ? rawCal : '5.5';
  const pelletSlug = String(payload.pelletSlug || firstClassRig?.pelletSlug || shooter.defaultPellet || '').trim();
  const isLeftHanded = payload.isLeftHanded !== undefined ? Boolean(payload.isLeftHanded) : Boolean(shooter.isLeftHanded);

  // Persist handedness & default fallback if shooter had none yet
  shooter.isLeftHanded = isLeftHanded;
  if (rifleModel && !shooter.defaultRifle) shooter.defaultRifle = rifleModel;
  if (calibreMm && !shooter.defaultCalibre) shooter.defaultCalibre = calibreMm;
  if (pelletSlug && !shooter.defaultPellet) shooter.defaultPellet = pelletSlug;
  await wixData.update(COL_SHOOTERS, shooter, { suppressAuth: true });

  // Upsert registration (Single Relay = 1)
  const existingReg = await wixData
    .query(COL_REGS)
    .eq('shootId', shoot._id)
    .eq('shooterNumber', Number(shooter.shooterNumber))
    .limit(1)
    .find({ suppressAuth: true });

  const regRecord = {
    ...(existingReg.items?.[0] || {}),
    shootId: shoot._id,
    shootSlug: shoot.shootSlug,
    shooterId: shooter._id,
    shooterNumber: Number(shooter.shooterNumber),
    shooterName: shooter.fullName,
    entryClassesJson: JSON.stringify(entryClasses),
    classRigsJson: JSON.stringify(classRigs),
    isCompeting,
    relay: 1,
    benchNumber: existingReg.items?.[0]?.benchNumber || 0,
    benchLocked: Boolean(existingReg.items?.[0]?.benchLocked),
    isLeftHanded,
    rifleModel,
    calibreMm,
    pelletSlug,
    source: existingReg.items?.[0]?.source || 'MEMBER_PORTAL',
    checkedIn: Boolean(existingReg.items?.[0]?.checkedIn)
  };

  if (regRecord._id) {
    return wixData.update(COL_REGS, regRecord, { suppressAuth: true });
  }
  return wixData.insert(COL_REGS, regRecord, { suppressAuth: true });
});

export const getMyPracticeUploadUrl = webMethod(Permissions.SiteMember, async (payload = {}) => {
  const { member } = await getCurrentMemberWithRole();
  if (!member) throw new Error('Please sign in to upload a scanned practice target.');

  const mimeType = String(payload.mimeType || 'image/webp');
  const ext = mimeType === 'image/jpeg' ? '.jpg' : '.webp';
  const safeName = String(payload.fileName || `practice-${Date.now()}${ext}`).replace(/[^a-zA-Z0-9._-]/g, '_');
  const elevatedGenerate = elevate(files.generateFileUploadUrl);
  const res = await elevatedGenerate(mimeType, {
    fileName: safeName,
    parentFolderId: TRUESCORE_MEDIA_FOLDER_ID
  });
  return { uploadUrl: res.uploadUrl, fileName: safeName, mimeType };
});

export const saveMyPracticeAndChronyLog = webMethod(Permissions.SiteMember, async (payload = {}) => {
  const { member } = await getCurrentMemberWithRole();
  if (!member) throw new Error('Please sign in to save practice targets & FX Chrony strings.');

  const shooterRes = await wixData
    .query(COL_SHOOTERS)
    .eq('wixMemberId', member._id)
    .limit(1)
    .find({ suppressAuth: true });
  const shooter = shooterRes.items?.[0];
  if (!shooter) throw new Error('Please create or claim your #10xx Shooter Profile first.');

  const sessionDate = String(payload.sessionDate || new Date().toISOString().slice(0, 10)).slice(0, 10);
  let weatherSummary = String(payload.weatherSummary || '').trim();
  let airDensityKgM3 = Number(payload.airDensityKgM3 || 0);

  if (!weatherSummary) {
    try {
      const wx = await fetchNorthcliffWeatherByDate(sessionDate, false);
      if (wx) {
        weatherSummary = wx.summary;
        airDensityKgM3 = Number(wx.weather.airDensityKgM3 || 0);
      }
    } catch (_e) {}
  }

  const hasTarget = Number(payload.totalScore || 0) > 0 || Number(payload.groupMm || 0) > 0;
  const hasChrony = Number(payload.chronyShotsCount || 0) > 0 || Number(payload.chronyAvgFps || 0) > 0;
  const logType = hasTarget && hasChrony ? 'COMBINED' : hasChrony ? 'CHRONY_ONLY' : payload.groupMm ? 'GROUPING' : 'TARGET_25M';

  const record = {
    shooterNumber: Number(shooter.shooterNumber),
    shooterName: shooter.fullName,
    wixMemberId: member._id,
    sessionDate,
    logType,
    rigId: String(payload.rigId || ''),
    rigClass: String(payload.rigClass || 'OPEN'),
    rifleModel: String(payload.rifleModel || shooter.defaultRifle || '').trim(),
    calibreMm: String(payload.calibreMm || shooter.defaultCalibre || '5.5'),
    pelletSlug: String(payload.pelletSlug || shooter.defaultPellet || '').trim(),
    pelletWeightGr: Number(payload.pelletWeightGr || 0),
    distanceM: Number(payload.distanceM || 25),
    totalScore: Number(payload.totalScore || 0),
    xCount: Number(payload.xCount || 0),
    firstMiss: Number(payload.firstMiss || 25),
    groupMm: Number(payload.groupMm || 0),
    bullScoresJson: typeof payload.bullScoresJson === 'string' ? payload.bullScoresJson : JSON.stringify(payload.bullScores || []),
    cardImageUrl: toPublicWixMediaUrl(payload.cardImageUrl || ''),
    chronyAvgFps: Number(payload.chronyAvgFps || 0),
    chronyEsFps: Number(payload.chronyEsFps || 0),
    chronySdFps: Number(payload.chronySdFps || 0),
    chronyEnergyFpe: Number(payload.chronyEnergyFpe || 0),
    chronyEnergyJoules: Number(payload.chronyEnergyJoules || 0),
    chronyShotsCount: Number(payload.chronyShotsCount || 0),
    chronyShotsJson: typeof payload.chronyShotsJson === 'string' ? payload.chronyShotsJson : JSON.stringify(payload.chronyShots || []),
    weatherSummary,
    airDensityKgM3,
    notes: String(payload.notes || '').trim()
  };

  return wixData.insert(COL_PRACTICE, record, { suppressAuth: true });
});

export const deleteMyPracticeLog = webMethod(Permissions.SiteMember, async (logId) => {
  const { member, isAdmin } = await getCurrentMemberWithRole();
  if (!member) throw new Error('Please sign in first.');
  const id = String(logId || '').trim();
  if (!id) throw new Error('Missing log ID.');
  const existing = await wixData.get(COL_PRACTICE, id, { suppressAuth: true });
  if (!existing) return { ok: true };
  if (existing.wixMemberId !== member._id && !isAdmin) {
    throw new Error('You can only delete your own practice logs.');
  }
  await wixData.remove(COL_PRACTICE, id, { suppressAuth: true });
  return { ok: true };
});

// ============================================================================
// 3. ADMIN CONSOLE: SHOOTS, WIX EVENTS SYNC, BENCH RANDOMISER & SCORING
// ============================================================================

async function _adminLoadConsoleData(payload = {}) {
  const seasonYear = Number(payload.seasonYear) || defaultSeasonYear();
  const wixEvents = await autoSyncUpcomingWixEvents({ force: true });

  const [seasonConfig, shoots, shooters] = await Promise.all([
    getSeasonConfig(seasonYear),
    queryAllItems(COL_SHOOTS),
    queryAllItems(COL_SHOOTERS)
  ]);

  for (const s of shooters) {
    s.rifles = normalizeRifleLocker(s.riflesJson, s);
  }

  return {
    seasonConfig,
    shoots: shoots.sort((a, b) => String(b.shootDate).localeCompare(String(a.shootDate))),
    shooters: shooters.sort((a, b) => Number(a.shooterNumber) - Number(b.shooterNumber)),
    pendingClaims: shooters.filter((s) => s.claimStatus === 'PENDING_APPROVAL'),
    wixEvents
  };
}

export const adminLoadConsoleData = webMethod(Permissions.SiteMember, async (payload = {}) => {
  await assertAdmin();
  return _adminLoadConsoleData(payload);
});

async function _adminLoadShootWorkspace(shootIdOrSlug) {
  const key = String(shootIdOrSlug || '').trim();
  const shootRes = await wixData
    .query(COL_SHOOTS)
    .eq('_id', key)
    .or(wixData.query(COL_SHOOTS).eq('shootSlug', key))
    .limit(1)
    .find({ suppressAuth: true });

  const shoot = shootRes.items?.[0];
  if (!shoot) throw new Error('Shoot not found.');

  if (shoot.wixEventId && (shoot.status === 'REGISTRATION' || shoot.status === 'SCORING')) {
    try {
      await syncGuestsForShootEvent(shoot, shoot.wixEventId, 1);
    } catch (_e) {}
  }

  const [registrations, cards] = await Promise.all([
    queryAllItems(COL_REGS, (q) => q.eq('shootSlug', shoot.shootSlug)),
    queryAllItems(COL_CARDS, (q) => q.eq('shootSlug', shoot.shootSlug))
  ]);

  return {
    shoot,
    registrations: registrations.sort(
      (a, b) => Number(a.relay || 1) - Number(b.relay || 1) || Number(a.benchNumber || 99) - Number(b.benchNumber || 99)
    ),
    cards
  };
}

export const adminLoadShootWorkspace = webMethod(Permissions.SiteMember, async (shootIdOrSlug) => {
  await assertAdmin();
  return _adminLoadShootWorkspace(shootIdOrSlug);
});

async function _adminCreateOrUpdateShoot(payload = {}) {
  const title = String(payload.title || '').trim();
  const shootDate = String(payload.shootDate || '').trim();
  const matchType = ['OPEN', 'SUB12_SUB20', 'SUB12', 'SUB20'].includes(payload.matchType)
    ? payload.matchType
    : 'OPEN';

  if (!title || !shootDate) {
    throw new Error('Shoot Title and Shoot Date are required.');
  }

  const dt = new Date(shootDate);
  const seasonYear = Number(payload.seasonYear) || dt.getFullYear() || new Date().getFullYear();
  const monthNumber = Number(payload.monthNumber) || dt.getMonth() + 1 || 1;
  const defaultStages = defaultStagesForMatchType(matchType);

  const existingDoc = payload._id ? await wixData.get(COL_SHOOTS, payload._id, { suppressAuth: true }) : {};
  const wantSandbox =
    Boolean(payload.isSandbox) ||
    String(payload.status || '').toUpperCase() === 'SANDBOX' ||
    (payload.status === undefined && isSandboxShoot(existingDoc));

  const slugBase = wantSandbox
    ? String(
        payload.shootSlug ||
          existingDoc.shootSlug ||
          `sandbox-${shootDate}-${matchType.toLowerCase()}-${Date.now().toString(36).slice(-4)}`
      )
        .toLowerCase()
        .replace(/[^a-z0-9-]+/g, '-')
    : String(payload.shootSlug || `${shootDate.slice(0, 7)}-${matchType.toLowerCase()}`)
        .toLowerCase()
        .replace(/[^a-z0-9-]+/g, '-');
  let weatherJson = payload.weather
    ? JSON.stringify(payload.weather)
    : existingDoc.weatherJson || '';
  let weatherSummary = payload.weatherSummary !== undefined
    ? String(payload.weatherSummary).trim()
    : existingDoc.weatherSummary || '';

  const dateChanged = existingDoc.shootDate && existingDoc.shootDate !== shootDate;
  if ((!weatherJson || dateChanged || payload.refreshWeather) && !payload.weather) {
    try {
      const isNight = /night/i.test(title);
      const fetched = await fetchNorthcliffWeatherByDate(shootDate, isNight);
      if (fetched) {
        weatherJson = JSON.stringify(fetched.weather);
        weatherSummary = fetched.summary;
      }
    } catch (_e) {}
  }

  const wixEventId = String(payload.wixEventId ?? existingDoc.wixEventId ?? '').trim();
  let wixEventTitle = String(payload.wixEventTitle ?? existingDoc.wixEventTitle ?? '').trim();
  let wixEventUrl = String(payload.wixEventUrl ?? existingDoc.wixEventUrl ?? '').trim();

  if (wixEventId && (!wixEventTitle || !wixEventUrl)) {
    const evList = await queryWixEventsSafe(50);
    const evMatch = evList.find((x) => x.id === wixEventId);
    if (evMatch) {
      wixEventTitle = evMatch.title || wixEventTitle;
      wixEventUrl = evMatch.wixEventUrl || wixEventUrl;
    }
  } else if (!wixEventId) {
    wixEventTitle = '';
    wixEventUrl = '';
  }

  const record = {
    ...existingDoc,
    shootSlug: payload.shootSlug || existingDoc.shootSlug || slugBase,
    title,
    shootDate,
    seasonYear,
    monthNumber,
    matchType,
    stagesJson: JSON.stringify(payload.stages || defaultStages),
    wixEventId,
    wixEventTitle,
    wixEventUrl,
    activeLanes: Number(payload.activeLanes) || 11,
    leftHandLanesJson: JSON.stringify(payload.leftHandLanes || [1, 11]),
    relayCount: 1,
    relayLabelsJson: JSON.stringify(['Single Relay']),
    weatherJson,
    weatherSummary,
    status: wantSandbox
      ? 'SANDBOX'
      : payload.status || (existingDoc.status === 'SANDBOX' ? 'REGISTRATION' : existingDoc.status) || 'REGISTRATION',
    loyaltyAwarded: Boolean(payload.loyaltyAwarded ?? existingDoc.loyaltyAwarded),
    notes: String(payload.notes ?? existingDoc.notes ?? '').trim()
  };

  const saved = record._id
    ? await wixData.update(COL_SHOOTS, record, { suppressAuth: true })
    : await wixData.insert(COL_SHOOTS, record, { suppressAuth: true });
  invalidateTrueScoreCache();

  if (saved.wixEventId) {
    try {
      await syncGuestsForShootEvent(saved, saved.wixEventId, 1);
    } catch (_e) {}
  }
  return saved;
}

export const adminCreateOrUpdateShoot = webMethod(Permissions.SiteMember, async (payload = {}) => {
  await assertAdmin();
  return _adminCreateOrUpdateShoot(payload);
});

async function _adminFetchShootWeather(payload = {}) {
  const shootDate = String(payload.shootDate || '').trim();
  const isNight = Boolean(payload.isNight) || /night/i.test(String(payload.title || ''));
  if (!shootDate) throw new Error('Please choose a Shoot Date first.');

  const fetched = await fetchNorthcliffWeatherByDate(shootDate, isNight);
  if (!fetched) {
    throw new Error(
      'Open-Meteo forecast is available within 16 days of the shoot date (and archive for all past dates). You can enter Kestrel range values manually or pull closer to match day.'
    );
  }

  if (payload.shootId) {
    const existing = await wixData.get(COL_SHOOTS, payload.shootId, { suppressAuth: true });
    if (existing) {
      existing.weatherJson = JSON.stringify(fetched.weather);
      existing.weatherSummary = fetched.summary;
      await wixData.update(COL_SHOOTS, existing, { suppressAuth: true });
    }
  }
  return fetched;
}

export const adminFetchShootWeather = webMethod(Permissions.SiteMember, async (payload = {}) => {
  await assertAdmin();
  return _adminFetchShootWeather(payload);
});

async function _adminResolveShooterClaim({ shooterNumber, approve } = {}) {
  const res = await wixData
    .query(COL_SHOOTERS)
    .eq('shooterNumber', Number(shooterNumber))
    .limit(1)
    .find({ suppressAuth: true });
  const shooter = res.items?.[0];
  if (!shooter) throw new Error('Shooter not found.');

  if (approve && shooter.pendingClaimMemberId) {
    shooter.wixMemberId = shooter.pendingClaimMemberId;
    if (shooter.pendingClaimEmail) shooter.email = shooter.pendingClaimEmail;
    shooter.claimStatus = 'LINKED';
  } else {
    shooter.claimStatus = 'UNCLAIMED';
  }
  shooter.pendingClaimMemberId = '';
  shooter.pendingClaimEmail = '';
  return wixData.update(COL_SHOOTERS, shooter, { suppressAuth: true });
}

export const adminResolveShooterClaim = webMethod(Permissions.SiteMember, async (payload = {}) => {
  await assertAdmin();
  return _adminResolveShooterClaim(payload);
});

async function _adminAddOrUpdateShooterAndRegister(payload = {}) {
  const shootSlug = String(payload.shootSlug || '').trim();
  const shootRes = await wixData.query(COL_SHOOTS).eq('shootSlug', shootSlug).limit(1).find({ suppressAuth: true });
  const shoot = shootRes.items?.[0];
  if (!shoot) throw new Error('Shoot not found.');

  let shooter = null;
  if (payload.shooterNumber) {
    const sr = await wixData
      .query(COL_SHOOTERS)
      .eq('shooterNumber', Number(payload.shooterNumber))
      .limit(1)
      .find({ suppressAuth: true });
    shooter = sr.items?.[0] || null;
  }

  if (!shooter) {
    const fullName = String(payload.fullName || '').trim();
    if (!fullName) throw new Error('Shooter Full Name is required.');
    const nextNum = await getNextShooterNumber();
    shooter = await wixData.insert(
      COL_SHOOTERS,
      {
        shooterNumber: nextNum,
        shooterCode: String(nextNum),
        fullName,
        legacyIdsJson: '[]',
        aliasesJson: '[]',
        wixMemberId: '',
        contactId: '',
        email: String(payload.email || '').trim().toLowerCase(),
        phone: String(payload.phone || '').trim(),
        club: String(payload.club || 'Visitor').trim(),
        division: String(payload.division || 'Snr').trim(),
        isLeftHanded: Boolean(payload.isLeftHanded),
        defaultRifle: String(payload.rifleModel || '').trim(),
        defaultCalibre: String(payload.calibreMm || '5.5'),
        defaultPellet: String(payload.pelletSlug || '').trim(),
        claimStatus: 'UNCLAIMED',
        pendingClaimMemberId: '',
        pendingClaimEmail: '',
        active: true
      },
      { suppressAuth: true }
    );
  } else if (payload.isLeftHanded !== undefined) {
    shooter.isLeftHanded = Boolean(payload.isLeftHanded);
    if (payload.rifleModel) shooter.defaultRifle = String(payload.rifleModel).trim();
    if (payload.calibreMm) shooter.defaultCalibre = String(payload.calibreMm);
    if (payload.pelletSlug) shooter.defaultPellet = String(payload.pelletSlug).trim();
    shooter = await wixData.update(COL_SHOOTERS, shooter, { suppressAuth: true });
  }

  const entryClasses = Array.isArray(payload.entryClasses) && payload.entryClasses.length > 0
    ? payload.entryClasses
    : [shoot.matchType === 'SUB12_SUB20' ? 'SUB12' : 'OPEN'];
  const isCompeting = payload.isCompeting !== undefined ? Boolean(payload.isCompeting) : !entryClasses.includes('GUEST');

  const existingReg = await wixData
    .query(COL_REGS)
    .eq('shootSlug', shoot.shootSlug)
    .eq('shooterNumber', Number(shooter.shooterNumber))
    .limit(1)
    .find({ suppressAuth: true });

  const classRigs = payload.classRigs && typeof payload.classRigs === 'object' ? payload.classRigs : {};

  const regData = {
    ...(existingReg.items?.[0] || {}),
    shootId: shoot._id,
    shootSlug: shoot.shootSlug,
    shooterId: shooter._id,
    shooterNumber: Number(shooter.shooterNumber),
    shooterName: shooter.fullName,
    entryClassesJson: JSON.stringify(entryClasses),
    classRigsJson: Object.keys(classRigs).length > 0 ? JSON.stringify(classRigs) : existingReg.items?.[0]?.classRigsJson || '{}',
    isCompeting,
    relay: 1,
    benchNumber: payload.benchNumber !== undefined ? Number(payload.benchNumber) : existingReg.items?.[0]?.benchNumber || 0,
    benchLocked: payload.benchLocked !== undefined ? Boolean(payload.benchLocked) : Boolean(existingReg.items?.[0]?.benchLocked),
    isLeftHanded: Boolean(shooter.isLeftHanded),
    rifleModel: String(payload.rifleModel || shooter.defaultRifle || '').trim(),
    calibreMm: String(payload.calibreMm || shooter.defaultCalibre || '5.5'),
    pelletSlug: String(payload.pelletSlug || shooter.defaultPellet || '').trim(),
    source: existingReg.items?.[0]?.source || 'ADMIN_MANUAL',
    checkedIn: payload.checkedIn !== undefined ? Boolean(payload.checkedIn) : true
  };

  const savedReg = regData._id
    ? await wixData.update(COL_REGS, regData, { suppressAuth: true })
    : await wixData.insert(COL_REGS, regData, { suppressAuth: true });

  return { shooter, registration: savedReg };
}

export const adminAddOrUpdateShooterAndRegister = webMethod(Permissions.SiteMember, async (payload = {}) => {
  await assertAdmin();
  return _adminAddOrUpdateShooterAndRegister(payload);
});

async function _adminSyncWixEventGuests({ shootSlug, wixEventId, relayNumber = 1 } = {}) {
  const shootRes = await wixData.query(COL_SHOOTS).eq('shootSlug', shootSlug).limit(1).find({ suppressAuth: true });
  const shoot = shootRes.items?.[0];
  if (!shoot) throw new Error('Shoot not found.');

  const targetEventId = String(wixEventId || shoot.wixEventId || '').trim();
  if (!targetEventId) throw new Error('Please link a Wix Event ID first.');

  if (shoot.wixEventId !== targetEventId) {
    const evList = await queryWixEventsSafe(50);
    const evMatch = evList.find((x) => x.id === targetEventId);
    shoot.wixEventId = targetEventId;
    if (evMatch) {
      shoot.wixEventTitle = evMatch.title || shoot.wixEventTitle || '';
      shoot.wixEventUrl = evMatch.wixEventUrl || shoot.wixEventUrl || '';
    }
    await wixData.update(COL_SHOOTS, shoot, { suppressAuth: true });
  }

  return syncGuestsForShootEvent(shoot, targetEventId, relayNumber);
}

export const adminSyncWixEventGuests = webMethod(Permissions.SiteMember, async (payload = {}) => {
  await assertAdmin();
  return _adminSyncWixEventGuests(payload);
});

// ============================================================================
// 4. NORTHCLIFF 11-BENCH RANDOMISER (Left-Handed Priority -> Lanes 1 & 11)
// ============================================================================

function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

async function _adminRandomiseBenches(shootSlug) {
  const shootRes = await wixData.query(COL_SHOOTS).eq('shootSlug', shootSlug).limit(1).find({ suppressAuth: true });
  const shoot = shootRes.items?.[0];
  if (!shoot) throw new Error('Shoot not found.');

  const baseLanes = Number(shoot.activeLanes) || 11;
  const leftHandLanes = safeJsonParse(shoot.leftHandLanesJson, [1, 11]).map(Number);
  const regs = await queryAllItems(COL_REGS, (q) => q.eq('shootSlug', shoot.shootSlug));
  const totalLanes = Math.max(baseLanes, regs.length);

  const warnings = [];
  const updates = [];
  const usedBenches = new Set();

  for (const r of regs) {
    r.relay = 1;
    if (r.benchLocked && Number(r.benchNumber) >= 1 && Number(r.benchNumber) <= totalLanes) {
      usedBenches.add(Number(r.benchNumber));
    }
  }

  const unlockedLefties = shuffleArray(regs.filter((r) => !r.benchLocked && r.isLeftHanded));
  const unlockedRighties = shuffleArray(regs.filter((r) => !r.benchLocked && !r.isLeftHanded));
  const freeLeftBenches = shuffleArray(leftHandLanes.filter((b) => b <= totalLanes && !usedBenches.has(b)));

  // 1. Assign Left-Handed shooters to Lane 1 and/or Lane 11 first
  const overflowLefties = [];
  for (const lefty of unlockedLefties) {
    if (freeLeftBenches.length > 0) {
      const lane = freeLeftBenches.shift();
      lefty.benchNumber = lane;
      usedBenches.add(lane);
      updates.push(lefty);
    } else {
      overflowLefties.push(lefty);
      warnings.push(
        `More than ${leftHandLanes.length} left-handed shooters (${lefty.shooterName}) — placed on a standard open lane.`
      );
    }
  }

  // 2. Shuffle remaining open benches on the single firing line
  const allRemainingBenches = [];
  for (let b = 1; b <= totalLanes; b += 1) {
    if (!usedBenches.has(b)) allRemainingBenches.push(b);
  }
  const shuffledBenches = shuffleArray(allRemainingBenches);

  for (const shooterReg of [...overflowLefties, ...unlockedRighties]) {
    shooterReg.benchNumber = shuffledBenches.length > 0 ? shuffledBenches.shift() : 0;
    updates.push(shooterReg);
  }

  for (const u of updates) {
    await wixData.update(COL_REGS, u, { suppressAuth: true });
  }

  return {
    ok: true,
    relaysAssigned: 1,
    totalLanesUsed: totalLanes,
    updatedCount: updates.length,
    warnings
  };
}

export const adminRandomiseBenches = webMethod(Permissions.SiteMember, async (shootSlug) => {
  await assertAdmin();
  return _adminRandomiseBenches(shootSlug);
});

// ============================================================================
// 5. TARGET IMAGE UPLOAD, CARD SAVING & BADGER MARKSMAN REWARDS DISPATCH
// ============================================================================

async function _adminGetCardUploadUrl(payload = {}) {
  const mimeType = String(payload.mimeType || 'image/webp');
  const ext = mimeType === 'image/jpeg' ? '.jpg' : '.webp';
  const safeName = String(payload.fileName || `card-${Date.now()}${ext}`).replace(/[^a-zA-Z0-9._-]/g, '_');
  const elevatedGenerate = elevate(files.generateFileUploadUrl);
  const res = await elevatedGenerate(mimeType, {
    fileName: safeName,
    parentFolderId: TRUESCORE_MEDIA_FOLDER_ID
  });
  return { uploadUrl: res.uploadUrl, fileName: safeName, mimeType };
}

export const adminGetCardUploadUrl = webMethod(Permissions.SiteMember, async (payload = {}) => {
  await assertAdmin();
  return _adminGetCardUploadUrl(payload);
});

async function _adminSaveScoredCards({ shootSlug, cards = [] } = {}) {
  const shootRes = await wixData.query(COL_SHOOTS).eq('shootSlug', shootSlug).limit(1).find({ suppressAuth: true });
  const shoot = shootRes.items?.[0];
  if (!shoot) throw new Error('Shoot not found.');
  if (String(shoot.status || '').toUpperCase() === 'PUBLISHED') {
    throw new Error(
      'This shoot is closed & finalised. Click "Re-Open Shoot for Query" on Tab 5 / Rankings if you need to amend a card.'
    );
  }

  const [shooters, regs, existingCards] = await Promise.all([
    queryAllItems(COL_SHOOTERS),
    queryAllItems(COL_REGS, (q) => q.eq('shootSlug', shoot.shootSlug)),
    queryAllItems(COL_CARDS, (q) => q.eq('shootSlug', shoot.shootSlug))
  ]);

  const shooterMap = new Map(shooters.map((s) => [Number(s.shooterNumber), s]));
  const regMap = new Map(regs.map((r) => [Number(r.shooterNumber), r]));
  const cardByKey = new Map(existingCards.map((c) => [c.cardKey, c]));

  const saved = [];
  for (const incoming of cards) {
    const sNum = Number(incoming.shooterNumber);
    if (!sNum || !incoming.stageKey) continue;

    const shooter = shooterMap.get(sNum);
    const reg = regMap.get(sNum);
    const stageKey = String(incoming.stageKey);
    const cardKey = `${shoot.shootSlug}__${sNum}__${stageKey}`;

    const entryClass =
      incoming.entryClass ||
      (stageKey === 'GROUPING'
        ? 'GROUPING'
        : stageKey.startsWith('SUB12')
          ? 'SUB12'
          : stageKey.startsWith('SUB20')
            ? 'SUB20'
            : 'OPEN');

    // Non-competing / Guest / Sandbox filter
    let countsForRanking = isSandboxShoot(shoot)
      ? false
      : incoming.countsForRanking !== undefined
        ? Boolean(incoming.countsForRanking)
        : true;
    if (reg) {
      const regClasses = safeJsonParse(reg.entryClassesJson, ['OPEN']);
      if (reg.isCompeting === false || regClasses.includes('GUEST')) {
        countsForRanking = false;
      } else if ((entryClass === 'SUB12' || entryClass === 'SUB20') && !regClasses.includes(entryClass) && !regClasses.includes('OPEN')) {
        countsForRanking = false;
      }
    }
    if (stageKey === 'GROUPING' && incoming.suspectedShortShot && !incoming.adminConfirmedFiveShots) {
      countsForRanking = false;
    }

    // Resolve per-class rig from registration classRigsJson or shooter's Rifle Locker
    const regClassRigs = safeJsonParse(reg?.classRigsJson, {});
    const locker = normalizeRifleLocker(shooter?.riflesJson, shooter);
    const matchedLockerRig =
      locker.find((r) => r.rigClass === entryClass) ||
      (entryClass === 'GROUPING' ? locker.find((r) => r.rigClass === 'OPEN') : null) ||
      locker[0] ||
      null;
    const chosenClassRig =
      regClassRigs[entryClass] ||
      (entryClass === 'GROUPING' ? regClassRigs.OPEN : null) ||
      null;

    const resolvedRifle = String(
      incoming.rifleModel || chosenClassRig?.rifleModel || reg?.rifleModel || matchedLockerRig?.rifleModel || shooter?.defaultRifle || ''
    );
    const resolvedPellet = String(
      incoming.pelletSlug || chosenClassRig?.pelletSlug || reg?.pelletSlug || matchedLockerRig?.pelletSlug || shooter?.defaultPellet || ''
    );
    const resolvedCalibre = Number(
      incoming.calibreMm || chosenClassRig?.calibreMm || reg?.calibreMm || matchedLockerRig?.calibreMm || shooter?.defaultCalibre || 5.5
    );

    const record = {
      ...(cardByKey.get(cardKey) || {}),
      cardKey,
      shootId: shoot._id,
      shootSlug: shoot.shootSlug,
      shootDate: shoot.shootDate,
      seasonYear: Number(shoot.seasonYear),
      shooterId: shooter?._id || String(sNum),
      shooterNumber: sNum,
      shooterName: shooter?.fullName || incoming.shooterName || `Shooter #${sNum}`,
      club: shooter?.club || 'Visitor',
      division: shooter?.division || 'Snr',
      entryClass,
      countsForRanking,
      stageKey,
      distanceM: Number(incoming.distanceM) || (stageKey.startsWith('50M') || stageKey === 'GROUPING' ? 50 : 25),
      totalScore: Number(incoming.totalScore || 0),
      xCount: Number(incoming.xCount || 0),
      firstMiss: Number(incoming.firstMiss || 25),
      bullScoresJson:
        typeof incoming.bullScoresJson === 'string'
          ? incoming.bullScoresJson
          : JSON.stringify(incoming.bullScores || []),
      groupMm: Number(incoming.groupMm || 0),
      groupMoa: Number(incoming.groupMoa || 0),
      calibreMm: resolvedCalibre,
      selectedBull: String(incoming.selectedBull || ''),
      suspectedShortShot: Boolean(incoming.suspectedShortShot),
      allBullsJson:
        typeof incoming.allBullsJson === 'string'
          ? incoming.allBullsJson
          : JSON.stringify(incoming.allBulls || {}),
      rifleModel: resolvedRifle,
      pelletSlug: resolvedPellet,
      cardImageUrl: toPublicWixMediaUrl(incoming.cardImageUrl || cardByKey.get(cardKey)?.cardImageUrl || ''),
      adminVerified: true
    };

    const out = record._id
      ? await wixData.update(COL_CARDS, record, { suppressAuth: true })
      : await wixData.insert(COL_CARDS, record, { suppressAuth: true });
    saved.push(out);
  }

  if (shoot.status === 'REGISTRATION' && !isSandboxShoot(shoot)) {
    shoot.status = 'SCORING';
    await wixData.update(COL_SHOOTS, shoot, { suppressAuth: true });
  }
  invalidateTrueScoreCache();

  return { ok: true, savedCount: saved.length };
}

export const adminSaveScoredCards = webMethod(Permissions.SiteMember, async (payload = {}) => {
  await assertAdmin();
  return _adminSaveScoredCards(payload);
});

async function _adminPreviewLoyaltyAwards(shootSlug) {
  const shootRes = await wixData.query(COL_SHOOTS).eq('shootSlug', shootSlug).limit(1).find({ suppressAuth: true });
  const shoot = shootRes.items?.[0];
  if (!shoot) throw new Error('Shoot not found.');

  const [cfg, shooters, allCards] = await Promise.all([
    getSeasonConfig(shoot.seasonYear),
    queryAllItems(COL_SHOOTERS),
    queryAllItems(COL_CARDS)
  ]);

  const shootersByNum = new Map(shooters.map((s) => [Number(s.shooterNumber), s]));
  const matchCards = allCards.filter((c) => c.shootSlug === shoot.shootSlug);
  const priorCards = allCards.filter(
    (c) => c.shootSlug !== shoot.shootSlug && String(c.shootDate) < String(shoot.shootDate)
  );

  const matchResults = buildSingleMatchResults(shoot, matchCards, shootersByNum);
  const awardsMap = new Map();

  function addReason(sNum, pts, label) {
    if (!pts || pts <= 0) return;
    if (!awardsMap.has(sNum)) {
      const sh = shootersByNum.get(sNum);
      awardsMap.set(sNum, {
        shooterNumber: sNum,
        shooterName: sh?.fullName || `Shooter #${sNum}`,
        contactId: sh?.contactId || '',
        wixMemberId: sh?.wixMemberId || '',
        email: sh?.email || '',
        points: 0,
        reasons: []
      });
    }
    const entry = awardsMap.get(sNum);
    entry.points += pts;
    entry.reasons.push(`${label} (+${pts})`);
  }

  // 1. Attendance / Completion (+15 pts) + Perfect 250 Card (+100 pts)
  const participants = new Set(matchCards.map((c) => Number(c.shooterNumber)));
  for (const sNum of participants) {
    addReason(sNum, Number(cfg.ptsShootComplete || 15), 'Shoot Completed');
    const shooterMatchCards = matchCards.filter((c) => Number(c.shooterNumber) === sNum && c.stageKey !== 'GROUPING');
    for (const mc of shooterMatchCards) {
      if (Number(mc.totalScore) === 250) {
        addReason(sNum, Number(cfg.ptsPerfect250 || 100), `250 Club (${mc.stageKey})`);
      }
    }
  }

  // 2. Class Podiums (+50 / +30 / +20)
  const podiumTables = [
    { label: 'Open', rows: matchResults.open },
    { label: 'Sub-12', rows: matchResults.sub12 },
    { label: 'Sub-20', rows: matchResults.sub20 },
    { label: 'Grouping', rows: matchResults.grouping.filter((g) => g.competing) }
  ];
  for (const tbl of podiumTables) {
    if (tbl.rows[0]) addReason(tbl.rows[0].shooterNumber, Number(cfg.ptsPodium1 || 50), `1st Place ${tbl.label}`);
    if (tbl.rows[1]) addReason(tbl.rows[1].shooterNumber, Number(cfg.ptsPodium2 || 30), `2nd Place ${tbl.label}`);
    if (tbl.rows[2]) addReason(tbl.rows[2].shooterNumber, Number(cfg.ptsPodium3 || 20), `3rd Place ${tbl.label}`);
  }

  // 3. Personal Best (+20 pts if >= 2 prior shoots in Open)
  for (const row of matchResults.open) {
    const sNum = row.shooterNumber;
    const priorByShoot = new Map();
    for (const pc of priorCards) {
      if (Number(pc.shooterNumber) !== sNum || pc.entryClass !== 'OPEN') continue;
      priorByShoot.set(pc.shootSlug, (priorByShoot.get(pc.shootSlug) || 0) + Number(pc.totalScore || 0));
    }
    if (priorByShoot.size >= 2) {
      const priorBest = Math.max(...priorByShoot.values());
      if (row.totalScore > priorBest) {
        addReason(sNum, Number(cfg.ptsPersonalBest || 20), `New Open PB (${row.totalScore} > ${priorBest})`);
      }
    }
  }

  return {
    shoot,
    alreadyAwarded: Boolean(shoot.loyaltyAwarded),
    awards: Array.from(awardsMap.values()).sort((a, b) => b.points - a.points)
  };
}

export const adminPreviewLoyaltyAwards = webMethod(Permissions.SiteMember, async (shootSlug) => {
  await assertAdmin();
  return _adminPreviewLoyaltyAwards(shootSlug);
});

async function _adminPublishShootAndAwardLoyalty({ shootSlug, awardLoyalty = true, selectedShooterNumbers = null } = {}) {
  const preview = await _adminPreviewLoyaltyAwards(shootSlug);
  const shoot = preview.shoot;
  if (isSandboxShoot(shoot)) {
    throw new Error(
      'This is a Testing / Sandbox Shoot — it is intentionally blocked from publishing to Official Rankings or dispatching Marksman Rewards.'
    );
  }

    const loyaltyResults = [];
    if (awardLoyalty && !shoot.loyaltyAwarded) {
      const elevatedSearch = elevate(accounts.searchAccounts);
      const elevatedCreate = elevate(accounts.createAccount);
      const elevatedEarn = elevate(accounts.earnPoints);
      const elevatedQueryContacts = elevate(contacts.queryContacts);

      const allowedSet = Array.isArray(selectedShooterNumbers)
        ? new Set(selectedShooterNumbers.map(Number))
        : null;

      for (const aw of preview.awards) {
        if (allowedSet && !allowedSet.has(aw.shooterNumber)) continue;
        if (aw.points <= 0) continue;

        let contactId = aw.contactId;
        if (!contactId && aw.email) {
          try {
            const cFound = await elevatedQueryContacts().eq('primaryInfo.email', aw.email).limit(1).find();
            contactId = cFound?.items?.[0]?._id || '';
          } catch (_e) {
            contactId = '';
          }
        }

        if (!contactId) {
          loyaltyResults.push({
            shooterNumber: aw.shooterNumber,
            shooterName: aw.shooterName,
            awarded: false,
            reason: 'No Wix Contact/Email linked yet'
          });
          continue;
        }

        try {
          let accountId = '';
          const searchRes = await elevatedSearch({ filter: { contactId }, cursorPaging: { limit: 1 } });
          if (searchRes?.accounts?.length > 0) {
            accountId = searchRes.accounts[0]._id;
          } else {
            const createdAcc = await elevatedCreate(contactId);
            accountId = createdAcc?.account?._id || '';
          }

          if (accountId) {
            const idempotencyKey = deterministicGuid(`truescore-${shoot.shootSlug}-${aw.shooterNumber}`);
            const description = `${shoot.title}: ${aw.reasons.join(', ')}`.slice(0, 98);
            await elevatedEarn(accountId, {
              amount: aw.points,
              description,
              appId: LOYALTY_APP_ID,
              idempotencyKey
            });
            loyaltyResults.push({
              shooterNumber: aw.shooterNumber,
              shooterName: aw.shooterName,
              points: aw.points,
              awarded: true
            });
          }
        } catch (err) {
          loyaltyResults.push({
            shooterNumber: aw.shooterNumber,
            shooterName: aw.shooterName,
            awarded: false,
            reason: err?.message || String(err)
          });
        }
      }

      shoot.loyaltyAwarded = true;
      shoot.loyaltySummaryJson = JSON.stringify(loyaltyResults);
    }

    shoot.status = 'PUBLISHED';
    await wixData.update(COL_SHOOTS, shoot, { suppressAuth: true });
    invalidateTrueScoreCache();

    return {
      ok: true,
      shootStatus: 'PUBLISHED',
      loyaltyResults
    };
}

export const adminPublishShootAndAwardLoyalty = webMethod(Permissions.SiteMember, async (payload = {}) => {
  await assertAdmin();
  return _adminPublishShootAndAwardLoyalty(payload);
});

async function _adminDeleteSandboxShoot(shootSlug) {
  const slug = String(shootSlug || '').trim();
  if (!slug) throw new Error('Missing shootSlug.');
  const shootRes = await wixData.query(COL_SHOOTS).eq('shootSlug', slug).limit(1).find({ suppressAuth: true });
  const shoot = shootRes.items?.[0];
  if (!shoot) throw new Error('Testing shoot not found.');
  if (!isSandboxShoot(shoot)) {
    throw new Error('Safety guard: Only Testing / Sandbox shoots can be deleted.');
  }

  const [regs, cards] = await Promise.all([
    queryAllItems(COL_REGS, (q) => q.eq('shootSlug', shoot.shootSlug)),
    queryAllItems(COL_CARDS, (q) => q.eq('shootSlug', shoot.shootSlug))
  ]);

  for (const r of regs) {
    if (r._id) await wixData.remove(COL_REGS, r._id, { suppressAuth: true });
  }
  for (const c of cards) {
    if (c._id) await wixData.remove(COL_CARDS, c._id, { suppressAuth: true });
  }
  await wixData.remove(COL_SHOOTS, shoot._id, { suppressAuth: true });
  invalidateTrueScoreCache();
  return { ok: true, deletedCards: cards.length, deletedRegistrations: regs.length };
}

export const adminDeleteSandboxShoot = webMethod(Permissions.SiteMember, async (shootSlug) => {
  await assertAdmin();
  return _adminDeleteSandboxShoot(shootSlug);
});

/**
 * Backend-Only Admin RPC Dispatcher:
 * Exported as a plain backend function (NOT a webMethod, so browsers cannot call
 * it directly). Called exclusively from backend/http-functions.js AFTER verifying
 * TRUESCORE_ADMIN_KEY in Wix Secrets Manager.
 */
export async function executeAdminRpcAction(action, payload = {}) {
  switch (String(action || '')) {
    case 'loadConsole':
      return _adminLoadConsoleData(payload || {});
    case 'loadShootWorkspace':
      return _adminLoadShootWorkspace(payload?.shootSlug);
    case 'saveShoot':
      return _adminCreateOrUpdateShoot(payload || {});
    case 'fetchWeather':
      return _adminFetchShootWeather(payload || {});
    case 'resolveClaim':
      return _adminResolveShooterClaim(payload || {});
    case 'saveShooterAndReg':
      return _adminAddOrUpdateShooterAndRegister(payload || {});
    case 'syncWixEvent':
      return _adminSyncWixEventGuests(payload || {});
    case 'randomiseBenches':
      return _adminRandomiseBenches(payload?.shootSlug);
    case 'getCardUploadUrl':
      return _adminGetCardUploadUrl(payload || {});
    case 'saveScoredCards':
      return _adminSaveScoredCards(payload || {});
    case 'previewLoyalty':
      return _adminPreviewLoyaltyAwards(payload?.shootSlug);
    case 'publishShoot':
      return _adminPublishShootAndAwardLoyalty(payload || {});
    case 'deleteSandboxShoot':
      return _adminDeleteSandboxShoot(payload?.shootSlug);
    case 'getLeaderboards':
      return getPublicLeaderboardBundle(payload || {});
    default:
      throw new Error(`Unknown admin action: ${action}`);
  }
}
