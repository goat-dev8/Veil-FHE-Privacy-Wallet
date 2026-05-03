# Pack the VEIL Chrome extension as a distributable zip.
# Run from the repo root: powershell -File scripts/pack-extension.ps1

$root      = Split-Path -Parent $PSScriptRoot
$distDir   = Join-Path $root "extension\dist"
$outputZip = Join-Path $root "veil-extension.zip"

if (-not (Test-Path $distDir)) {
  Write-Error "dist/ not found — run 'cd extension && npx vite build' first."
  exit 1
}

if (Test-Path $outputZip) { Remove-Item $outputZip }

Compress-Archive -Path "$distDir\*" -DestinationPath $outputZip
$size = [math]::Round((Get-Item $outputZip).Length / 1KB, 1)
Write-Host "Packed: $outputZip ($size KB)"
Write-Host ""
Write-Host "To install in Chrome:"
Write-Host "  1. Unzip veil-extension.zip to a folder (e.g. veil-ext/)"
Write-Host "  2. Go to chrome://extensions"
Write-Host "  3. Enable Developer mode (top-right toggle)"
Write-Host "  4. Click 'Load unpacked' and select the unzipped folder"
