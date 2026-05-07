# ================================================
# (Re)Sources Relationnelles — Script de démarrage
# ================================================
# Lance tous les services nécessaires :
#   - Docker : MySQL + Adminer + NGINX
#   - Symfony : API backend (port 8000)
#   - React   : Frontend (port 3002)
#
# Usage : clic droit → "Exécuter avec PowerShell"
#         ou dans le terminal : .\start.ps1
# ================================================

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  (Re)Sources Relationnelles — Démarrage" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

$root = Split-Path -Parent $MyInvocation.MyCommand.Path

# ========================
# 1. Docker — MySQL
# ========================
Write-Host "[1/4] Démarrage MySQL + Adminer..." -ForegroundColor Yellow
Set-Location "$root\mysql"
docker compose up -d 2>&1 | Out-Null
Write-Host "      MySQL    : http://localhost:3306" -ForegroundColor Green
Write-Host "      Adminer  : http://localhost:8103" -ForegroundColor Green

# ========================
# 2. Docker — NGINX médias
# ========================
Write-Host "[2/4] Démarrage NGINX médias..." -ForegroundColor Yellow
Set-Location "$root\nginx"
docker compose up -d 2>&1 | Out-Null
Write-Host "      NGINX    : http://localhost:8080" -ForegroundColor Green

# ========================
# 3. Symfony backend
# ========================
Write-Host "[3/4] Démarrage Symfony API (port 8000)..." -ForegroundColor Yellow
Set-Location "$root\backend"
Start-Process powershell -ArgumentList "-NoExit", "-Command", "php -S localhost:8000 -t public" -WindowStyle Normal
Write-Host "      API      : http://localhost:8000/api" -ForegroundColor Green

# Attendre que Symfony soit prêt
Start-Sleep -Seconds 2

# ========================
# 4. React frontend
# ========================
Write-Host "[4/4] Démarrage React (port 3002)..." -ForegroundColor Yellow
Set-Location $root
Start-Process powershell -ArgumentList "-NoExit", "-Command", "`$env:PORT=3002; npm start" -WindowStyle Normal
Write-Host "      Frontend : http://localhost:3002" -ForegroundColor Green

# ========================
# Résumé
# ========================
Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Tous les services sont démarrés !" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "  Frontend  : http://localhost:3002" -ForegroundColor White
Write-Host "  API       : http://localhost:8000/api" -ForegroundColor White
Write-Host "  Adminer   : http://localhost:8103" -ForegroundColor White
Write-Host "  Médias    : http://localhost:8080" -ForegroundColor White
Write-Host ""
Write-Host "  React compile en arrière-plan (~30s)..." -ForegroundColor Gray
Write-Host ""

Set-Location $root
