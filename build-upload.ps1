# Builds the deploy folder and zip for Cloudflare from this repo.
#   Output: ..\ku-physics-helper-upload (folder) and ..\ku-physics-helper-upload.zip
# Run:  powershell -ExecutionPolicy Bypass -File build-upload.ps1
# Add -Deploy to also publish with wrangler (needs `npx wrangler login` once, or CLOUDFLARE_API_TOKEN set).
param([switch]$Deploy, [string]$Project = 'ku-physics-helper')
$ErrorActionPreference = 'Stop'
$src = $PSScriptRoot
$out = Join-Path (Split-Path $src -Parent) 'ku-physics-helper-upload'
$zip = "$out.zip"

if (Test-Path $out) { Remove-Item $out -Recurse -Force }
# copy everything except git data and the one-off dev scripts (but keep _headers)
robocopy $src $out /E /XD '.git' '.github' 'node_modules' /XF '_fix*.py' '_balance.py' '_sitecheck.*' 'build-upload.ps1' | Out-Null
if ($LASTEXITCODE -ge 8) { throw "robocopy failed ($LASTEXITCODE)" }

if (Test-Path $zip) { Remove-Item $zip -Force }
tar -a -c -f $zip -C $out (Get-ChildItem $out -Force | ForEach-Object Name)          # zip with forward-slash paths, files at the zip root
if ($LASTEXITCODE -ne 0) { throw 'zip failed' }
Write-Host "Built: $zip  ($([math]::Round((Get-Item $zip).Length/1KB)) KB)"

if ($Deploy) {
  npx --yes wrangler@4 deploy --assets $out --name $Project --compatibility-date 2026-12-01
}
