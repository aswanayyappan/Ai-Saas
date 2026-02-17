$ErrorActionPreference = "Stop"

Write-Host "Checking for Git installation..." -ForegroundColor Cyan

if (-not (Get-Command git -ErrorAction SilentlyContinue)) {
    Write-Error "Git is not installed or not in your PATH. Please install Git from https://git-scm.com/downloads and try again."
}

$repoUrl = "https://github.com/aswanayyappan/Ai-Saas.git"
$commitMsg = "Full Stack Integration Audit complete: Fixed backend ID mismatch, CORS issues, and migrated to MongoDB."

Write-Host "Initializing Git repository..." -ForegroundColor Cyan
if (-not (Test-Path .git)) {
    git init
}

# Configure local git identity to allow commit
git config user.email "developer@strategux.ai"
git config user.name "Strategux Developer"

Write-Host "Adding all files..." -ForegroundColor Cyan
git add .

Write-Host "Committing changes..." -ForegroundColor Cyan
git commit -m "$commitMsg"

Write-Host "Configuring remote..." -ForegroundColor Cyan
if (git remote | Select-String "origin") {
    git remote set-url origin $repoUrl
}
else {
    git remote add origin $repoUrl
}

Write-Host "Pushing to GitHub..." -ForegroundColor Cyan
git branch -M main
git push -u origin main

Write-Host "Successfully pushed to GitHub!" -ForegroundColor Green
