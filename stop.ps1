# ================================================
# (Re)Sources Relationnelles — Script d'arrêt
# ================================================

Write-Host ""
Write-Host "========================================" -ForegroundColor Red
Write-Host "  (Re)Sources Relationnelles — Arrêt" -ForegroundColor Red
Write-Host "========================================" -ForegroundColor Red
Write-Host ""

$root = Split-Path -Parent $MyInvocation.MyCommand.Path

# Arrêter Docker
Write-Host "Arrêt MySQL + Adminer..." -ForegroundColor Yellow
Set-Location "$root\mysql"
docker compose down 2>&1 | Out-Null

Write-Host "Arrêt NGINX..." -ForegroundColor Yellow
Set-Location "$root\nginx"
docker compose down 2>&1 | Out-Null

# Arrêter PHP server
Write-Host "Arrêt Symfony (PHP)..." -ForegroundColor Yellow
Get-Process -Name "php" -ErrorAction SilentlyContinue | Stop-Process -Force

# Arrêter React (node)
Write-Host "Arrêt React (Node)..." -ForegroundColor Yellow
Get-Process -Name "node" -ErrorAction SilentlyContinue | Stop-Process -Force

Write-Host ""
Write-Host "Tous les services sont arrêtés." -ForegroundColor Green
Write-Host ""

Set-Location $root
