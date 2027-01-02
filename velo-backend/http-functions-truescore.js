/*******************************************************************************
 * Badger Air Sport — TrueScore Standalone Mobile PWA HTTP Endpoints
 * Merge / append these functions into Wix Editor -> Backend -> http-functions.js
 *
 * Powers your standalone auto-updating PWA (https://badgerairsport.club or
 * GitHub/Cloudflare Pages) so any git push updates the phone app immediately
 * while reading & writing directly to your live Wix CMS collections!
 *
 * Live Endpoints once published:
 * - GET  https://www.badgerairsport.co.za/_functions/truescoreRankings?year=2026
 * - POST https://www.badgerairsport.co.za/_functions/truescoreShooterSync
 * - POST https://www.badgerairsport.co.za/_functions/truescorePracticeLog
 *******************************************************************************/

import { ok, badRequest, serverError, response } from 'wix-http-functions';
import wixData from 'wix-data';
import { getPublicLeaderboardBundle } from 'backend/truescore.web';

const ALLOWED_CORS_HEADERS = {
  'Content-Type': 'application/json',
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type'
};

export function options_truescoreRankings() {
  return response({ status: 204, headers: ALLOWED_CORS_HEADERS });
}

export function options_truescoreShooterSync() {
  return response({ status: 204, headers: ALLOWED_CORS_HEADERS });
}

export function options_truescorePracticeLog() {
  return response({ status: 204, headers: ALLOWED_CORS_HEADERS });
}

export async function get_truescoreRankings(request) {
  try {
    const seasonYear = Number(request.query?.year || 0);
    const shootSlug = String(request.query?.shoot || '');
    const data = await getPublicLeaderboardBundle({ seasonYear, shootSlug });
    return ok({
      headers: {
        ...ALLOWED_CORS_HEADERS,
        'Cache-Control': 'public, max-age=120, stale-while-revalidate=600'
      },
      body: JSON.stringify({ ok: true, data })
    });
  } catch (err) {
    return serverError({
      headers: ALLOWED_CORS_HEADERS,
      body: JSON.stringify({ ok: false, error: err?.message || String(err) })
    });
  }
}

// Verify shooter by (#10xx Shooter Number + registered Email) to sync Rifle Locker & Practice Logs on PWA
export async function post_truescoreShooterSync(request) {
  try {
    const body = await request.body.json();
    const shooterNumber = Number(body.shooterNumber || 0);
    const email = String(body.email || '').trim().toLowerCase();
    if (!shooterNumber || !email) {
      return badRequest({
        headers: ALLOWED_CORS_HEADERS,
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
        headers: ALLOWED_CORS_HEADERS,
        body: JSON.stringify({ ok: false, error: `Shooter #${shooterNumber} not found.` })
      });
    }

    const storedEmail = String(shooter.email || '').trim().toLowerCase();
    if (storedEmail && storedEmail !== email) {
      return badRequest({
        headers: ALLOWED_CORS_HEADERS,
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
      headers: ALLOWED_CORS_HEADERS,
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
      headers: ALLOWED_CORS_HEADERS,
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
        headers: ALLOWED_CORS_HEADERS,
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
      return badRequest({ headers: ALLOWED_CORS_HEADERS, body: JSON.stringify({ ok: false, error: 'Shooter not found.' }) });
    }
    const storedEmail = String(shooter.email || '').trim().toLowerCase();
    if (storedEmail && storedEmail !== email) {
      return badRequest({ headers: ALLOWED_CORS_HEADERS, body: JSON.stringify({ ok: false, error: 'Email mismatch.' }) });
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

    return ok({ headers: ALLOWED_CORS_HEADERS, body: JSON.stringify({ ok: true, saved }) });
  } catch (err) {
    return serverError({
      headers: ALLOWED_CORS_HEADERS,
      body: JSON.stringify({ ok: false, error: err?.message || String(err) })
    });
  }
}
