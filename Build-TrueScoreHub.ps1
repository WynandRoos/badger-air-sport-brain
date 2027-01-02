$ErrorActionPreference = "Stop"
$dir = "c:\Users\wynan\Downloads\Gemini Projects\BAS\truescore"

$wAdmin  = [System.IO.File]::ReadAllText("$dir\1-admin-scoring-and-range-console.html", [System.Text.Encoding]::UTF8)
$wPublic = [System.IO.File]::ReadAllText("$dir\2-public-season-leaderboards.html", [System.Text.Encoding]::UTF8)
$crestJs = [System.IO.File]::ReadAllText("$dir\pwa\crest-data.js", [System.Text.Encoding]::UTF8)
$engJs   = [System.IO.File]::ReadAllText("$dir\pwa\target-engine.js", [System.Text.Encoding]::UTF8)
$wMemberRaw = [System.IO.File]::ReadAllText("$dir\3-member-shooter-and-loyalty-hub.html", [System.Text.Encoding]::UTF8)
$wMember = $wMemberRaw.Replace('<script src="./pwa/crest-data.js"></script>', "<script>`n$crestJs`n</script>").Replace('<script src="./pwa/target-engine.js?v=10"></script>', "<script>`n$engJs`n</script>").Replace('<script src="./pwa/target-engine.js?v=9"></script>', "<script>`n$engJs`n</script>").Replace('<script src="./pwa/target-engine.js?v=8"></script>', "<script>`n$engJs`n</script>").Replace('<script src="./pwa/target-engine.js?v=7"></script>', "<script>`n$engJs`n</script>").Replace('<script src="./pwa/target-engine.js?v=6"></script>', "<script>`n$engJs`n</script>").Replace('<script src="./pwa/target-engine.js?v=5"></script>', "<script>`n$engJs`n</script>").Replace('<script src="./pwa/target-engine.js"></script>', "<script>`n$engJs`n</script>")
$veloBackend = [System.IO.File]::ReadAllText("$dir\velo-backend\truescore.web.js", [System.Text.Encoding]::UTF8)
$httpFuncs   = [System.IO.File]::ReadAllText("$dir\..\site-foundation\velo-backend\http-functions.js", [System.Text.Encoding]::UTF8)

$pPublicCode = @'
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
'@

$pMemberCode = @'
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
'@

$pAdminCode = @'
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
  adminDeleteSandboxShoot,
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
        case 'deleteSandboxShoot':
          result = await adminDeleteSandboxShoot(payload?.shootSlug);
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
'@

$b64_vb      = [Convert]::ToBase64String([System.Text.Encoding]::UTF8.GetBytes($veloBackend))
$b64_hf      = [Convert]::ToBase64String([System.Text.Encoding]::UTF8.GetBytes($httpFuncs))
$b64_wPublic = [Convert]::ToBase64String([System.Text.Encoding]::UTF8.GetBytes($wPublic))
$b64_pPublic = [Convert]::ToBase64String([System.Text.Encoding]::UTF8.GetBytes($pPublicCode))
$b64_wMember = [Convert]::ToBase64String([System.Text.Encoding]::UTF8.GetBytes($wMember))
$b64_pMember = [Convert]::ToBase64String([System.Text.Encoding]::UTF8.GetBytes($pMemberCode))
$b64_wAdmin  = [Convert]::ToBase64String([System.Text.Encoding]::UTF8.GetBytes($wAdmin))
$b64_pAdmin  = [Convert]::ToBase64String([System.Text.Encoding]::UTF8.GetBytes($pAdminCode))
$pwaUrlText  = "https://wynandroos.github.io/badger-air-sport-brain/pwa/"
$b64_pwaUrl  = [Convert]::ToBase64String([System.Text.Encoding]::UTF8.GetBytes($pwaUrlText))

$hubHtml = @"
<!DOCTYPE html>
<html lang="en-ZA">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Badger Air Sport — TrueScore Web Setup &amp; 1-Click Copy Hub</title>
  <style>
    :root {
      color-scheme: dark;
      --bore-black: #0e1014;
      --recessed-bay: #13161d;
      --anodized-gunmetal: #181b22;
      --elevated-slate: #1e222b;
      --subtle-seam: #222732;
      --hairline-slate: #2a303c;
      --badger-ember: #f07d26;
      --badger-ember-bright: #ff9442;
      --filament-gold: #fcd878;
      --chalk-white: #f3f5f8;
      --machined-silver: #d5dbe6;
      --engraved-slate: #9ba3b0;
      --range-emerald: #34d399;
      --font: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Inter, Helvetica, Arial, sans-serif;
      --font-mono: ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: var(--font);
      background: var(--bore-black);
      color: var(--chalk-white);
      line-height: 1.55;
      padding: 24px 16px 64px;
      font-variant-numeric: tabular-nums;
    }
    .wrap { max-width: 1080px; margin: 0 auto; }
    .hero {
      background: var(--anodized-gunmetal);
      border: 1px solid var(--hairline-slate);
      border-radius: 16px;
      padding: 24px 28px;
      margin-bottom: 22px;
    }
    .hero h1 { font-size: 1.55rem; font-weight: 800; letter-spacing: -0.02em; margin-bottom: 8px; }
    .hero p { color: var(--engraved-slate); font-size: 0.92rem; max-width: 78ch; }
    .stat-strip {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 10px;
      margin-top: 16px;
    }
    .stat-pill {
      background: var(--recessed-bay);
      border: 1px solid var(--hairline-slate);
      border-radius: 10px;
      padding: 12px 14px;
    }
    .stat-pill strong {
      display: block;
      font-size: 1.25rem;
      font-weight: 900;
      color: var(--badger-ember);
    }
    .stat-pill span {
      font-size: 0.77rem;
      color: var(--engraved-slate);
    }
    .live-links {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin-top: 16px;
    }
    .dash-link {
      text-decoration: none;
      background: var(--elevated-slate);
      border: 1px solid var(--hairline-slate);
      color: var(--chalk-white);
      font-size: 0.79rem;
      font-weight: 700;
      padding: 9px 13px;
      border-radius: 8px;
    }
    .dash-link:hover { border-color: var(--badger-ember); color: var(--badger-ember); }
    .sim-box {
      background: var(--anodized-gunmetal);
      border: 1px solid var(--hairline-slate);
      border-radius: 16px;
      padding: 20px 24px;
      margin-bottom: 24px;
    }
    .sim-tabs {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      background: var(--bore-black);
      border: 1px solid var(--hairline-slate);
      padding: 4px;
      border-radius: 8px;
      margin: 14px 0 18px;
    }
    .sim-tab {
      appearance: none;
      border: none;
      background: transparent;
      color: var(--engraved-slate);
      font-family: var(--font);
      font-size: 0.82rem;
      font-weight: 800;
      padding: 10px 15px;
      min-height: 44px;
      border-radius: 6px;
      cursor: pointer;
    }
    .sim-tab.is-active {
      background: var(--badger-ember);
      color: var(--bore-black);
    }
    .sim-frame {
      width: 100%;
      border: none;
      min-height: 820px;
      background: transparent;
      display: block;
    }
    .card {
      background: var(--anodized-gunmetal);
      border: 1px solid var(--hairline-slate);
      border-radius: 14px;
      padding: 22px 24px;
      margin-bottom: 18px;
    }
    .card-head {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
      margin-bottom: 12px;
      padding-bottom: 12px;
      border-bottom: 1px solid var(--subtle-seam);
    }
    .card-head h2 { font-size: 1.12rem; font-weight: 800; }
    .slug { font-family: var(--font-mono); font-size: 0.8rem; color: var(--badger-ember); }
    .btn-pair { display: flex; flex-wrap: wrap; gap: 8px; }
    .copy-btn {
      appearance: none;
      border: 1px solid var(--badger-ember);
      background: var(--badger-ember);
      color: var(--bore-black);
      font-family: var(--font);
      font-size: 0.8rem;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      padding: 10px 15px;
      min-height: 44px;
      border-radius: 8px;
      cursor: pointer;
    }
    .copy-btn:hover { background: var(--badger-ember-bright); border-color: var(--badger-ember-bright); }
    .copy-btn.is-secondary {
      background: var(--elevated-slate);
      border-color: var(--hairline-slate);
      color: var(--chalk-white);
    }
    .copy-btn.is-secondary:hover {
      border-color: var(--badger-ember);
      color: var(--badger-ember);
    }
    .copy-btn.is-copied { background: var(--range-emerald); border-color: var(--range-emerald); color: var(--bore-black); }
    .steps { font-size: 0.86rem; color: var(--machined-silver); padding-left: 18px; }
    .steps li { margin-bottom: 6px; }
    code { font-family: var(--font-mono); color: var(--filament-gold); font-size: 0.82rem; }
    @media (max-width: 720px) {
      .stat-strip { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    }
  </style>
</head>
<body>
  <div class="wrap">
    <section class="hero">
      <h1>Badger TrueScore Web — 1-Click Wix Setup, Mobile PWA &amp; Live Simulator Hub</h1>
      <p>All <strong>6 Wix CMS collections</strong> (including <code>TrueScorePracticeLogs</code>) and your 2025–2026 shoot history are <strong>already live</strong> on <code>badgerairsport.co.za</code> alongside the <code>TrueScore Target Cards</code> Media folder. Copy the blocks below into Wix Editor — or point Wix's HTML Embeds at your GitHub Pages URLs for <strong>zero-touch <code>git push</code> auto-updates</strong>!</p>
      <div class="stat-strip">
        <div class="stat-pill">
          <strong>70 Shooters</strong>
          <span>#1001–#1070 (40 Auto-Linked to Wix Members)</span>
        </div>
        <div class="stat-pill">
          <strong>18 Official Shoots</strong>
          <span>2025 &amp; 2026 Club Matches Live</span>
        </div>
        <div class="stat-pill">
          <strong>857 Stage Cards</strong>
          <span>Migrated &amp; Verified in TrueScoreCards</span>
        </div>
        <div class="stat-pill">
          <strong>.22 Plug + CTC</strong>
          <span>25m / 50m / Sub-12 / Sub-20 / 5-Shot Group</span>
        </div>
      </div>
      <div class="live-links">
        <a class="dash-link" style="background:var(--badger-ember);border-color:var(--badger-ember);color:var(--bore-black);font-weight:800;" href="https://www.wix.com/editor/ab8fa786-e2b3-4f4e-bf8b-a5fcfdf56355" target="_blank" rel="noopener">Open Wix Editor &rarr;</a>
        <a class="dash-link" style="border-color:var(--badger-ember);color:var(--filament-gold);" href="https://wynandroos.github.io/badger-air-sport-brain/1-admin-scoring-and-range-console.html" target="_blank" rel="noopener">Open Standalone Admin Console &rarr;</a>
        <a class="dash-link" href="https://manage.wix.com/dashboard/ab8fa786-e2b3-4f4e-bf8b-a5fcfdf56355/events" target="_blank" rel="noopener">Wix Events</a>
        <a class="dash-link" href="https://manage.wix.com/dashboard/ab8fa786-e2b3-4f4e-bf8b-a5fcfdf56355/wix-cms/data/TrueScoreShooters" target="_blank" rel="noopener">CMS: TrueScoreShooters</a>
        <a class="dash-link" href="https://manage.wix.com/dashboard/ab8fa786-e2b3-4f4e-bf8b-a5fcfdf56355/wix-cms/data/TrueScoreShoots" target="_blank" rel="noopener">CMS: TrueScoreShoots</a>
        <a class="dash-link" href="https://manage.wix.com/dashboard/ab8fa786-e2b3-4f4e-bf8b-a5fcfdf56355/wix-cms/data/TrueScoreCards" target="_blank" rel="noopener">CMS: TrueScoreCards</a>
        <a class="dash-link" href="https://manage.wix.com/dashboard/ab8fa786-e2b3-4f4e-bf8b-a5fcfdf56355/wix-cms/data/TrueScoreRegistrations" target="_blank" rel="noopener">CMS: TrueScoreRegistrations</a>
        <a class="dash-link" href="https://manage.wix.com/dashboard/ab8fa786-e2b3-4f4e-bf8b-a5fcfdf56355/wix-cms/data/TrueScoreSeasonConfig" target="_blank" rel="noopener">CMS: TrueScoreSeasonConfig</a>
        <a class="dash-link" href="https://manage.wix.com/dashboard/ab8fa786-e2b3-4f4e-bf8b-a5fcfdf56355/wix-cms/data/TrueScorePracticeLogs" target="_blank" rel="noopener">CMS: TrueScorePracticeLogs</a>
        <a class="dash-link" href="https://manage.wix.com/dashboard/ab8fa786-e2b3-4f4e-bf8b-a5fcfdf56355/loyalty" target="_blank" rel="noopener">Badger Marksman Rewards</a>
      </div>
    </section>

    <section class="card">
      <div class="card-head">
        <div>
          <h2>Step 1: Backend Engine (Paste Once in Wix Editor Dev Mode)</h2>
          <span class="slug">Wix Editor Left Sidebar (Code Files) &rarr; Backend &rarr; truescore.web.js</span>
        </div>
        <div class="btn-pair">
          <button type="button" class="copy-btn" data-b64="$b64_vb">Copy truescore.web.js</button>
        </div>
      </div>
      <ol class="steps">
        <li>Click <strong>Open Wix Editor</strong> above and ensure <strong>Dev Mode &rarr; Turn on Dev Mode</strong> is enabled in the top bar.</li>
        <li>In the left <strong>Code Files</strong> panel (<code>{ }</code> curly-braces icon), hover over <strong>Backend</strong>, click <strong>+ &rarr; New Web Module (.web.js)</strong>, and type <code>truescore</code> (Wix adds <code>.web.js</code> automatically &mdash; verify the final file name under Backend is <strong><code>truescore.web.js</code></strong> and NOT <code>truescore.web.web.js</code>).</li>
        <li>Replace the default contents of <code>truescore.web.js</code> with the copied code (zero npm packages required — uses 100% built-in Wix Velo modules).</li>
      </ol>
    </section>

    <section class="card">
      <div class="card-head">
        <div>
          <h2>Step 2: Public Season &amp; Match Leaderboards Page</h2>
          <span class="slug">Public Page: /rankings &middot; HTML Embed Element ID: htmlTrueScoreLeaderboards</span>
        </div>
        <div class="btn-pair">
          <button type="button" class="copy-btn" data-b64="$b64_wPublic">1. Copy Leaderboards HTML</button>
          <button type="button" class="copy-btn is-secondary" data-b64="$b64_pPublic">2. Copy Page Code</button>
        </div>
      </div>
      <ol class="steps">
        <li>In Wix Editor, add a public page named <code>Club Rankings</code> (SEO URL slug: <code>rankings</code>).</li>
        <li>Click <strong>+ (Add Elements) &rarr; Embed Code &rarr; Embed HTML</strong>, paste <strong>1. Copy Leaderboards HTML</strong>, click <strong>Update</strong>, and stretch it full width.</li>
        <li>In the bottom-right <strong>Properties &amp; Events</strong> panel, change the HTML element ID from <code>html1</code> to <code>htmlTrueScoreLeaderboards</code>.</li>
        <li>Paste <strong>2. Copy Page Code</strong> into the bottom <strong>Page Code</strong> panel of that page.</li>
      </ol>
    </section>

    <section class="card">
      <div class="card-head">
        <div>
          <h2>Step 3: Member Shooter Profile &amp; Marksman Rewards Hub (Single Sign-On)</h2>
          <span class="slug">Regular Blank Page: /shooter-profile (Linked into Login Bar Menu) &middot; Element ID: htmlShooterHub</span>
        </div>
        <div class="btn-pair">
          <button type="button" class="copy-btn" data-b64="$b64_wMember">1. Copy Shooter Hub HTML</button>
          <button type="button" class="copy-btn is-secondary" data-b64="$b64_pMember">2. Copy Page Code</button>
        </div>
      </div>
      <ol class="steps">
        <li><strong>Important Mobile Layout Fix:</strong> Create <code>Shooter Profile</code> as a normal <strong>Blank Page</strong> under <strong>Pages &amp; Menu &rarr; Site Menu &rarr; + Add Page &rarr; Blank Page</strong> (slug: <code>shooter-profile</code>, toggle <strong>Hide from menu</strong> ON if you don't want it in the top navbar) &mdash; do <em>not</em> place it inside Wix's <code>Member Pages</code> container, which forces Wix's un-draggable orange Member Profile Card onto mobile.</li>
        <li>To add it to your member dropdown menu: click the <strong>Login Bar</strong> avatar in your site header &rarr; <strong>Manage Menu</strong> &rarr; <strong>+ Add Menu Item &rarr; Link &rarr; Page &rarr; Shooter Profile</strong> &rarr; <strong>Done</strong>. Single Sign-On still works identically!</li>
        <li>On that <code>Shooter Profile</code> page, add an <strong>Embed HTML</strong> element, paste <strong>1. Copy Shooter Hub HTML</strong>, stretch it wide, and set its <strong>ID</strong> in Properties to <code>htmlShooterHub</code>.</li>
        <li>Paste <strong>2. Copy Page Code</strong> into the bottom <strong>Page Code</strong> panel of that page.</li>
      </ol>
    </section>

    <section class="card">
      <div class="card-head">
        <div>
          <h2>Step 4: Wynand's Admin Range &amp; Optical Scoring Console</h2>
          <span class="slug">Hidden Admin Page: /truescore-admin &middot; Element ID: htmlTrueScoreAdmin</span>
        </div>
        <div class="btn-pair">
          <button type="button" class="copy-btn" data-b64="$b64_wAdmin">1. Copy Admin Console HTML</button>
          <button type="button" class="copy-btn is-secondary" data-b64="$b64_pAdmin">2. Copy Page Code</button>
        </div>
      </div>
      <ol class="steps">
        <li>Add a new <strong>Blank Page</strong> named <code>TrueScore Admin</code>, toggle <strong>Hide from menu</strong> ON, confirm SEO slug is <code>truescore-admin</code>, and set <strong>Permissions &rarr; Members Only &rarr; Only selected roles &rarr; Admin</strong>. (Every backend method also enforces <code>assertAdmin()</code> server-side.)</li>
        <li>Add an <strong>Embed HTML</strong> element, paste <strong>1. Copy Admin Console HTML</strong>, stretch wide, and set its <strong>ID</strong> to <code>htmlTrueScoreAdmin</code>.</li>
        <li>Paste <strong>2. Copy Page Code</strong> into the bottom <strong>Page Code</strong> panel, then click <strong>Publish</strong> at the top right of Wix Editor!</li>
      </ol>
    </section>

    <section class="card">
      <div class="card-head">
        <div>
          <h2>Step 5: Add "Range Target &amp; Chrony App" Under Shooting Range Menu</h2>
          <span class="slug">Menu Sub-Page under Shooting Range: /range-app &middot; Element ID: htmlShooterHub</span>
        </div>
        <div class="btn-pair">
          <button type="button" class="copy-btn" data-b64="$b64_pwaUrl">1. Copy App Website URL</button>
          <button type="button" class="copy-btn is-secondary" data-b64="$b64_pMember">2. Copy Page Code</button>
        </div>
      </div>
      <ol class="steps">
        <li>In Wix Editor &rarr; <strong>Pages &amp; Menu &rarr; Site Menu</strong>, click <strong>+ Add Page &rarr; Blank Page</strong>, name it <code>Range Target &amp; Chrony App</code> (SEO slug: <code>range-app</code>), and drag it slightly to the right underneath <strong>Shooting Range</strong> so it appears in your Shooting Range dropdown!</li>
        <li>Add an <strong>Embed HTML</strong> element, select <strong>Website address (HTTPS only)</strong>, paste <strong>1. Copy App Website URL</strong> (<code>https://wynandroos.github.io/badger-air-sport-brain/pwa/</code>), stretch it full width, and set its <strong>ID</strong> in Properties to <code>htmlShooterHub</code>.</li>
        <li>Paste <strong>2. Copy Page Code</strong> into the bottom <strong>Page Code</strong> panel and click <strong>Publish</strong>! Logged-out visitors see the Members-Only Sign-In Gate + iPhone/Android Home Screen instructions; signed-in Badger members get instant full access + 1-tap phone installation!</li>
      </ol>
    </section>

    <section class="card">
      <div class="card-head">
        <div>
          <h2>Step 6: Standalone Admin Console, Auto Wix Event Sync &amp; Mobile PWA API</h2>
          <span class="slug">Backend &rarr; truescore.web.js + http-functions.js + Standalone Admin Bookmark</span>
        </div>
        <div class="btn-pair">
          <button type="button" class="copy-btn" data-b64="$b64_vb">1. Copy truescore.web.js</button>
          <button type="button" class="copy-btn is-secondary" data-b64="$b64_hf">2. Copy Complete http-functions.js</button>
        </div>
      </div>
      <ol class="steps">
        <li><strong>Paste Both Updated Backend Files Once in Wix Editor:</strong> Paste <strong>1. Copy truescore.web.js</strong> into <code>Backend/truescore.web.js</code> and <strong>2. Copy Complete http-functions.js</strong> into <code>Backend/http-functions.js</code>, then click <strong>Publish</strong>.</li>
        <li><strong>Automatic Wix Events &amp; Paid Ticket Sync:</strong> Every time you publish an upcoming shoot in Wix Events (Open, Sub-12, or Sub-20), TrueScore automatically creates/links the shoot in <code>TrueScoreShoots</code>, attaches the ticket URL + Northcliff weather, and adds paid ticket holders to <code>TrueScoreRegistrations</code>!</li>
        <li><strong>Open Admin Console Outside Wix Anytime:</strong> Bookmark <a href="https://wynandroos.github.io/badger-air-sport-brain/1-admin-scoring-and-range-console.html" target="_blank" rel="noopener" style="color:var(--filament-gold);"><code>https://wynandroos.github.io/badger-air-sport-brain/1-admin-scoring-and-range-console.html</code></a> (or click Chrome/Edge's <strong>Install App</strong> icon in the address bar to pin it to your Windows Taskbar) and unlock it once with your <code>TRUESCORE_ADMIN_KEY</code> stored in Wix Secrets Manager!</li>
      </ol>
    </section>

    <section class="sim-box">
      <h2 style="font-size: 1.15rem; font-weight: 800;">Interactive Local TrueScore Simulator (Test All 4 Apps Right Now)</h2>
      <p style="font-size: 0.84rem; color: var(--engraved-slate); margin-top: 3px;">Inspect Leaderboards on Tab 1, test Single Sign-On Member Booking + Tab 4 Phone Scanner &amp; FX Chrony Lab on Tab 2, run Wynand's Admin Scoring &amp; Range Console on Tab 3, or launch the standalone Mobile Phone Scanner &amp; FX Chrony PWA (+ 300 DPI Printable Badger A4 Target) on Tab 4.</p>
      <div class="sim-tabs" id="simTabs">
        <button type="button" class="sim-tab is-active" data-src="2-public-season-leaderboards.html">1. Public Season &amp; Match Leaderboards</button>
        <button type="button" class="sim-tab" data-src="3-member-shooter-and-loyalty-hub.html">2. Member Shooter &amp; Loyalty Hub</button>
        <button type="button" class="sim-tab" data-src="1-admin-scoring-and-range-console.html">3. Wynand's Admin Scoring &amp; Range Console</button>
        <button type="button" class="sim-tab" data-src="pwa/index.html">4. Mobile Phone Scanner &amp; FX Chrony PWA</button>
      </div>
      <iframe class="sim-frame" id="simIframe" src="2-public-season-leaderboards.html" title="TrueScore Web interactive simulator"></iframe>
    </section>
  </div>

  <script>
    function b64ToUtf8(b64) {
      const bin = atob(b64);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      return new TextDecoder('utf-8').decode(bytes);
    }

    document.querySelectorAll('.copy-btn').forEach(function (btn) {
      const orig = btn.textContent;
      btn.addEventListener('click', function () {
        const text = b64ToUtf8(btn.getAttribute('data-b64'));
        navigator.clipboard.writeText(text).then(function () {
          btn.textContent = 'Copied To Clipboard!';
          btn.classList.add('is-copied');
          setTimeout(function () {
            btn.textContent = orig;
            btn.classList.remove('is-copied');
          }, 2200);
        });
      });
    });

    const iframe = document.getElementById('simIframe');
    document.getElementById('simTabs').addEventListener('click', function (e) {
      const tab = e.target.closest('.sim-tab');
      if (!tab) return;
      document.querySelectorAll('.sim-tab').forEach(function (t) { t.classList.toggle('is-active', t === tab); });
      iframe.src = tab.getAttribute('data-src') + '?t=' + Date.now();
    });

    window.addEventListener('message', function (ev) {
      const d = ev.data || {};
      if (d.type === 'bas-resize' && d.height) {
        iframe.style.height = Math.max(640, Number(d.height) + 28) + 'px';
      }
    });
  </script>
</body>
</html>
"@

[System.IO.File]::WriteAllText("$dir\WIX_TRUESCORE_SETUP_HUB.html", $hubHtml, (New-Object System.Text.UTF8Encoding($false)))
Write-Output "Built WIX_TRUESCORE_SETUP_HUB.html successfully."
