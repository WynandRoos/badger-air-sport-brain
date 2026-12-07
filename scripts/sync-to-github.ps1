# Badger Air Sport — One-Click Git & Private GitHub Setup (WynandRoos)
# Run in PowerShell from: C:\Users\wynan\Downloads\Gemini Projects\BAS

$ErrorActionPreference = "Stop"
$RepoName = "badger-air-sport-brain"
$GitHubUser = "WynandRoos"
$env:Path = "$env:Path;$env:LOCALAPPDATA\Programs\Git\cmd;C:\Program Files\Git\cmd;C:\Program Files\GitHub CLI"

Write-Host "=== Step 1: Checking Git & GitHub CLI ===" -ForegroundColor Yellow
if (-not (Get-Command git -ErrorAction SilentlyContinue)) {
    Write-Host "Installing Git via winget..."
    winget install --id Git.Git -e --source winget --accept-package-agreements --accept-source-agreements
    $env:Path = [System.Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path","User")
}

if (-not (Get-Command gh -ErrorAction SilentlyContinue)) {
    Write-Host "Installing GitHub CLI (gh) via winget..."
    winget install --id GitHub.cli -e --source winget --accept-package-agreements --accept-source-agreements
    $env:Path = [System.Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path","User")
}

Set-Location $PSScriptRoot
Set-Location ..

Write-Host "=== Step 2: Authenticating GitHub ($GitHubUser) ===" -ForegroundColor Cyan
gh auth status 2>$null
if ($LASTEXITCODE -ne 0) {
    Write-Host "Opening browser to sign into GitHub as $GitHubUser..."
    gh auth login --git-protocol https --web
}

Write-Host "=== Step 3: Initializing Local Repository & First Commit ===" -ForegroundColor Cyan
if (-not (Test-Path ".git")) {
    git init -b main
}
git config user.name "Wynand Roos"
git config user.email "wynand@badgerairsport.co.za"

git add .
git status --short
git commit -m "chore: initialize Badger Air Sport central brain, AGENTS.md compliance rules, and impeccable design system" -ErrorAction SilentlyContinue

Write-Host "=== Step 4: Creating Private Repo $GitHubUser/$RepoName & Pushing ===" -ForegroundColor Green
$remoteExists = git remote
if ($remoteExists -notcontains "origin") {
    gh repo create "$GitHubUser/$RepoName" --private --source=. --remote=origin --push
} else {
    git push -u origin main
}

Write-Host "SUCCESS! Central Brain backed up privately at https://github.com/$GitHubUser/$RepoName" -ForegroundColor Green
