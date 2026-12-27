# Badger TrueScore Web & Mobile PWA — 1-Command Live Auto-Publisher
# Rebuilds WIX_TRUESCORE_SETUP_HUB.html, pushes main, and updates the live gh-pages branch
# so https://wynandroos.github.io/badger-air-sport-brain/... updates automatically!

param(
  [string]$Message = "chore(truescore): publish live TrueScore Web & Mobile PWA update"
)

$ErrorActionPreference = "Stop"
$repoRoot = Split-Path -Parent $PSScriptRoot
Set-Location $repoRoot

& powershell -NoProfile -ExecutionPolicy Bypass -File "$PSScriptRoot\Build-TrueScoreHub.ps1"

git add truescore/ site-foundation/velo-backend/http-functions.js
$staged = git diff --cached --name-only
if ($staged) {
  git commit -m $Message
  git push origin main
  if ($LASTEXITCODE -ne 0) { throw "git push origin main failed" }
}

$splitSha = (git subtree split --prefix=truescore main).Trim()
git push origin "$($splitSha):refs/heads/gh-pages" --force
if ($LASTEXITCODE -ne 0) { throw "git push gh-pages failed" }
Write-Output "LIVE DEPLOYED -> https://wynandroos.github.io/badger-air-sport-brain/pwa/"
