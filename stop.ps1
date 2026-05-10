# ================================================
# (Re)Sources Relationnelles — Script d'arrêt
# ================================================

Write-Host ""
Write-Host "  Arrêt de tous les services..." -ForegroundColor Red
Write-Host ""

$root = Split-Path -Parent $MyInvocation.MyCommand.Path

Set-Location "$root\mysql"
docker compose down 2>&1 | Out-Null

Set-Location "$root\nginx"
docker compose down 2>&1 | Out-Null

Get-Process -Name "php" -ErrorAction SilentlyContinue | Stop-Process -Force
Get-Process -Name "node" -ErrorAction SilentlyContinue | Stop-Process -Force

Write-Host "  Tous les services sont arrêtés." -ForegroundColor Green
Write-Host ""
Set-Location $root
