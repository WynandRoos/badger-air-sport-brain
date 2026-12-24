/*******************************************************************************
 * Badger Air Sport — TrueScore Web Velo Page Bridge Snippets (3 Pages)
 * Turn ON Dev Mode in Wix Editor -> paste the matching snippet into the Page Code
 * panel at the bottom of each page, with the HTML Embed element ID set as shown.
 *******************************************************************************/

// =============================================================================
// PAGE 1: /rankings (or /club-rankings — Public Season & Match Leaderboards)
// HTML Embed Element ID in Wix Editor: #htmlTrueScoreLeaderboards
// =============================================================================
import { getPublicLeaderboardBundle } from 'backend/truescore.web';

$w.onReady(function () {
  const embed = $w('#htmlTrueScoreLeaderboards');

  embed.postMessage({ type: 'ts-velo-ready', mode: 'LIVE_WIX' });

  embed.onMessage(async (event) => {
    const msg = event.data || {};
    if (msg.type === 'ts-iframe-ready') {
      embed.postMessage({ type: 'ts-velo-ready', mode: 'LIVE_WIX' });
      return;
    }
    if (msg.type === 'bas-resize' && msg.height) {
      return;
    }
    if (msg.type !== 'ts-public-rpc') return;

    const { requestId, action, payload } = msg;
    try {
      let result;
      if (action === 'getLeaderboards') {
        result = await getPublicLeaderboardBundle(payload || {});
      } else {
        throw new Error(`Unknown public action: ${action}`);
      }
      embed.postMessage({ type: 'ts-public-rpc-result', requestId, ok: true, result });
    } catch (err) {
      embed.postMessage({
        type: 'ts-public-rpc-result',
        requestId,
        ok: false,
        error: err && err.message ? err.message : String(err)
      });
    }
  });
});


// =============================================================================
// PAGE 2: /shooter-profile (Create as a Regular Blank Page under Site Menu —
// NOT inside Member Pages, so Wix does not force its huge orange Profile Card on mobile!
// Then click your Login Bar -> Manage Menu -> + Add Menu Item -> Link -> /shooter-profile)
// HTML Embed Element ID in Wix Editor: #htmlShooterHub
// =============================================================================
import { authentication } from 'wix-members-frontend';
import {
  getMyShooterAndLoyaltyHub,
  createOrUpdateMyShooterProfile,
  requestShooterProfileClaim,
  registerMeForShoot,
  getMyPracticeUploadUrl,
  saveMyPracticeAndChronyLog,
  deleteMyPracticeLog
} from 'backend/truescore.web';

$w.onReady(function () {
  const hub = $w('#htmlShooterHub');

  hub.postMessage({ type: 'ts-velo-ready', mode: 'LIVE_WIX' });

  hub.onMessage(async (event) => {
    const msg = event.data || {};
    if (msg.type === 'ts-iframe-ready') {
      hub.postMessage({ type: 'ts-velo-ready', mode: 'LIVE_WIX' });
      return;
    }
    if (msg.type === 'ts-prompt-login') {
      try {
        await authentication.promptLogin({ mode: 'login' });
        const result = await getMyShooterAndLoyaltyHub();
        hub.postMessage({ type: 'ts-auth-refreshed', ok: true, result });
      } catch (_e) {
        // User closed login modal
      }
      return;
    }

    if (msg.type !== 'ts-member-rpc') return;
    const { requestId, action, payload } = msg;
    try {
      let result;
      switch (action) {
        case 'loadHub':
          result = await getMyShooterAndLoyaltyHub();
          break;
        case 'saveProfile':
          result = await createOrUpdateMyShooterProfile(payload || {});
          break;
        case 'claimShooter':
          result = await requestShooterProfileClaim(payload?.shooterNumber);
          break;
        case 'registerShoot':
          result = await registerMeForShoot(payload || {});
          break;
        case 'getPracticeUploadUrl':
          result = await getMyPracticeUploadUrl(payload || {});
          break;
        case 'savePracticeLog':
          result = await saveMyPracticeAndChronyLog(payload || {});
          break;
        case 'deletePracticeLog':
          result = await deleteMyPracticeLog(payload?.logId);
          break;
        default:
          throw new Error(`Unknown member action: ${action}`);
      }
      hub.postMessage({ type: 'ts-member-rpc-result', requestId, ok: true, result });
    } catch (err) {
      hub.postMessage({
        type: 'ts-member-rpc-result',
        requestId,
        ok: false,
        error: err && err.message ? err.message : String(err)
      });
    }
  });
});


// =============================================================================
// PAGE 3: /truescore-admin (Set Page Permissions -> Members Only -> Admin Role!)
// Range Officer & Optical Target Scoring Console (.22 Plug + ExactGroup 300)
// HTML Embed Element ID in Wix Editor: #htmlTrueScoreAdmin
// =============================================================================
import {
  adminLoadConsoleData,
  adminLoadShootWorkspace,
  adminCreateOrUpdateShoot,
  adminFetchShootWeather,
  adminResolveShooterClaim,
  adminAddOrUpdateShooterAndRegister,
  adminSyncWixEventGuests,
  adminRandomiseBenches,
  adminGetCardUploadUrl,
  adminSaveScoredCards,
  adminPreviewLoyaltyAwards,
  adminPublishShootAndAwardLoyalty,
  getPublicLeaderboardBundle
} from 'backend/truescore.web';

$w.onReady(function () {
  const admin = $w('#htmlTrueScoreAdmin');

  admin.postMessage({ type: 'ts-velo-ready', mode: 'LIVE_WIX' });

  admin.onMessage(async (event) => {
    const msg = event.data || {};
    if (msg.type === 'ts-iframe-ready') {
      admin.postMessage({ type: 'ts-velo-ready', mode: 'LIVE_WIX' });
      return;
    }
    if (msg.type !== 'ts-admin-rpc') return;

    const { requestId, action, payload } = msg;
    try {
      let result;
      switch (action) {
        case 'loadConsole':
          result = await adminLoadConsoleData(payload || {});
          break;
        case 'loadShootWorkspace':
          result = await adminLoadShootWorkspace(payload?.shootSlug);
          break;
        case 'saveShoot':
          result = await adminCreateOrUpdateShoot(payload || {});
          break;
        case 'fetchWeather':
          result = await adminFetchShootWeather(payload || {});
          break;
        case 'resolveClaim':
          result = await adminResolveShooterClaim(payload || {});
          break;
        case 'saveShooterAndReg':
          result = await adminAddOrUpdateShooterAndRegister(payload || {});
          break;
        case 'syncWixEvent':
          result = await adminSyncWixEventGuests(payload || {});
          break;
        case 'randomiseBenches':
          result = await adminRandomiseBenches(payload?.shootSlug);
          break;
        case 'getCardUploadUrl':
          result = await adminGetCardUploadUrl(payload || {});
          break;
        case 'saveScoredCards':
          result = await adminSaveScoredCards(payload || {});
          break;
        case 'previewLoyalty':
          result = await adminPreviewLoyaltyAwards(payload?.shootSlug);
          break;
        case 'publishShoot':
          result = await adminPublishShootAndAwardLoyalty(payload || {});
          break;
        case 'getLeaderboards':
          result = await getPublicLeaderboardBundle(payload || {});
          break;
        default:
          throw new Error(`Unknown admin action: ${action}`);
      }
      admin.postMessage({ type: 'ts-admin-rpc-result', requestId, ok: true, result });
    } catch (err) {
      admin.postMessage({
        type: 'ts-admin-rpc-result',
        requestId,
        ok: false,
        error: err && err.message ? err.message : String(err)
      });
    }
  });
});
